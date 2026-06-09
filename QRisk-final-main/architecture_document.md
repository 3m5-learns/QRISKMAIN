# QRisk System Architecture Document

This document outlines the system architecture of the QRisk application, based exclusively on the current implementation in the codebase.

## 1. Five-Layer Architecture Overview

The system is structured into five distinct layers handling everything from user interaction to threat analysis and local data persistence.

*   **UI Layer**: Built with **React** and **Vite** as the build tool. Styling is managed using **Tailwind CSS**. It provides the interface for scanning, viewing results, and adjusting settings (e.g., `App.tsx`, `components/QRScanner.tsx`, `components/ThreatAnalysis.tsx`).
*   **Scanning Engine**: Utilizes **`qr-scanner`** for reading QR codes from the device's camera or uploaded images. File uploads, especially PDFs, are parsed using the **`pdfjs-dist`** library to render pages to a canvas for secure visual metadata extraction and sanitization.
*   **Threat Analytics Core**: Housed in the `src/utils/` directory. It forms the primary logic for URL and text processing. Key modules include `threatAnalysis.ts` for heuristic logic, entropy checking, redirect resolution, and signal aggregation, and `typosquatInference.ts` for evaluating domain legitimacy against known typo patterns.
*   **Storage Layer**: Relies on browser **`localStorage`** for offline data persistence. It stores the scan history under the `qrisk-history` key and user language preferences under the `qrisk-language` key.
*   **Capacitor Native Bridge**: Uses the **`@capacitor/browser`** plugin to execute native device capabilities. It handles safely opening links through an in-app WebView rather than directly via the browser window.

---

## 2. Component Dependency Map

The following map illustrates the component import structure, flowing downwards from the application root:

*   **`main.tsx`**
    *   ↳ **`App.tsx`** (Main UI Orchestrator)
        *   ↳ **`contexts/LanguageContext.tsx`** (State management for localization)
        *   ↳ **`components/LanguageSelector.tsx`** (Initial locale selection screen)
        *   ↳ **`components/QRScanner.tsx`** (Camera parsing and file upload logic)
            *   ↳ Imports: `qr-scanner`, `pdfjs-dist`
        *   ↳ **`components/ThreatAnalysis.tsx`** (Displays analysis results and technical audit)
            *   ↳ Imports: `@capacitor/browser`
        *   ↳ **`components/ScanHistory.tsx`** (List of past scans with filtering/exporting)
            *   ↳ Imports: `date-fns`
        *   ↳ **`utils/threatAnalysis.ts`** (Threat evaluation core module)
            *   ↳ Imports: `axios` (for HTTP requests & redirects)
            *   ↳ Imports: `utils/typosquatInference.ts` (Typosquatting evaluation)
            *   ↳ Imports: `utils/translations.ts`
            *   ↳ Imports: `data/typosquatting_dataset.json` (Static dataset matching)

*(Note: `modelInference.ts` is imported in `threatAnalysis.ts`, but per limitations, ML model features are excluded from this structural overview.)*

---

## 3. End-to-End Data Flow

The application processes data through a strict pipeline from input to local storage.

### Input Methods
1.  **Camera**: Live video feed parsed by `qr-scanner`.
2.  **Image Upload**: Validates file magic bytes (PNG/JPEG/PDF) and applies drawing/rendering strategies to a canvas to strip malicious polyglots, followed by parsing by `qr-scanner`.
3.  **Manual Text**: Direct URL or string input from the application UI.

### Scanning Phases
*   **Phase 1 (Quick Scan):** Triggers synchronously. Extracts strings or URLs, evaluates foundational regex-based patterns including URL shorteners, raw IP addressing, suspicious keywords, and superficial homoglyph detection.
*   **Phase 2 (Deep Scan):** Triggers asynchronously for URLs. Normalizes protocols, resolves network redirects, performs structural mathematical checks (entropy), evaluates typosquatting characteristics, and calculates an aggregate score (0 to 100).

### Outcomes
The final scan score binds the result to three discrete states:
1.  **Safe**: Threat score ≤ 40. The application automatically redirects the user cleanly into a secure context if strict automation is enabled.
2.  **Warning**: Threat score 41 - 75. Signals suspicious patterns and requires explicit user consent before proceeding.
3.  **Dangerous**: Threat score > 75. Emits strict warnings and disables direct interaction/redirection for user safety.

### End-to-End Data Pipeline

