import React from 'react';
import { AlertTriangle, XCircle, CheckCircle, ExternalLink, Eye, EyeOff, Globe, Lock } from 'lucide-react';
import { ScanResult, ThreatLevel } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Browser } from '@capacitor/browser';

interface ThreatAnalysisProps {
  result: ScanResult;
}

const ThreatAnalysis: React.FC<ThreatAnalysisProps> = ({ result }) => {
  const { t } = useLanguage();
  const { threatAnalysis, content } = result;
  const [showDetails, setShowDetails] = React.useState(false);

  const getThreatConfig = (level: ThreatLevel) => {
    switch (level) {
      case 'safe':
        return {
          icon: CheckCircle,
          color: 'text-green-500',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          progressColor: 'bg-green-500',
          title: t('safeContent'),
        };
      case 'warning':
        return {
          icon: AlertTriangle,
          color: 'text-yellow-500',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          progressColor: 'bg-yellow-500',
          title: t('potentiallySuspicious'),
        };
      case 'dangerous':
        return {
          icon: XCircle,
          color: 'text-red-500',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          progressColor: 'bg-red-500',
          title: t('dangerousContent'),
        };
    }
  };

  const config = getThreatConfig(threatAnalysis.level);
  const Icon = config.icon;

  const isURL = content.startsWith('http://') || content.startsWith('https://');

  const handleOpenUrl = async () => {
    if (threatAnalysis.level === 'dangerous') return;

    if (threatAnalysis.level === 'warning') {
      const confirmed = window.confirm(t('warningConfirmation') || "This link looks suspicious. Are you sure you want to proceed?");
      if (!confirmed) return;
    }

    try {
      await Browser.open({ url: content });
    } catch {
      window.open(content, '_blank');
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700 space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-lg ${config.bgColor}`}>
          <Icon className={`w-6 h-6 ${config.color}`} />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-white">{config.title}</h3>
          <p className="text-slate-400">{t('analysisComplete')}</p>
        </div>
      </div>

      {/* Threat Score */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-slate-300 font-medium">{t('threatScore')}</span>
          <span className={`text-2xl font-bold ${config.color}`}>
            {threatAnalysis.score}/100
          </span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-1000 ${config.progressColor}`}
            style={{ width: `${threatAnalysis.score}%` }}
          />
        </div>
      </div>

      {/* Recommendation (Minimal View) */}
      <div className="bg-slate-700/50 rounded-lg p-4 border-l-4 border-blue-500">
        <h4 className="text-lg font-semibold text-white mb-2">{t('recommendation')}</h4>
        <p className="text-slate-300">{threatAnalysis.recommendation}</p>
      </div>

      {/* Actions */}
      {isURL && (
        <div className="flex space-x-3">
          <button
            onClick={handleOpenUrl}
            disabled={threatAnalysis.level === 'dangerous'}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${threatAnalysis.level === 'dangerous'
                ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
                : threatAnalysis.level === 'warning'
                  ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
          >
            <ExternalLink className="w-4 h-4" />
            <span>{threatAnalysis.level === 'dangerous' ? t('blocked') : t('visitSite')}</span>
          </button>

          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg font-medium transition-colors"
          >
            {showDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showDetails ? t('hideDetails') : t('viewDetails')}</span>
          </button>
        </div>
      )}

      {/* Expanded Details */}
      {showDetails && (
        <div className="space-y-6 pt-4 border-t border-slate-700">
          {/* Content Preview */}
          <div className="space-y-3">
            <h4 className="text-lg font-semibold text-white">{t('scannedContent')}</h4>
            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-600">
              <div className="flex items-start space-x-3">
                {isURL ? (
                  <Globe className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                ) : (
                  <Eye className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <code className="text-sm text-slate-300 break-all">{content}</code>
                  {isURL && (
                    <div className="mt-2 flex items-center space-x-2">
                      <Lock className="w-4 h-4 text-green-400" />
                      <span className="text-xs text-slate-400">
                        {content.startsWith('https://') ? t('secureConnection') : t('insecureConnection')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* URL Features */}
          {threatAnalysis.details.urlFeatures && (
            <div className="space-y-3">
              <h4 className="text-lg font-semibold text-white">{t('urlAnalysis')}</h4>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: t('domain'), value: threatAnalysis.details.urlFeatures.domain },
                  { label: t('length'), value: `${threatAnalysis.details.urlFeatures.length} ${t('chars')}` },
                  { label: t('https'), value: threatAnalysis.details.urlFeatures.isHTTPS ? t('yes') : t('no') },
                  { label: t('ipAddress'), value: threatAnalysis.details.urlFeatures.hasIP ? t('yes') : t('no') },
                  { label: t('subdomains'), value: threatAnalysis.details.urlFeatures.hasSubdomains.toString() },
                  { label: t('shortened'), value: threatAnalysis.details.urlFeatures.isShortened ? t('yes') : t('no') },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-slate-700/50 rounded-lg p-3">
                    <div className="text-xs text-slate-400 uppercase tracking-wider">{label}</div>
                    <div className="text-sm font-medium text-white mt-1">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Threat Reasons */}
          {threatAnalysis.reasons.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-lg font-semibold text-white">{t('analysisDetails')}</h4>
              <div className="space-y-2">
                {threatAnalysis.reasons.map((reason, index) => (
                  <div key={index} className="flex items-start space-x-3 bg-slate-700/30 rounded-lg p-3">
                    <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-300">{reason}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ThreatAnalysis;