import json
import csv
import pandas as pd
from urllib.parse import urlparse
import os

def generate_dataset():
    json_path = '../src/data/typosquatting_dataset.json'
    main_dataset_path = 'dataset.csv'
    output_path = 'typosquat_dataset_train.csv'
    
    print(f"Loading typosquatting JSON from {json_path}...")
    with open(json_path, 'r', encoding='utf-8') as f:
        typosquat_data = json.load(f)
    
    positive_samples = []
    for item in typosquat_data:
        positive_samples.append({
            'typosquatting_url': item['typosquatting_url'].lower().strip(),
            'legitimate_domain': item['legitimate_domain'].lower().strip(),
            'label': 1
        })
    
    print(f"Loaded {len(positive_samples)} positive (typosquatting) samples.")
    
    print(f"Loading general dataset for negative samples from {main_dataset_path}...")
    try:
        # Load benign/safe URLs to use as negative samples
        df = pd.read_csv(main_dataset_path, on_bad_lines='skip')
        benign_urls = df[df['level'] == 'safe']['content'].astype(str).unique()
        
        negative_samples = []
        for url in benign_urls:
            # Basic domain extraction
            try:
                if '://' not in url:
                    domain = url.split('/')[0]
                else:
                    domain = urlparse(url).netloc
                
                if domain:
                    negative_samples.append({
                        'typosquatting_url': domain.lower().strip(),
                        'legitimate_domain': domain.lower().strip(), # For benign, it IS the legitimate domain
                        'label': 0
                    })
            except:
                continue
            
            # Limit negative samples to balance the dataset somewhat, but keep it realistic
            if len(negative_samples) >= len(positive_samples) * 5:
                break
                
        print(f"Loaded {len(negative_samples)} negative (safe) samples.")
        
    except Exception as e:
        print(f"Error loading main dataset: {e}")
        negative_samples = []

    all_samples = positive_samples + negative_samples
    
    print(f"Writing {len(all_samples)} samples to {output_path}...")
    with open(output_path, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=['typosquatting_url', 'legitimate_domain', 'label'])
        writer.writeheader()
        writer.writerows(all_samples)
        
    print("Dataset generation complete.")

if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    generate_dataset()
