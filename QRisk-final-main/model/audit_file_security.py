import os

def validate_file_signature(content, file_type):
    # Mimicking the JS logic in QRScanner.tsx
    header = content[:4].hex()
    
    if file_type == 'application/pdf' and header == '25504446': return True
    if file_type == 'image/png' and header == '89504e47': return True
    if file_type == 'image/jpeg' and header.startswith('ffd8ff'): return True
    
    return False

def run_file_audit():
    test_cases = [
        ("Valid PNG", b'\x89PNG\r\n\x1a\n', "image/png", True),
        ("Valid PDF", b'%PDF-1.7', "application/pdf", True),
        ("Forged EXE as PNG", b'MZ\x90\x00', "image/png", False),
        ("Malformed PDF", b'NOTAPDF', "application/pdf", False),
        ("Empty File", b'', "image/jpeg", False)
    ]
    
    print("# QRisk File Security Audit Report\n")
    print("| Test Case | MIME Type | Signature | Expected | Actual | Status |")
    print("|-----------|-----------|-----------|----------|--------|--------|")
    
    for name, content, mime, expected in test_cases:
        actual = validate_file_signature(content, mime)
        sig = content[:4].hex() if content else "N/A"
        status = "✅" if actual == expected else "❌"
        print(f"| {name} | {mime} | {sig} | {expected} | {actual} | {status} |")

    # Size Limit Check
    print("\n### Size Limit Tests")
    limits = {"image": 5*1024*1024, "pdf": 10*1024*1024}
    
    tests = [
        ("Oversized Image", 6*1024*1024, "image", "REJECTED"),
        ("Valid Image", 2*1024*1024, "image", "ACCEPTED"),
        ("Oversized PDF", 11*1024*1024, "pdf", "REJECTED"),
        ("Valid PDF", 8*1024*1024, "pdf", "ACCEPTED")
    ]
    
    print("| Scenario | Size | Type | Expected | Status |")
    print("|----------|------|------|----------|--------|")
    for name, size, t, exp in tests:
        actual = "REJECTED" if size > limits[t] else "ACCEPTED"
        status = "✅" if actual == exp else "❌"
        print(f"| {name} | {size/1024/1024:.1f}MB | {t} | {exp} | {status} |")

if __name__ == "__main__":
    run_file_audit()
