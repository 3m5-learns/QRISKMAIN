import re

def summarize_diagnose(file_path):
    with open(file_path, 'rb') as f:
        content = f.read().decode('utf-16le', errors='ignore')
    
    print("=== Diagnostic Summary ===")
    
    # Extract Predicted Probability
    prob_match = re.search(r"Predicted Probability: ([\d.]+)", content)
    if prob_match:
        print(f"Predicted Probability: {prob_match.group(1)}")
    
    # Extract Max Cosine Similarity
    sim_match = re.search(r"Max Cosine Similarity: ([\d.]+)", content)
    if sim_match:
        print(f"Max Cosine Similarity: {sim_match.group(1)}")
        
    # Extract Top Contributions
    print("\nTop Contributions:")
    contrib_section = re.search(r"Feature Contributions \(Top\):(.*?)\n\n", content, re.DOTALL)
    if contrib_section:
        lines = contrib_section.group(1).strip().split('\n')
        for line in lines[:10]:
            print(f"  {line.strip()}")
            
    # Extract Dataset Context
    print("\nDataset Context:")
    context_section = re.search(r"--- Dataset Context ---(.*?)Overall Class Distribution:", content, re.DOTALL)
    if context_section:
        lines = context_section.group(1).strip().split('\n')
        for line in lines:
            if 'Token' in line:
                print(f"  {line.strip()}")
                
    # Class Distribution
    dist_section = re.search(r"Overall Class Distribution:(.*?)Parameterized URLs:", content, re.DOTALL)
    if dist_section:
        print("\nClass Distribution:")
        print(dist_section.group(1).strip())
        
    # Parameterized
    param_match = re.search(r"Parameterized URLs: (.*)", content)
    if param_match:
        print(f"\nParameterized URLs Analysis: {param_match.group(1)}")

if __name__ == "__main__":
    summarize_diagnose("diagnose_output.txt")
