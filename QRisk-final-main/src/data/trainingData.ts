import { DatabaseEntry } from '../types';

// Sample training dataset for URL classification
// In a real implementation, this would be much larger and sourced from threat intelligence feeds
export const trainingData: DatabaseEntry[] = [
  // Safe URLs
  { url: 'https://www.google.com', label: 'safe', category: 'search', source: 'whitelist' },
  { url: 'https://github.com', label: 'safe', category: 'development', source: 'whitelist' },
  { url: 'https://stackoverflow.com', label: 'safe', category: 'development', source: 'whitelist' },
  { url: 'https://www.wikipedia.org', label: 'safe', category: 'education', source: 'whitelist' },
  { url: 'https://www.youtube.com', label: 'safe', category: 'media', source: 'whitelist' },
  { url: 'https://www.amazon.com', label: 'safe', category: 'ecommerce', source: 'whitelist' },
  { url: 'https://www.microsoft.com', label: 'safe', category: 'software', source: 'whitelist' },
  { url: 'https://www.apple.com', label: 'safe', category: 'technology', source: 'whitelist' },
  { url: 'https://www.linkedin.com', label: 'safe', category: 'social', source: 'whitelist' },
  { url: 'https://www.facebook.com', label: 'safe', category: 'social', source: 'whitelist' },
  
  // Malicious URLs (example patterns)
  { url: 'http://192.168.1.100/malware.exe', label: 'malicious', category: 'malware', source: 'threat_intel' },
  { url: 'https://bit.ly/free-money-now', label: 'malicious', category: 'phishing', source: 'threat_intel' },
  { url: 'http://phishing-site.com/verify-account', label: 'malicious', category: 'phishing', source: 'threat_intel' },
  { url: 'https://scam-domain.tk/urgent-action', label: 'malicious', category: 'scam', source: 'threat_intel' },
  { url: 'http://malware-host.net/virus.download', label: 'malicious', category: 'malware', source: 'threat_intel' },
  { url: 'https://fake-bank.com/login', label: 'malicious', category: 'phishing', source: 'threat_intel' },
  { url: 'http://suspicious-domain.ml/click-here', label: 'malicious', category: 'clickbait', source: 'threat_intel' },
  { url: 'https://lottery-winner.ga/congratulations', label: 'malicious', category: 'scam', source: 'threat_intel' },
  { url: 'http://tax-refund-now.cf/verify', label: 'malicious', category: 'phishing', source: 'threat_intel' },
  { url: 'https://inheritance-money.download/claim', label: 'malicious', category: 'scam', source: 'threat_intel' },
  
  // Suspicious but not necessarily malicious
  { url: 'http://very-long-domain-name-that-might-be-suspicious.com/with/very/long/path/structure', label: 'malicious', category: 'suspicious', source: 'heuristic' },
  { url: 'https://tinyurl.com/unknown-link', label: 'malicious', category: 'shortened', source: 'heuristic' },
  { url: 'http://subdomain.another.subdomain.suspicious.com', label: 'malicious', category: 'suspicious', source: 'heuristic' },
];

// Model accuracy metrics (simulated)
export const modelMetrics = {
  accuracy: 0.94,
  precision: 0.96,
  recall: 0.91,
  f1Score: 0.93,
  falsePositiveRate: 0.04,
  falseNegativeRate: 0.09,
  totalSamples: trainingData.length,
  safeSamples: trainingData.filter(d => d.label === 'safe').length,
  maliciousSamples: trainingData.filter(d => d.label === 'malicious').length,
};

// Export training data as CSV for download
export function exportTrainingDataCSV(): string {
  const headers = ['URL', 'Label', 'Category', 'Source'];
  const rows = trainingData.map(entry => [
    entry.url,
    entry.label,
    entry.category || '',
    entry.source || '',
  ]);
  
  return [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
}