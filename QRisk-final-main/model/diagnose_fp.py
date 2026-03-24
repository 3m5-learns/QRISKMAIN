import json
import numpy as np
import re
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

def tokenize(text):
    regex = r"(?u)\b\w\w+\b"
    return re.findall(regex, text.lower())

def diagnose_url(target_url, model_path, dataset_path):
    print(f"--- Diagnosing URL: {target_url} ---")
    
    # Load model
    with open(model_path, 'r') as f:
        model = json.load(f)
    
    vocab = model['vocabulary']
    idf = np.array(model['idf'])
    coeffs = np.array(model['coefficients'])
    intercept = model['intercept']
    malicious_pool = model['malicious_pool']
    
    # 1. Tokenization
    tokens = tokenize(target_url)
    print(f"Tokens: {tokens}")
    
    # 2. TF-IDF Vectorization
    vocab_size = len(vocab)
    tf = np.zeros(vocab_size)
    for t in tokens:
        if t in vocab:
            tf[vocab[t]] += 1
    
    tfidf = tf * idf
    norm = np.sqrt(np.sum(tfidf**2))
    if norm > 0:
        tfidf /= norm
    
    # 3. Cosine Similarity Diagnostic
    max_sim = 0
    best_match_idx = -1
    for i, mal_vec in enumerate(malicious_pool):
        sim = 0
        for idx, val in zip(mal_vec['i'], mal_vec['v']):
            sim += tfidf[idx] * val
        if sim > max_sim:
            max_sim = sim
            best_match_idx = i
            
    print(f"Max Cosine Similarity: {max_sim:.4f}")
    
    # 4. Feature Contributions
    # Extended features: [tfidf..., max_sim]
    contributions = []
    # TF-IDF contributions
    for i in range(vocab_size):
        if tfidf[i] > 0:
            token = [k for k, v in vocab.items() if v == i][0]
            weight = coeffs[i]
            contrib = tfidf[i] * weight
            contributions.append((token, tfidf[i], weight, contrib))
            
    # Similarity contribution
    sim_weight = coeffs[-1]
    sim_contrib = max_sim * sim_weight
    contributions.append(("__MAX_SIM__", max_sim, sim_weight, sim_contrib))
    
    contributions.sort(key=lambda x: abs(x[3]), reverse=True)
    
    print("\nFeature Contributions (Top):")
    for token, val, weight, contrib in contributions:
        print(f"  {token:20}: val={val:.4f}, weight={weight:7.2f}, contrib={contrib:7.2f}")
    
    # 5. Prediction
    feature_vec = np.hstack([tfidf, [max_sim]])
    score = intercept + np.dot(feature_vec, coeffs)
    prob = 1 / (1 + np.exp(-score))
    
    print(f"\nIntercept: {intercept:.4f}")
    print(f"Logit Score: {score:.4f}")
    print(f"Predicted Probability: {prob:.4f}")
    
    thresholds = [0.5, 0.6, 0.7, 0.8]
    print("\nThreshold Sensitivity:")
    for t in thresholds:
        print(f"  Threshold {t}: {'MALICIOUS' if prob > t else 'SAFE'}")
        
    # 6. Dataset Context
    print("\n--- Dataset Context ---")
    df = pd.read_csv(dataset_path)
    df['content'] = df['content'].fillna('').astype(str)
    
    # Pre-calculate malicious mask
    mal_mask = df['level'].isin(['dangerous', 'warning'])
    
    suspicious_tokens = [t for t in tokens if t in vocab]
    for token in suspicious_tokens:
        # Use str.contains with regex=False for speed
        token_mask = df['content'].str.contains(token, case=False, regex=False)
        count = token_mask.sum()
        mal_count = (token_mask & mal_mask).sum()
        print(f"Token '{token}': {mal_count}/{count} are malicious ({(mal_count/count*100 if count > 0 else 0):.1f}%)")
    
    # Class Distribution
    print(f"\nOverall Class Distribution:")
    print(df['level'].value_counts())
    
    # Parameterized URLs analysis
    has_params = df['content'].str.contains('?', regex=False)
    param_mal = (has_params & mal_mask).sum()
    param_total = has_params.sum()
    print(f"\nParameterized URLs: {param_mal}/{param_total} are malicious ({(param_mal/param_total*100 if param_total > 0 else 0):.1f}%)")

if __name__ == "__main__":
    url = "https://www.snapchat.com/add/username?src=QR_CODE"
    diagnose_url(url, "../src/data/model.json", "dataset.csv")
