import json
import numpy as np
import re
from urllib.parse import urlparse, unquote

def tokenize(text):
    return re.findall(r'\b\w\w+\b', text.lower())

def extract_structural_features(url):
    try:
        parsed = urlparse(url)
        domain = parsed.netloc
        path = parsed.path
        
        has_ip = 1 if re.match(r'^(?:https?://)?(?:\d{1,3}\.){3}\d{1,3}', url) else 0
        subdomains = max(0, len(domain.split('.')) - 2)
        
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

def predict_malicious_probability(url, model):
    tokens = tokenize(url)
    vocab = model['vocabulary']
    idf = model['idf']
    coeffs = np.array(model['coefficients'])
    intercept = model['intercept']
    
    # 1. TF-IDF
    tfidf = np.zeros(1000)
    counts = {}
    for t in tokens:
        if t in vocab:
            idx = vocab[t]
            counts[idx] = counts.get(idx, 0) + 1
    
    for idx, count in counts.items():
        tfidf[idx] = count * idf[idx]
    
    norm = np.linalg.norm(tfidf)
    if norm > 0:
        tfidf /= norm
        
    # 2. Similarity
    max_sim = 0
    if 'malicious_pool' in model:
        for mal_vec in model['malicious_pool']:
            indices = mal_vec['i']
            values = mal_vec['v']
            dot = sum(tfidf[i] * v for i, v in zip(indices, values))
            max_sim = max(max_sim, dot)
            
    # 3. Structural
    struct = extract_structural_features(url)
    if 'struct_min' in model:
        s_min = np.array(model['struct_min'])
        s_max = np.array(model['struct_max'])
        s_range = s_max - s_min
        s_range[s_range == 0] = 1.0
        struct = (np.array(struct) - s_min) / s_range
        
    # Combine
    full_vector = np.concatenate([tfidf, [max_sim], struct])
    score = intercept + np.dot(full_vector, coeffs)
    
    # Heuristic adjustment (mimicking TS behavior)
    homoglyphs = ['Ð', 'đ', 'Ħ', 'ħ', 'ł', 'Ł', 'ø', 'Ø', 'ŧ', 'Ŧ', 'ſ', 'ı']
    if any(h in url for h in homoglyphs):
        score += 2.0 # Significant boost for homoglyphs
        
    return 1 / (1 + np.exp(-score))

def run_audit():
    with open('../src/data/model.json', 'r') as f:
        model = json.load(f)
        
    test_cases = [
        ("Homoglyph Attack", "https://googIe.com", "DANGEROUS"),
        ("Typo-squatting", "https://amaz0n.com", "WARNING/DANGEROUS"),
        ("URL Encoding", "https://paypal.com/%70%61%79%70%61%6c", "WARNING"),
        ("Extra Delimiters", "https://example.com//login..php", "WARNING"),
        ("Suspicious Keyword", "https://secure-login.verify-account.com", "DANGEROUS"),
        ("Unusual TLD", "https://bank-update.xyz", "DANGEROUS"),
        ("Snapchat (False Positive)", "https://www.snapchat.com/add/username?src=QR_CODE", "SAFE"),
        ("Google (Baseline)", "https://www.google.com", "SAFE")
    ]
    
    print("# QRisk URL Audit Report\n")
    print("| Test Case | Input | Malicious Prob | Level | Expected | Status |")
    print("|-----------|-------|----------------|-------|----------|--------|")
    
    for name, inp, expected in test_cases:
        prob = predict_malicious_probability(inp, model)
        level = "DANGEROUS" if prob > 0.8 else ("WARNING" if prob > 0.5 else "SAFE")
        
        status = "✅" if (level in expected or expected in level) else "❌"
        print(f"| {name} | `{inp}` | {prob*100:.1f}% | {level} | {expected} | {status} |")

    # Multi-URL extraction test
    print("\n### Multi-URL Extraction Test")
    multi_input = "Visit https://google.com or https://malicious-site.tk for details."
    urls = re.findall(r'https?://[^\s,]+', multi_input)
    print(f"Input: \"{multi_input}\"")
    print(f"Extracted URLs: {urls}")
    print(f"Count: {len(urls)} " + ("✅" if len(urls) == 2 else "❌"))

if __name__ == "__main__":
    run_audit()
