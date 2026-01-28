import { ThreatAnalysis, URLFeatures, ThreatLevel } from '../types';
import { getTranslation } from './translations';

// Malicious URL patterns and indicators
const SUSPICIOUS_PATTERNS = {
  domains: [
    'bit.ly', 'tinyurl.com', 'goo.gl', 'ow.ly', 't.co', // URL shorteners
    'phishing-site.com', 'malware-host.net', 'scam-domain.org', // Example malicious
  ],
  keywords: [
    'phishing', 'malware', 'virus', 'scam', 'free-money', 'urgent-action',
    'verify-account', 'suspended-account', 'click-here', 'limited-time',
    'congratulations', 'winner', 'lottery', 'inheritance', 'tax-refund',
  ],
  suspiciousTLDs: ['.tk', '.ml', '.ga', '.cf', '.download', '.exe'],
  ipPattern: /^https?:\/\/(?:\d{1,3}\.){3}\d{1,3}/,
};

const SAFE_DOMAINS = [
  'google.com', 'youtube.com', 'facebook.com', 'twitter.com', 'instagram.com',
  'linkedin.com', 'github.com', 'stackoverflow.com', 'wikipedia.org',
  'amazon.com', 'apple.com', 'microsoft.com', 'netflix.com', 'spotify.com',
];

import { predictMaliciousProbability } from './modelInference';

// Basic heuristic analysis (Fast)
export function quickScan(content: string): ThreatAnalysis {
  const isURL = content.startsWith('http://') || content.startsWith('https://');

  if (!isURL) {
    return analyzeNonURL(content);
  }

  // Initial heuristic scan
  return analyzeURL(content, false);
}

// Deep analysis including ML (Async/Slower)
export async function deepScan(content: string): Promise<ThreatAnalysis> {
  // Simulate network delay for "Deep Analysis" effect
  await new Promise(resolve => setTimeout(resolve, 800));

  const isURL = content.startsWith('http://') || content.startsWith('https://');
  if (!isURL) return analyzeNonURL(content);

  // Full scan with ML
  return analyzeURL(content, true);
}

// Legacy support (redirects to deepScan mostly, or synchronous fallback)
export function analyzeThreat(content: string): ThreatAnalysis {
  return quickScan(content); // Default to quick scan for compatibility
}

function analyzeNonURL(content: string): ThreatAnalysis {
  const reasons: string[] = [];
  let score = 0;

  // Check for suspicious text patterns
  const lowerContent = content.toLowerCase();

  SUSPICIOUS_PATTERNS.keywords.forEach(keyword => {
    if (lowerContent.includes(keyword)) {
      reasons.push(`Contains suspicious keyword: "${keyword}"`);
      score += 15;
    }
  });

  // Check for encoded content that might hide malicious URLs
  if (content.includes('%') && content.match(/%[0-9a-f]{2}/i)) {
    reasons.push('Contains URL-encoded characters that may hide malicious content');
    score += 20;
  }

  // Check for very long content (possible data exfiltration)
  if (content.length > 500) {
    reasons.push('Content is unusually long, may contain embedded data');
    score += 10;
  }

  const level: ThreatLevel = score >= 50 ? 'dangerous' : score >= 25 ? 'warning' : 'safe';

  return {
    level,
    score: Math.min(score, 100),
    reasons: reasons.length > 0 ? reasons : ['No suspicious patterns detected in text content'],
    recommendation: getRecommendation(level, false),
    details: {
      suspiciousPatterns: reasons,
    },
  };
}

