export const translations = {
  en: {
    // App Title and Header
    appTitle: 'QRisk - AI-Powered QR Code Threat Detection',
    appSubtitle: 'AI-Powered QR Threat Detection',
    
    // Language Selection
    selectLanguage: 'Select Language',
    english: 'English',
    nepali: 'नेपाली',
    continue: 'Continue',
    
    // Navigation
    scanner: 'Scanner',
    history: 'History',
    settings: 'Settings',
    
    // Scanner Tab
    cameraScan: 'Camera Scan',
    uploadImage: 'Upload Image',
    todaysScans: "Today's Scans",
    total: 'Total',
    safe: 'Safe',
    threats: 'Threats',
    readyToScan: 'Ready to Scan',
    readyToScanDesc: 'Use the scanner to analyze QR codes for potential threats',
    recentScans: 'Recent Scans',
    
    // QR Scanner
    liveQRScanner: 'Live QR Scanner',
    scannerDesc: 'Point your camera at a QR code to analyze it for threats',
    cameraReady: 'Camera ready',
    startScanning: 'Start Scanning',
    stopScanning: 'Stop Scanning',
    cameraUnavailable: 'Camera Unavailable',
    scanning: 'Scanning...',
    uploadQRImage: 'Upload QR Code Image',
    uploadDesc: 'Select an image file containing a QR code to analyze',
    selectImage: 'Select Image',
    noQRFound: 'No QR code found in the image. Please try another image.',
    cameraPermissionError: 'Failed to access camera. Please check permissions.',
    
    // Threat Analysis
    safeContent: 'Safe Content',
    potentiallySuspicious: 'Potentially Suspicious',
    dangerousContent: 'Dangerous Content',
    analysisComplete: 'Analysis complete',
    threatScore: 'Threat Score',
    scannedContent: 'Scanned Content',
    secureConnection: 'Secure connection',
    insecureConnection: 'Insecure connection',
    urlAnalysis: 'URL Analysis',
    domain: 'Domain',
    length: 'Length',
    chars: 'chars',
    https: 'HTTPS',
    ipAddress: 'IP Address',
    subdomains: 'Subdomains',
    shortened: 'Shortened',
    yes: 'Yes',
    no: 'No',
    analysisDetails: 'Analysis Details',
    recommendation: 'Recommendation',
    visitSite: 'Visit Site',
    blocked: 'Blocked',
    copyURL: 'Copy URL',
    
    // Threat Levels
    SAFE: 'SAFE',
    WARNING: 'WARNING',
    DANGEROUS: 'DANGEROUS',
    
    // History
    scanHistory: 'Scan History',
    totalScans: 'total scans',
    export: 'Export',
    clear: 'Clear',
    searchScans: 'Search scans...',
    allThreats: 'All Threats',
    newestFirst: 'Newest First',
    oldestFirst: 'Oldest First',
    highestThreat: 'Highest Threat',
    noResultsFound: 'No Results Found',
    adjustCriteria: 'Try adjusting your search or filter criteria',
    noScansYet: 'No scans have been performed yet',
    score: 'Score',
    findings: 'findings',
    clearHistoryConfirm: 'Are you sure you want to clear all scan history?',
    
    // Settings
    settingsTitle: 'Settings',
    threatDetectionSensitivity: 'Threat Detection Sensitivity',
    high: 'High (Recommended)',
    medium: 'Medium',
    low: 'Low',
    autoBlockDangerous: 'Auto-block dangerous URLs',
    saveHistoryLocally: 'Save scan history locally',
    showDetailedExplanations: 'Show detailed threat explanations',
    language: 'Language',
    
    // Recommendations
    safeUrlRecommendation: 'This URL appears to be safe, but always verify the source before entering personal information.',
    safeContentRecommendation: 'This content appears to be safe with no immediate threats detected.',
    warningUrlRecommendation: 'Exercise caution with this URL. Verify the source and avoid entering sensitive information.',
    warningContentRecommendation: 'This content contains potentially suspicious elements. Proceed with caution.',
    dangerousUrlRecommendation: 'DO NOT visit this URL. It contains multiple indicators of malicious intent and could compromise your security.',
    dangerousContentRecommendation: 'This content appears to be dangerous and should not be trusted. Do not follow any instructions it contains.',
    
    // Threat Reasons
    insecureHttp: 'Uses insecure HTTP connection instead of HTTPS',
    usesIpAddress: 'Uses IP address instead of domain name (common in malicious URLs)',
    trustedDomain: 'Domain appears to be from a trusted source',
    suspiciousDomain: 'Domain is known to be associated with suspicious activity',
    unusuallyLong: 'URL is unusually long, which can be used to hide malicious intent',
    manySubdomains: 'High number of subdomains can indicate malicious intent',
    specialChars: 'Contains suspicious special characters or encoding',
    suspiciousKeyword: 'Contains suspicious keyword',
    suspiciousTld: 'Uses suspicious top-level domain',
    urlShortener: 'Uses URL shortening service, which can hide the real destination',
    noThreatsDetected: 'No immediate threats detected, but always verify the source',
    encodedContent: 'Contains URL-encoded characters that may hide malicious content',
    unusuallyLongContent: 'Content is unusually long, may contain embedded data',
    noSuspiciousPatterns: 'No suspicious patterns detected in text content',
  },
  
  ne: {
    // App Title and Header
    appTitle: 'QRisk - AI-संचालित QR कोड खतरा पत्ता लगाउने',
    appSubtitle: 'AI-संचालित QR खतरा पत्ता लगाउने',
    
    // Language Selection
    selectLanguage: 'भाषा छान्नुहोस्',
    english: 'English',
    nepali: 'नेपाली',
    continue: 'जारी राख्नुहोस्',
    
    // Navigation
    scanner: 'स्क्यानर',
    history: 'इतिहास',
    settings: 'सेटिङहरू',
    
    // Scanner Tab
    cameraScan: 'क्यामेरा स्क्यान',
    uploadImage: 'छवि अपलोड गर्नुहोस्',
    todaysScans: 'आजका स्क्यानहरू',
    total: 'कुल',
    safe: 'सुरक्षित',
    threats: 'खतराहरू',
    readyToScan: 'स्क्यान गर्न तयार',
    readyToScanDesc: 'सम्भावित खतराहरूको लागि QR कोडहरू विश्लेषण गर्न स्क्यानर प्रयोग गर्नुहोस्',
    recentScans: 'हालका स्क्यानहरू',
    
    // QR Scanner
    liveQRScanner: 'लाइभ QR स्क्यानर',
    scannerDesc: 'खतराहरूको लागि विश्लेषण गर्न आफ्नो क्यामेरालाई QR कोडमा देखाउनुहोस्',
    cameraReady: 'क्यामेरा तयार',
    startScanning: 'स्क्यानिङ सुरु गर्नुहोस्',
    stopScanning: 'स्क्यानिङ रोक्नुहोस्',
    cameraUnavailable: 'क्यामेरा उपलब्ध छैन',
    scanning: 'स्क्यान गर्दै...',
    uploadQRImage: 'QR कोड छवि अपलोड गर्नुहोस्',
    uploadDesc: 'विश्लेषणको लागि QR कोड भएको छवि फाइल चयन गर्नुहोस्',
    selectImage: 'छवि चयन गर्नुहोस्',
    noQRFound: 'छविमा कुनै QR कोड फेला परेन। कृपया अर्को छवि प्रयास गर्नुहोस्।',
    cameraPermissionError: 'क्यामेरा पहुँच गर्न असफल। कृपया अनुमतिहरू जाँच गर्नुहोस्।',
    
    // Threat Analysis
    safeContent: 'सुरक्षित सामग्री',
    potentiallySuspicious: 'सम्भावित संदिग्ध',
    dangerousContent: 'खतरनाक सामग्री',
    analysisComplete: 'विश्लेषण पूरा',
    threatScore: 'खतरा स्कोर',
    scannedContent: 'स्क्यान गरिएको सामग्री',
    secureConnection: 'सुरक्षित जडान',
    insecureConnection: 'असुरक्षित जडान',
    urlAnalysis: 'URL विश्लेषण',
    domain: 'डोमेन',
    length: 'लम्बाइ',
    chars: 'अक्षरहरू',
    https: 'HTTPS',
    ipAddress: 'IP ठेगाना',
    subdomains: 'उप-डोमेनहरू',
    shortened: 'छोटो पारिएको',
    yes: 'हो',
    no: 'होइन',
    analysisDetails: 'विश्लेषण विवरणहरू',
    recommendation: 'सिफारिस',
    visitSite: 'साइट भ्रमण गर्नुहोस्',
    blocked: 'अवरुद्ध',
    copyURL: 'URL प्रतिलिपि गर्नुहोस्',
    
    // Threat Levels
    SAFE: 'सुरक्षित',
    WARNING: 'चेतावनी',
    DANGEROUS: 'खतरनाक',
    
    // History
    scanHistory: 'स्क्यान इतिहास',
    totalScans: 'कुल स्क्यानहरू',
    export: 'निर्यात',
    clear: 'खाली गर्नुहोस्',
    searchScans: 'स्क्यानहरू खोज्नुहोस्...',
    allThreats: 'सबै खतराहरू',
    newestFirst: 'नयाँ पहिले',
    oldestFirst: 'पुरानो पहिले',
    highestThreat: 'उच्चतम खतरा',
    noResultsFound: 'कुनै परिणाम फेला परेन',
    adjustCriteria: 'आफ्नो खोज वा फिल्टर मापदण्ड समायोजन गर्ने प्रयास गर्नुहोस्',
    noScansYet: 'अहिलेसम्म कुनै स्क्यान गरिएको छैन',
    score: 'स्कोर',
    findings: 'निष्कर्षहरू',
    clearHistoryConfirm: 'के तपाईं सबै स्क्यान इतिहास खाली गर्न निश्चित हुनुहुन्छ?',
    
    // Settings
    settingsTitle: 'सेटिङहरू',
    threatDetectionSensitivity: 'खतरा पत्ता लगाउने संवेदनशीलता',
    high: 'उच्च (सिफारिस गरिएको)',
    medium: 'मध्यम',
    low: 'कम',
    autoBlockDangerous: 'खतरनाक URLहरू स्वचालित रूपमा अवरुद्ध गर्नुहोस्',
    saveHistoryLocally: 'स्थानीय रूपमा स्क्यान इतिहास बचत गर्नुहोस्',
    showDetailedExplanations: 'विस्तृत खतरा व्याख्याहरू देखाउनुहोस्',
    language: 'भाषा',
    
    // Recommendations
    safeUrlRecommendation: 'यो URL सुरक्षित देखिन्छ, तर व्यक्तिगत जानकारी प्रविष्ट गर्नु अघि सधैं स्रोत प्रमाणित गर्नुहोस्।',
    safeContentRecommendation: 'यो सामग्री कुनै तत्काल खतराहरू पत्ता नलागेको सुरक्षित देखिन्छ।',
    warningUrlRecommendation: 'यो URL सँग सावधानी अपनाउनुहोस्। स्रोत प्रमाणित गर्नुहोस् र संवेदनशील जानकारी प्रविष्ट गर्नबाट बच्नुहोस्।',
    warningContentRecommendation: 'यो सामग्रीमा सम्भावित संदिग्ध तत्वहरू छन्। सावधानीका साथ अगाडि बढ्नुहोस्।',
    dangerousUrlRecommendation: 'यो URL भ्रमण नगर्नुहोस्। यसमा दुर्भावनापूर्ण उद्देश्यका धेरै संकेतकहरू छन् र तपाईंको सुरक्षामा खतरा हुन सक्छ।',
    dangerousContentRecommendation: 'यो सामग्री खतरनाक देखिन्छ र विश्वास गर्नु हुँदैन। यसमा भएका कुनै निर्देशनहरू पालना नगर्नुहोस्।',
    
    // Threat Reasons
    insecureHttp: 'HTTPS को सट्टा असुरक्षित HTTP जडान प्रयोग गर्छ',
    usesIpAddress: 'डोमेन नामको सट्टा IP ठेगाना प्रयोग गर्छ (दुर्भावनापूर्ण URLहरूमा सामान्य)',
    trustedDomain: 'डोमेन विश्वसनीय स्रोतबाट देखिन्छ',
    suspiciousDomain: 'डोमेन संदिग्ध गतिविधिसँग सम्बन्धित छ',
    unusuallyLong: 'URL असामान्य रूपमा लामो छ, जुन दुर्भावनापूर्ण उद्देश्य लुकाउन प्रयोग हुन सक्छ',
    manySubdomains: 'उप-डोमेनहरूको उच्च संख्याले दुर्भावनापूर्ण उद्देश्यलाई संकेत गर्न सक्छ',
    specialChars: 'संदिग्ध विशेष वर्णहरू वा एन्कोडिङ समावेश गर्दछ',
    suspiciousKeyword: 'संदिग्ध मुख्य शब्द समावेश गर्दछ',
    suspiciousTld: 'संदिग्ध शीर्ष-स्तर डोमेन प्रयोग गर्छ',
    urlShortener: 'URL छोटो पार्ने सेवा प्रयोग गर्छ, जसले वास्तविक गन्तव्य लुकाउन सक्छ',
    noThreatsDetected: 'कुनै तत्काल खतराहरू पत्ता लागेन, तर सधैं स्रोत प्रमाणित गर्नुहोस्',
    encodedContent: 'URL-एन्कोड गरिएका वर्णहरू समावेश गर्दछ जसले दुर्भावनापूर्ण सामग्री लुकाउन सक्छ',
    unusuallyLongContent: 'सामग्री असामान्य रूपमा लामो छ, एम्बेडेड डेटा समावेश हुन सक्छ',
    noSuspiciousPatterns: 'पाठ सामग्रीमा कुनै संदिग्ध ढाँचाहरू पत्ता लागेन',
  }
};

export function getTranslation(language: 'en' | 'ne', key: string): string {
  return translations[language][key as keyof typeof translations['en']] || key;
}