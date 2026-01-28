import re
import csv

def extract_data():
    ts_file = '../src/data/trainingData.ts'
    csv_file = 'dataset.csv'
    
    print(f"Reading {ts_file}...")
    with open(ts_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Simple regex to extract object literals. 
    # This is brittle but works for the current known format.
    # Matches: { url: '...', label: '...', ... }
    pattern = r"\{\s*url:\s*'([^']+)',\s*label:\s*'([^']+)'"
    matches = re.findall(pattern, content)
    
    print(f"Found {len(matches)} entries.")
    
    with open(csv_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['url', 'label'])
        writer.writerows(matches)
        
    print(f"Data written to {csv_file}")

if __name__ == "__main__":
    extract_data()
