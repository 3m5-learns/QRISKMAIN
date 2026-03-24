export interface ThreatAnalysis {
  level: ThreatLevel;
  score: number; // 0-100
  reasons: string[];
  recommendation: string;
  details: {
    urlFeatures?: URLFeatures;
    qrFeatures?: QRFeatures;
    suspiciousPatterns?: string[];
    reputation?: string;
    mlScore?: number;
    mlConfidence?: number;
    behavioralScore?: number;
    multiSignal?: MultiSignalDetails;
  };
}

export interface MultiSignalDetails {
  ml_probability: number;
  original_url: string;
  normalized_url: string;
  final_url: string;
  redirect_chain: string[];
  redirect_depth: number;
  domain_age_days: number;
  entropy_score: number;
  tld_flag: boolean;
  intermediate_challenge_detected: boolean;
  phishing_keyword_score: number;
  protocol_score: number;
  typosquatting_detected: boolean;
  legitimate_domain?: string;
  attack_type?: string;
  typosquatting_score: number;
  typosquatting_prob: number;
  dataset_match: boolean;
  final_risk_score: number;
  classification: ThreatLevel;
}

export interface URLFeatures {
  domain: string;
  length: number;
  hasIP: boolean;
  hasSubdomains: number;
  hasSpecialChars: boolean;
  specialCharCounts: {
    at: number;
    percent: number;
    question: number;
    equal: number;
    dot: number;
  };
  pathSegments: number;
  isHTTPS: boolean;
  suspiciousWords: string[];
  tld: string;
  isShortened: boolean;
}

export interface QRFeatures {
  version: number;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  mask: number;
  size: number;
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