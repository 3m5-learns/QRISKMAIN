import pandas as pd
import numpy as np
import json
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report

def train_and_export():
    print("Loading dataset...")
    try:
        # Load dataset, handling potential reading errors
        df = pd.read_csv('dataset.csv', on_bad_lines='skip')
    except FileNotFoundError:
        print("Error: dataset.csv not found.")
        return

    print(f"Dataset shape: {df.shape}")
    print("Columns:", df.columns.tolist())

    # Map labels
    # safe -> 0
    # dangerous -> 1
    # warning -> 1 (Treating warning as malicious for conservative safety)
    label_map = {
        'safe': 0,
        'dangerous': 1,
        'warning': 1
    }
    
    # Filter out rows where level is unknown or NaN
    df = df[df['level'].isin(label_map.keys())]
    
    df['target'] = df['level'].map(label_map)
    
    # Ensure content is string
    df['content'] = df['content'].astype(str)
    
    X = df['content']
    y = df['target']

    print(f"Training on {len(df)} samples...")
    print(f"Class distribution:\n{y.value_counts()}")

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Vectorization
    # Using specific token pattern to match JS implementation
    vectorizer = TfidfVectorizer(max_features=1000, token_pattern=r"(?u)\b\w\w+\b")
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)
    
    # Training
    clf = LogisticRegression(solver='liblinear', class_weight='balanced')
    clf.fit(X_train_vec, y_train)

    print("Model trained.")
    print("Evaluating...")
    y_pred = clf.predict(X_test_vec)
    print(classification_report(y_test, y_pred))

    # Export to JSON
    print("Exporting model to JSON...")
    
    # Prepare JSON data ensuring native types for JSON serialization
    vocab = {k: int(v) for k, v in vectorizer.vocabulary_.items()}
    
    model_data = {
        "vocabulary": vocab,
        "idf": vectorizer.idf_.tolist(),
        "coefficients": clf.coef_[0].tolist(),
        "intercept": float(clf.intercept_[0])
    }
    
    with open("model.json", "w") as f:
        json.dump(model_data, f)
    
    print("Model saved to model.json")

if __name__ == "__main__":
    train_and_export()
