import json

def verify_model(model_path):
    with open(model_path, 'r') as f:
        data = json.load(f)
    
    print(f"Features: {len(data['coefficients'])}")
    print(f"Struct Min: {len(data['struct_min'])}")
    print(f"Struct Max: {len(data['struct_max'])}")
    print(f"Malicious Pool size: {len(data['malicious_pool'])}")
    
    # 1000 TF-IDF + 1 Sim + 11 Struct = 1012
    expected = 1012
    if len(data['coefficients']) == expected:
        print("Feature count matches expected (1012).")
    else:
        print(f"Warning: Expected {expected} features, got {len(data['coefficients'])}")

if __name__ == "__main__":
    verify_model("../src/data/model.json")
