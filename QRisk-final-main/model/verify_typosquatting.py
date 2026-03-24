import pandas as pd
import numpy as np
import json
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
import os

def get_homoglyph_count(text):
    try:
        text.encode('ascii')
        return 0
    except UnicodeEncodeError:
        return sum(1 for char in text if ord(char) > 127)

def verify_model():
    dataset_path = 'typosquat_dataset_train.csv'
    model_json_path = '../src/data/typosquat_model.json'
    
    if not os.path.exists(dataset_path):
        print(f"Error: {dataset_path} not found.")
        return
        
    if not os.path.exists(model_json_path):
        print(f"Error: {model_json_path} not found.")
        return

    print(f"Loading model from {model_json_path}...")
    with open(model_json_path, 'r', encoding='utf-8') as f:
        model_data = json.load(f)
    
    print("Loading dataset for verification...")
    df = pd.read_csv(dataset_path)
    
    # Reconstruct vectorizer from exported model data
    print("Reconstructing vectorizer...")
    vectorizer = TfidfVectorizer(analyzer='char', ngram_range=tuple(model_data['params']['ngram_range']), max_features=model_data['params']['max_features'])
    # Fit with the original feature names to align indices
    # We can't easily "refit" exactly without original data, but we can transform and align
    
    # Actually, simpler: just manually implement the TF-IDF transform to mirror JS logic
    def transform_manual(text):
        tfidf_vec = np.zeros(len(model_data['idf']))
        ngrams = []
        n = model_data['params']['ngram_range'][0]
        for i in range(len(text) - n + 1):
            ngrams.append(text[i:i+n])
        
        for gram in ngrams:
            if gram in model_data['vocabulary']:
                idx = model_data['vocabulary'][gram]
                tfidf_vec[idx] += 1
        
        # Apply IDF
        tfidf_vec = tfidf_vec * np.array(model_data['idf'])
        
        # L2 norm
        norm = np.linalg.norm(tfidf_vec)
        if norm > 0:
            tfidf_vec = tfidf_vec / norm
        return tfidf_vec

    print("Running verification on full dataset...")
    X_list = []
    y = df['label'].values
    
    for i, row in df.iterrows():
        url = str(row['typosquatting_url']).lower()
        tfidf = transform_manual(url)
        length = len(url)
        homoglyphs = get_homoglyph_count(url)
        has_numbers = 1 if re.search(r'\d', url) else 0
        
        features = np.concatenate([tfidf, [length, homoglyphs, has_numbers]])
        X_list.append(features)
        
    X = np.array(X_list)
    
    # Predict using coefficients and intercept
    z = np.dot(X, model_data['coefficients']) + model_data['intercept']
    probs = 1 / (1 + np.exp(-z))
    preds = (probs > 0.5).astype(int)
    
    print("\nVerification Results:")
    print(classification_report(y, preds))
    print("Confusion Matrix:")
    print(confusion_matrix(y, preds))
    
    # Test cases
    test_cases = [
        "google.com",
        "g0ogle.com",
        "paypa1.com",
        "microsoft-support.com",
        "apple.com",
        "facebo0k.com"
    ]
    
    print("\nSample Test Cases:")
    for test_url in test_cases:
        feat = transform_manual(test_url)
        l = len(test_url)
        h = get_homoglyph_count(test_url)
        n = 1 if re.search(r'\d', test_url) else 0
        v = np.concatenate([feat, [l, h, n]])
        p = 1 / (1 + np.exp(-(np.dot(v, model_data['coefficients']) + model_data['intercept'])))
        print(f"URL: {test_url:25} Typosquatting Prob: {p:.4f}")

if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    verify_model()