function analyzeURL(url: string, useML: boolean = true): ThreatAnalysis {
  const urlFeatures = extractURLFeatures(url);
  const reasons: string[] = [];

  // Risk Indicators
  let strongIndicators = 0;
  let weakIndicators = 0;
  let score = 0;

  // 1. URL Shorteners (Weak Indicator)
  if (urlFeatures.isShortened) {
    weakIndicators++;
    reasons.push('Uses a URL shortening service (often used to hide malicious links)');
    score += 15;
  }

  // 2. IP Address Usage (Strong Indicator)
  if (urlFeatures.hasIP) {
    strongIndicators++;
    reasons.push('Uses an IP address instead of a domain name (highly suspicious)');
    score += 30;
  }

  // 3. Suspicious Keywords (Strong Indicator)
  if (urlFeatures.suspiciousWords.length > 0) {
    strongIndicators++;
    reasons.push(`Contains suspicious keywords: "${urlFeatures.suspiciousWords.join(', ')}"`);
    score += 25;
  }

  // 4. Special Characters / Encoding (Weak Indicator)
  if (urlFeatures.hasSpecialChars) {
    weakIndicators++;
    reasons.push('Contains unusual special characters or encoding');
    score += 10;
  }

  // 5. URL Length (Weak Indicator)
  if (urlFeatures.length > 150) {
    weakIndicators++;
    reasons.push('URL is unusually long (risk of hidden payloads)');
    score += 10;
  }

  // 6. Subdomain Depth (Weak Indicator)
  if (urlFeatures.hasSubdomains > 3) {
    weakIndicators++;
    reasons.push('Excessive number of subdomains (common in generated phishing sites)');
    score += 15;
  }

  // 7. HTTPS Check (Weak Indicator)
  // Many phishing sites use HTTPS now, so lack of it is just a weak indicator of general insecurity
  if (!urlFeatures.isHTTPS) {
    weakIndicators++;
    reasons.push('Connection is Insecure (HTTP calls are vulnerable to interception)');
    score += 10;
  }

  // 8. TLD Check (Strong Indicator if combined with others, otherwise Weak)
  if (SUSPICIOUS_PATTERNS.suspiciousTLDs.some(tld => urlFeatures.domain.endsWith(tld))) {
    weakIndicators++;
    reasons.push(`Uses a suspicious top-level domain (.${urlFeatures.tld})`);
    score += 20;
  }

  // 9. Known Good Domains (Decisive Safety Factor)
  const isTrusted = SAFE_DOMAINS.some(domain => urlFeatures.domain.endsWith(domain));
  if (isTrusted) {
    score = 0; // Reset score
    strongIndicators = 0;
    weakIndicators = 0;
    reasons.length = 0; // Clear reasons
    reasons.push('Domain is verified as a known trusted source');
  }

  let mlScore = 0;
  let mlProb = 0;

  // 10. ML Model Analysis (Only for Deep Scan)
  if (useML && !isTrusted) {
    mlProb = predictMaliciousProbability(url);
    mlScore = Math.round(mlProb * 100);

    if (mlScore > 80) {
      // High confidence ML -> Strong Indicator
      strongIndicators++;
      reasons.push(`AI Analysis detected high-risk patterns (${mlScore}% confidence)`);
      score += 40;
    } else if (mlScore > 50) {
      // Moderate confidence ML -> Weak Indicator
      weakIndicators++;
      reasons.push(`AI Analysis detected suspicious patterns (${mlScore}% confidence)`);
      score += 20;
    }
  }

  // Classification Logic
  let level: ThreatLevel = 'safe';

  if (!isTrusted) {
    if (strongIndicators >= 2) {
      level = 'dangerous';
    } else if (strongIndicators === 1 && weakIndicators >= 1) {
      level = 'dangerous'; // 1 Strong + Weak = High Risk
    } else if (strongIndicators === 1) {
      level = 'warning'; // Single strong indicator -> Warning/Suspicious
    } else if (weakIndicators >= 1) {
      level = 'warning'; // Any weak indicators -> Default to Suspicious
    } else {
      // No indicators found
      level = 'safe';
    }
  }

  // Force score alignment for UI
  if (level === 'dangerous' && score < 70) score = 75;
  if (level === 'warning' && score < 40) score = 45;
  if (level === 'safe') score = Math.min(score, 20);

  // Default "Reason" if suspicious but no specific text
  if (reasons.length === 0 && level === 'safe') {
    reasons.push('No significant threat indicators found.');
  }

  return {
    level,
    score: Math.min(score, 100),
    reasons,
    recommendation: getRecommendation(level, true),
    details: {
      urlFeatures,
      suspiciousPatterns: reasons,
      reputation: isTrusted ? 'Good' : 'Unknown',
      mlScore,
      mlConfidence: mlProb
    },
  };
}

function extractURLFeatures(url: string): URLFeatures {
  try {
    const urlObj = new URL(url);
    const domain = urlObj.hostname;
    // const path = urlObj.pathname + urlObj.search + urlObj.hash; // Unused

    const suspiciousWords = SUSPICIOUS_PATTERNS.keywords.filter(keyword =>
      url.toLowerCase().includes(keyword)
    );

    const subdomainCount = domain.split('.').length - 2;
    const hasSpecialChars = /[^a-zA-Z0-9.\-_/:?&=]/.test(url);
    const tldMatch = domain.match(/\.([a-z]+)$/i);
    const tld = tldMatch ? tldMatch[1] : '';

    return {
      domain,
      length: url.length,
      hasIP: SUSPICIOUS_PATTERNS.ipPattern.test(url),
      hasSubdomains: Math.max(0, subdomainCount),
      hasSpecialChars,
      isHTTPS: url.startsWith('https://'),
      suspiciousWords,
      tld,
      isShortened: SUSPICIOUS_PATTERNS.domains.some(shortener => domain.includes(shortener)),
    };
  } catch (error) {
    // Fallback for malformed URLs
    return {
      domain: 'invalid-url',
      length: url.length,
      hasIP: false,
      hasSubdomains: 0,
      hasSpecialChars: true,
      isHTTPS: false,
      suspiciousWords: [],
      tld: '',
      isShortened: false,
    };
  }
}

function getRecommendation(level: ThreatLevel, isURL: boolean, language: 'en' | 'ne' = 'en'): string {
  switch (level) {
    case 'safe':
      return isURL
        ? getTranslation(language, 'safeUrlRecommendation')
        : getTranslation(language, 'safeContentRecommendation');
    case 'warning':
      return isURL
        ? getTranslation(language, 'warningUrlRecommendation')
        : getTranslation(language, 'warningContentRecommendation');
    case 'dangerous':
      return isURL
        ? getTranslation(language, 'dangerousUrlRecommendation')
        : getTranslation(language, 'dangerousContentRecommendation');
  }
}