export interface ThreatAnalysis {
  level: ThreatLevel;
  score: number; // 0-100
  reasons: string[];
  recommendation: string;
  details: {
    urlFeatures?: URLFeatures;
    suspiciousPatterns?: string[];
    reputation?: string;
    mlScore?: number;
    mlConfidence?: number;
  };
}

export interface URLFeatures {
  domain: string;
  length: number;
  hasIP: boolean;
  hasSubdomains: number;
  hasSpecialChars: boolean;
  isHTTPS: boolean;
  suspiciousWords: string[];
  tld: string;
  isShortened: boolean;
}

export type ThreatLevel = 'safe' | 'warning' | 'dangerous';

export interface ScanResult {
  id: string;
  content: string;
  timestamp: Date;
  threatAnalysis: ThreatAnalysis;
}

export interface DatabaseEntry {
  url: string;
  label: 'safe' | 'malicious';
  category?: string;
  source?: string;
}

export type Language = 'en' | 'ne';

export interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}