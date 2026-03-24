import pandas as pd
import numpy as np
import json
import re
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
import os

def get_homoglyph_count(text):
    # Very basic check for non-ascii characters often used in homoglyph attacks
    try:
        text.encode('ascii')
        return 0
    except UnicodeEncodeError:
        count = 0
        for char in text:
            if ord(char) > 127:
                count += 1
        return count

def train_model():
    dataset_path = 'typosquat_dataset_train.csv'
    output_model_path = '../src/data/typosquat_model.json'
    
    if not os.path.exists(dataset_path):
        print(f"Error: {dataset_path} not found.")
        return

    print(f"Loading dataset from {dataset_path}...")
    df = pd.read_csv(dataset_path)
    print(f"Dataset size: {len(df)}")
    
    # 1. Feature Engineering
    print("Engineering features...")
    df['typosquatting_url'] = df['typosquatting_url'].astype(str).str.lower()
    
    # Domain Length
    df['length'] = df['typosquatting_url'].apply(len)
    
    # Homoglyph count
    df['homoglyphs'] = df['typosquatting_url'].apply(get_homoglyph_count)
    
    # Numeric substitution check (e.g., g0ogle)
    df['has_numbers'] = df['typosquatting_url'].apply(lambda x: 1 if re.search(r'\d', x) else 0)
    
    # 2. Vectorization (Character 3-grams)
    print("Vectorizing character n-grams...")
    # char-level n-grams capture patterns like "g0o", "micr0", etc.
    vectorizer = TfidfVectorizer(analyzer='char', ngram_range=(3, 3), max_features=1000)
    X_tfidf = vectorizer.fit_transform(df['typosquatting_url']).toarray()
    
    # Combine features
    X_struct = df[['length', 'homoglyphs', 'has_numbers']].values
    X = np.hstack([X_tfidf, X_struct])
    y = df['label'].values
    
    # 3. Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # 4. Train Model
    print("Training Logistic Regression model...")
    model = LogisticRegression(max_iter=1000, class_weight='balanced')
    model.fit(X_train, y_train)
    
    # 5. Evaluate
    print("\nEvaluation results:")
    y_pred = model.predict(X_test)
    print(classification_report(y_test, y_pred))
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    
    # 6. Export for JavaScript Inference
    print(f"\nExporting model to {output_model_path}...")
    
    # Ensure directory exists
    os.makedirs(os.path.dirname(output_model_path), exist_ok=True)
    
    # Ensure all values are JSON serializable
    vocab = {str(k): int(v) for k, v in vectorizer.vocabulary_.items()}
    
    # Export params
    export_data = {
        "coefficients": [float(c) for c in model.coef_[0]],
        "intercept": float(model.intercept_[0]),
        "vocabulary": vocab,
        "idf": [float(i) for i in vectorizer.idf_],
        "feature_names": [str(f) for f in vectorizer.get_feature_names_out()] + ['length', 'homoglyphs', 'has_numbers'],
        "params": {
            "ngram_range": [3, 3],
            "max_features": 1000
        }
    }
    
    with open(output_model_path, 'w', encoding='utf-8') as f:
        json.dump(export_data, f, indent=2)
        
    print("Model export complete.")

if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    train_model()
