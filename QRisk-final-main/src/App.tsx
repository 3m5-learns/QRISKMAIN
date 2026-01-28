import { useState, useEffect } from 'react';
import { Shield, Scan, History, Settings, CheckCircle, AlertTriangle, XCircle, Camera, Upload } from 'lucide-react';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import LanguageSelector from './components/LanguageSelector';
import QRScanner from './components/QRScanner';
import ThreatAnalysis from './components/ThreatAnalysis';
import ScanHistory from './components/ScanHistory';
import { ScanResult, ThreatLevel, Language } from './types';
import { quickScan, deepScan } from './utils/threatAnalysis';
import { Browser } from '@capacitor/browser';

function AppContent() {
  const { language, setLanguage, t } = useLanguage();
  const [showLanguageSelector, setShowLanguageSelector] = useState(() => {
    return !localStorage.getItem('qrisk-language');
  });
  const [activeTab, setActiveTab] = useState<'scan' | 'history' | 'settings'>('scan');
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  const [scanMode, setScanMode] = useState<'camera' | 'upload'>('camera');
  const [isScanning, setIsScanning] = useState(false);

  const handleLanguageSelect = (selectedLanguage: Language) => {
    setLanguage(selectedLanguage);
    setShowLanguageSelector(false);
  };

  useEffect(() => {
    // Load scan history from localStorage
    const savedHistory = localStorage.getItem('qrisk-history');
    if (savedHistory) {
      const parsedHistory = JSON.parse(savedHistory);
      // Convert timestamp strings back to Date objects
      const historyWithDates = parsedHistory.map((result: any) => ({
        ...result,
        timestamp: new Date(result.timestamp)
      }));
      setScanResults(historyWithDates);
    }
  }, []);

  if (showLanguageSelector) {
    return <LanguageSelector onLanguageSelect={handleLanguageSelect} />;
  }

  const handleScanResult = async (content: string) => {
    if (isScanning) return;
    setIsScanning(true);

    const scanId = Date.now().toString();

    // 1. Quick Scan (Synchronous)
    const quickAnalysis = quickScan(content);
    const initialResult: ScanResult = {
      id: scanId,
      content,
      timestamp: new Date(),
      threatAnalysis: quickAnalysis,
    };

    setCurrentResult(initialResult);

    // 2. Deep Scan (Async)
    try {
      const deepAnalysis = await deepScan(content);

      const finalResult: ScanResult = {
        ...initialResult,
        threatAnalysis: deepAnalysis,
      };

      setCurrentResult(finalResult);
      setScanResults(prev => {
        // Dedup: remove if same content scanned recently or just prepend
        const updated = [finalResult, ...prev];
        localStorage.setItem('qrisk-history', JSON.stringify(updated));
        return updated;
      });

      // 3. Auto-Redirection Logic
      if (deepAnalysis.level === 'safe' && activeTab === 'scan') {
        const isURL = content.startsWith('http://') || content.startsWith('https://');
        if (isURL && !content.includes('localhost')) {
          // Small delay to let user see "Safe" checkmark
          setTimeout(async () => {
            try {
              await Browser.open({ url: content });
            } catch (e) {
              // Fallback for web if plugin fails (or if running in browser without native bridge)
              const newWindow = window.open(content, '_blank');
              if (!newWindow || newWindow.closed || typeof newWindow.closed == 'undefined') {
                // Popup blocked
              }
            }
          }, 1000);
        }
      }

    } catch (error) {
      console.error("Deep scan failed", error);
    } finally {
      setIsScanning(false);
    }
  };

  const getThreatIcon = (level: ThreatLevel) => {
    switch (level) {
      case 'safe':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'dangerous':
        return <XCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getThreatColor = (level: ThreatLevel) => {
    switch (level) {
      case 'safe':
        return 'text-green-500 bg-green-50 border-green-200';
      case 'warning':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'dangerous':
        return 'text-red-600 bg-red-50 border-red-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-lg border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">{t('appTitle').split(' - ')[0]}</h1>
                <p className="text-xs text-slate-400">{t('appSubtitle')}</p>
              </div>
            </div>

            <nav className="hidden md:flex space-x-1">
              {[
                { id: 'scan', label: t('scanner'), icon: Scan },
                { id: 'history', label: t('history'), icon: History },
                { id: 'settings', label: t('settings'), icon: Settings },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as any)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${activeTab === id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'scan' && (
          <div className="space-y-8">
            {/* Scan Mode Toggle */}
            <div className="flex justify-center">
              <div className="bg-slate-800 p-1 rounded-lg">
                <button
                  onClick={() => setScanMode('camera')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${scanMode === 'camera'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white'
                    }`}
                >
                  <Camera className="w-4 h-4" />
                  <span>{t('cameraScan')}</span>
                </button>
                <button
                  onClick={() => setScanMode('upload')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${scanMode === 'upload'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white'
                    }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>{t('uploadImage')}</span>
                </button>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              {/* QR Scanner */}
              <div className="space-y-6">
                <QRScanner
                  onScanResult={handleScanResult}
                  mode={scanMode}
                />

                {/* Quick Stats */}
                <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
                  <h3 className="text-lg font-semibold text-white mb-4">{t('todaysScans')}</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { label: t('total'), value: scanResults.length, color: 'text-blue-400' },
                      { label: t('safe'), value: scanResults.filter(r => r.threatAnalysis.level === 'safe').length, color: 'text-green-400' },
                      { label: t('threats'), value: scanResults.filter(r => r.threatAnalysis.level === 'dangerous').length, color: 'text-red-400' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="text-center">
                        <div className={`text-2xl font-bold ${color}`}>{value}</div>
                        <div className="text-sm text-slate-400">{label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Threat Analysis */}
              <div className="space-y-6">
                {currentResult ? (
                  <ThreatAnalysis result={currentResult} />
                ) : (
                  <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-12 border border-slate-700 text-center">
                    <Shield className="w-16 h-16 text-slate-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">{t('readyToScan')}</h3>
                    <p className="text-slate-400">
                      {t('readyToScanDesc')}
                    </p>
                  </div>
                )}

                {/* Recent Scans */}
                {scanResults.length > 0 && (
                  <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
                    <h3 className="text-lg font-semibold text-white mb-4">{t('recentScans')}</h3>
                    <div className="space-y-3">
                      {scanResults.slice(0, 3).map((result) => (
                        <button
                          key={result.id}
                          onClick={() => setCurrentResult(result)}
                          className="w-full flex items-center justify-between p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors"
                        >
                          <div className="flex items-center space-x-3">
                            {getThreatIcon(result.threatAnalysis.level)}
                            <div className="text-left">
                              <div className="text-sm font-medium text-white truncate max-w-48">
                                {result.content}
                              </div>
                              <div className="text-xs text-slate-400">
                                {result.timestamp.toLocaleTimeString()}
                              </div>
                            </div>
                          </div>
                          <div className={`px-2 py-1 rounded text-xs font-medium border ${getThreatColor(result.threatAnalysis.level)}`}>
                            {t(result.threatAnalysis.level.toUpperCase())}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <ScanHistory results={scanResults} onSelectResult={setCurrentResult} />
        )}

        {activeTab === 'settings' && (
          <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-8 border border-slate-700 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-white mb-6">{t('settingsTitle')}</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  {t('language')}
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white"
                >
                  <option value="en">English</option>
                  <option value="ne">नेपाली</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  {t('threatDetectionSensitivity')}
                </label>
                <select className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white">
                  <option>{t('high')}</option>
                  <option>{t('medium')}</option>
                  <option>{t('low')}</option>
                </select>
              </div>
              <div>
                <label className="flex items-center space-x-3">
                  <input type="checkbox" className="rounded bg-slate-700 border-slate-600" defaultChecked />
                  <span className="text-slate-300">{t('autoBlockDangerous')}</span>
                </label>
              </div>
              <div>
                <label className="flex items-center space-x-3">
                  <input type="checkbox" className="rounded bg-slate-700 border-slate-600" defaultChecked />
                  <span className="text-slate-300">{t('saveHistoryLocally')}</span>
                </label>
              </div>
              <div>
                <label className="flex items-center space-x-3">
                  <input type="checkbox" className="rounded bg-slate-700 border-slate-600" defaultChecked />
                  <span className="text-slate-300">{t('showDetailedExplanations')}</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-800/95 backdrop-blur-lg border-t border-slate-700">
        <div className="flex justify-around py-2">
          {[
            { id: 'scan', label: t('scanner'), icon: Scan },
            { id: 'history', label: t('history'), icon: History },
            { id: 'settings', label: t('settings'), icon: Settings },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex flex-col items-center space-y-1 px-4 py-2 ${activeTab === id ? 'text-blue-400' : 'text-slate-400'
                }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;