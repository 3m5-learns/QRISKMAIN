import pandas as pd
import numpy as np
import json
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
import os

def manual_cosine_similarity(vec, matrix):
    """
    Computes cosine similarity between a vector and a matrix of vectors.
    Since TF-IDF vectors are L2-normalized, cosine similarity is just the dot product.
    """
    # matrix is (N, D), vec is (D,)
    # Result is (N,)
    return np.dot(matrix, vec)

def get_structural_features(url):
    try:
        from urllib.parse import urlparse
        parsed = urlparse(url)
        domain = parsed.netloc
        path = parsed.path
        
        # Simple IP pattern
        has_ip = 1 if re.match(r"^(?:https?://)?(?:\d{1,3}\.){3}\d{1,3}", url) else 0
        
        subdomains = max(0, domain.count('.') - 1)
        
        at_count = url.count('@')
        percent_count = url.count('%')
        question_count = url.count('?')
        equal_count = url.count('=')
        dot_count = url.count('.')
        
        path_segments = len([s for s in path.split('/') if s])
        
        is_https = 1 if url.startswith('https://') else 0
        
        shorteners = ['bit.ly', 'tinyurl.com', 'goo.gl', 'ow.ly', 't.co']
        is_shortened = 1 if any(s in domain for s in shorteners) else 0
        
        return [
            len(url), has_ip, subdomains, 
            at_count, percent_count, question_count, equal_count, dot_count,
            path_segments, is_https, is_shortened
        ]
    except:
        return [0] * 11

def train_and_export():
    print("Loading dataset...")
    try:
        # Load dataset, handling potential reading errors
        df = pd.read_csv('dataset.csv', on_bad_lines='skip')
    except FileNotFoundError:
        print("Error: dataset.csv not found.")
        return

    print(f"Dataset shape: {df.shape}")
    
    # Map labels
    label_map = {
        'safe': 0,
        'dangerous': 1,
        'warning': 1
    }
    
    df = df[df['level'].isin(label_map.keys())]
    df['target'] = df['level'].map(label_map)
    df['content'] = df['content'].astype(str)
    
    X_raw = df['content'].values
    y = df['target'].values

    print(f"Total samples after filtering: {len(df)}")
    X_train_raw, X_test_raw, y_train, y_test = train_test_split(X_raw, y, test_size=0.2, random_state=42)

    # Vectorization
    print("Vectorizing...")
    vectorizer = TfidfVectorizer(max_features=1000, token_pattern=r"(?u)\b\w\w+\b")
    X_train_tfidf = vectorizer.fit_transform(X_train_raw).toarray().astype(np.float32)
    X_test_tfidf = vectorizer.transform(X_test_raw).toarray().astype(np.float32)
    
    # Structural Features
    print("Extracting structural features...")
    X_train_struct = np.array([get_structural_features(url) for url in X_train_raw]).astype(np.float32)
    X_test_struct = np.array([get_structural_features(url) for url in X_test_raw]).astype(np.float32)
    
    # Normalization (Min-Max)
    struct_min = np.min(X_train_struct, axis=0)
    struct_max = np.max(X_train_struct, axis=0)
    # Avoid division by zero
    struct_range = struct_max - struct_min
    struct_range[struct_range == 0] = 1.0
    
    X_train_struct_norm = (X_train_struct - struct_min) / struct_range
    X_test_struct_norm = (X_test_struct - struct_min) / struct_range

    # Identify malicious vectors in the training set (TF-IDF only for similarity)
    malicious_indices = np.where(y_train == 1)[0]
    malicious_pool = np.unique(X_train_tfidf[malicious_indices], axis=0).astype(np.float32)
    print(f"Malicious pool size (unique): {len(malicious_pool)}")

    def get_max_sim(X_vecs, pool):
        max_sims = np.zeros(X_vecs.shape[0])
        batch_size = 1000
        total = X_vecs.shape[0]
        pool_T = pool.T 
        for i in range(0, total, batch_size):
            end = min(i + batch_size, total)
            batch = X_vecs[i:end]
            sim_matrix = np.dot(batch, pool_T)
            max_sims[i:end] = np.max(sim_matrix, axis=1)
            if i % 5000 == 0:
                print(f"  Calculating similarity: {i}/{total}", end="\r")
        print(f"  Calculating similarity: {total}/{total}")
        return max_sims.reshape(-1, 1)

    print("Computing max cosine similarity for training set...")
    X_train_sim = get_max_sim(X_train_tfidf, malicious_pool)
    
    print("Computing max cosine similarity for test set...")
    X_test_sim = get_max_sim(X_test_tfidf, malicious_pool)

    # Extend features: [tfidf, sim, struct_norm]
    X_train_extended = np.hstack([X_train_tfidf, X_train_sim, X_train_struct_norm])
    X_test_extended = np.hstack([X_test_tfidf, X_test_sim, X_test_struct_norm])

    # Training
    print(f"Training LogisticRegression with {X_train_extended.shape[1]} features...")
    clf = LogisticRegression(solver='liblinear', class_weight='balanced')
    clf.fit(X_train_extended, y_train)

    print("Model trained.")
    print("Evaluating...")
    y_pred = clf.predict(X_test_extended)
    print(classification_report(y_test, y_pred))

    # Export to JSON
    output_path = "../src/data/model.json"
    print(f"Exporting model to {output_path}...")
    
    vocab = {k: int(v) for k, v in vectorizer.vocabulary_.items()}
    
    compressed_pool = []
    for vec in malicious_pool:
        idxs = np.where(vec > 0)[0]
        compressed_pool.append({
            "i": idxs.tolist(),
            "v": vec[idxs].astype(float).tolist()
        })

    model_data = {
        "vocabulary": vocab,
        "idf": vectorizer.idf_.tolist(),
        "coefficients": clf.coef_[0].tolist(),
        "intercept": float(clf.intercept_[0]),
        "malicious_pool": compressed_pool,
        "struct_min": struct_min.tolist(),
        "struct_max": struct_max.tolist()
    }
    
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "w") as f:
        json.dump(model_data, f)
    
    print(f"Model saved. Pool size: {len(compressed_pool)} vectors.")

if __name__ == "__main__":
    train_and_export()
