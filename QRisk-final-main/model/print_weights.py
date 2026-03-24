import json
import numpy as np

def print_top_weights(model_path):
    with open(model_path, 'r') as f:
        model = json.load(f)
    
    vocab = model['vocabulary']
    coeffs = np.array(model['coefficients'])
    inv_vocab = {v: k for k, v in vocab.items()}
    
    print(f"Similarity Feature Weight: {coeffs[-1]:.4f}")
    
    # Sort TF-IDF coefficients
    tfidf_coeffs = coeffs[:-1]
    top_indices = np.argsort(tfidf_coeffs)[-30:]
    bottom_indices = np.argsort(tfidf_coeffs)[:30]
    
    print("\nTop 30 Malicious Tokens (Highest Weights):")
    for idx in top_indices[::-1]:
        print(f"  {inv_vocab[idx]:20}: {tfidf_coeffs[idx]:.4f}")
        
    print("\nTop 30 Benign Tokens (Lowest Weights):")
    for idx in bottom_indices:
        print(f"  {inv_vocab[idx]:20}: {tfidf_coeffs[idx]:.4f}")
        
    # Check specific tokens from the Snapchat URL
    snapchat_tokens = ["snapchat", "add", "username", "src", "qr_code"]
    print("\nSnapchat URL Token Weights:")
    for token in snapchat_tokens:
        if token in vocab:
            idx = vocab[token]
            print(f"  {token:20}: {tfidf_coeffs[idx]:.4f}")
        else:
            print(f"  {token:20}: [Not in Vocabulary]")

if __name__ == "__main__":
    print_top_weights("../src/data/model.json")