```mermaid
flowchart TD
    A1[Camera Feed] --> B(Input Capture/Sanitization)
    A2[Image/PDF Upload] --> B
    A3[Manual URL Input] --> B
    
    B --> C[Phase 1: Quick Scan]
    C --> D{Is URL?}
    
    D -- Yes --> E[Phase 2: Deep Scan]
    E --> E1(Protocol Validation)
    E --> E2(Redirect Resolution)
    E --> E3(Structural Entropy)
    E --> E4(Dataset Heuristics)
    E --> E5(Typosquatting Detection)
    
    D -- No --> F[Phase 1 Text Result]
    E1 & E2 & E3 & E4 & E5 --> G[Risk Score Aggregation]
    
    F --> H{Outcome Triage}
    G --> H
    
    H -- Safe (0-40) --> I1[Safe Flow]
    H -- Warning (41-75) --> I2[Warning Flow]
    H -- Dangerous (76-100) --> I3[Dangerous Flow]
    
    I1 & I2 & I3 --> J[(localStorage: qrisk-history)]
```

---

## 4. Phase 2 Deep Scan Breakdown

The multi-signal engine conducts several technical evaluations:

### Functional Deep Scan Signals
*   **Protocol Validation**: Uses `axios.head` to probe for HTTPS connection upgrades safely.
*   **Redirect Resolution**: Employs `axios.get` to follow network redirect chains (max 5 hops) mapping to the ultimate destination URL.
*   **Shannon Entropy**: Applies frequency character computation to flag mathematically significant randomization (common in algorithmic domain generation).
*   **Domain Heuristics**: Validates URL structure, limits Top-Level Domains (TLDs like `.tk` or `.xyz`), counts suspicious subsets, and detects unusually deep subdomains.
*   **Typosquatting Detection**: Cross-references against a deterministic dataset file (`typosquatting_dataset.json`) and scores topological character variations representing brand spoofing.

### Mocked Signals *(Not Yet Implemented)*
*   **Domain Age**: Employs the `mockGetDomainAge` function which hardcodes returned integer numbers based on arbitrary keyword inclusions (e.g., safe lists versus "scam" strings) rather than querying legitimate WHOIS records. *(Mocked)*
*   **HTML Page Scan**: Evaluates the `scanLandingPage` function, which mocks background HTML inspection by selectively returning simulated True/False flags for verification captchas and phishing keywords based strictly on random probabilities rather than legitimate unrendered DOM evaluation. *(Mocked)*

---

## 5. Capacitor Native Bridge

The app utilizes the `@capacitor/browser` plugin specifically designed for hybrid application models instead of deploying the standard Window API `window.open`. 

When a link qualifies as safe or when a user overrides a warning, the `Browser.open({ url })` command pushes the verified endpoint to an isolated, sandboxed Web View boundary layer (e.g., Safari View Controller on iOS or Chrome Custom Tabs on Android). Relying on this browser bridge minimizes XSS execution overlap and keeps the primary structural DOM of the hybrid app physically detached from potentially volatile runtime scripts generated by unfamiliar destination domains.

---

## 6. LocalStorage Schema

All historical scan information is persisted within the browser cache, accessible via the `qrisk-history` key. Scans limit to a 100-entry sliding array composed of serialized JSON objects matching the structural layout of the `ScanResult` schema:

```json
[
  {
    "id": "1675204481351-a9bcd",
    "content": "https://example.com/scanned-link",
    "timestamp": "2026-03-26T15:30:00.000Z",
    "threatAnalysis": {
      "level": "safe",
      "score": 10,
      "reasons": ["Domain is verified as a known trusted source"],
      "recommendation": "Safe to visit.",
      "details": {
        "urlFeatures": {
          "domain": "example.com",
          "length": 32,
          "hasIP": false,
          "hasSubdomains": 0,
          "hasSpecialChars": true,
          "specialCharCounts": { "at": 0, "percent": 0, "question": 0, "equal": 0, "dot": 1 },
          "pathSegments": 1,
          "isHTTPS": true,
          "suspiciousWords": [],
          "tld": "com",
          "isShortened": false
        },
        "mlScore": 0,
        "mlConfidence": 0,
        "multiSignal": {
          "original_url": "...",
          "normalized_url": "...",
          "final_url": "...",
          "redirect_chain": ["..."],
          "redirect_depth": 0,
          "domain_age_days": 5000,
          "entropy_score": 3.4,
          "tld_flag": false,
          "intermediate_challenge_detected": false,
          "phishing_keyword_score": 0,
          "protocol_score": 0,
          "typosquatting_detected": false,
          "typosquatting_score": 0,
          "typosquatting_prob": 0,
          "dataset_match": false,
          "final_risk_score": 10,
          "classification": "safe"
        }
      }
    }
  }
]
```

---

*Note: The architecture is modular and designed to allow a machine learning component and non-URL payload detection to be added in the final phase without changing the existing structure.*
