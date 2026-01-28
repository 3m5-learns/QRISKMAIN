import React from 'react';
import { Globe, ArrowRight } from 'lucide-react';
import { Language } from '../types';

interface LanguageSelectorProps {
  onLanguageSelect: (language: Language) => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ onLanguageSelect }) => {
  const languages = [
    { code: 'en' as Language, name: 'English', nativeName: 'English' },
    { code: 'ne' as Language, name: 'Nepali', nativeName: 'नेपाली' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl p-8 border border-slate-700 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="p-4 bg-blue-600 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
            <Globe className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">QRisk</h1>
          <p className="text-slate-400">Select Language / भाषा छान्नुहोस्</p>
        </div>

        <div className="space-y-3">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => onLanguageSelect(lang.code)}
              className="w-full flex items-center justify-between p-4 bg-slate-700/50 hover:bg-slate-700 rounded-lg border border-slate-600 hover:border-slate-500 transition-all group"
            >
              <div className="text-left">
                <div className="text-white font-medium">{lang.nativeName}</div>
                <div className="text-slate-400 text-sm">{lang.name}</div>
              </div>
              <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
            </button>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-slate-500">
            AI-Powered QR Code Threat Detection
          </p>
        </div>
      </div>
    </div>
  );
};

export default LanguageSelector;