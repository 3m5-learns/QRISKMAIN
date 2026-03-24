import json
import numpy as np
import re

def tokenize(text):
    regex = r"(?u)\b\w\w+\b"
    return re.findall(regex, text.lower())

def diagnose():
    url = "https://www.snapchat.com/add/username?src=QR_CODE"
    model_path = "../src/data/model.json"
    
    with open(model_path, 'r') as f:
        model = json.load(f)
        
    vocab = model['vocabulary']
    idf = np.array(model['idf'])
    coeffs = np.array(model['coefficients'])
    intercept = model['intercept']
    pool = model['malicious_pool']
    
    tokens = tokenize(url)
    
    # TF-IDF
    tf = np.zeros(len(vocab))
    for t in tokens:
        if t in vocab:
            tf[vocab[t]] += 1
            
    tfidf = tf * idf
    norm = np.sqrt(np.sum(tfidf**2))
    if norm > 0:
        tfidf /= norm
        
    # Similarity
    max_sim = 0
    for mal_vec in pool:
        sim = 0
        for idx, val in zip(mal_vec['i'], mal_vec['v']):
            sim += tfidf[idx] * val
        if sim > max_sim:
            max_sim = sim
            
    # Contributions
    contribs = []
    for i in range(len(vocab)):
        if tfidf[i] > 0:
            token = [k for k, v in vocab.items() if v == i][0]
            contribs.append((token, tfidf[i], coeffs[i], tfidf[i] * coeffs[i]))
            
    sim_contrib = max_sim * coeffs[-1]
    
    # Total Score
    logit = intercept + np.sum([c[3] for c in contribs]) + sim_contrib
    prob = 1 / (1 + np.exp(-logit))
    
    print(f"URL: {url}")
    print(f"Intercept: {intercept:.4f}")
    print(f"Max Sim: {max_sim:.4f} (Weight: {coeffs[-1]:.4f}, Contrib: {sim_contrib:.4f})")
    print("\nTop Token Contribs:")
    for t, val, w, c in sorted(contribs, key=lambda x: abs(x[3]), reverse=True):
        print(f"  {t:15}: vec={val:.4f}, weight={w:.4f}, contrib={c:.4f}")
        
    print(f"\nFinal Logit: {logit:.4f}")
    print(f"Final Probability: {prob:.4f}")
    
    return {
        "url": url,
        "intercept": intercept,
        "max_sim": max_sim,
        "sim_weight": coeffs[-1],
        "sim_contrib": sim_contrib,
        "contribs": contribs,
        "logit": logit,
        "prob": prob
    }

if __name__ == "__main__":
    diagnose()
