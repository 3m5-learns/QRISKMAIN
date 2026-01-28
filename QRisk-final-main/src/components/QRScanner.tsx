import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, Upload, Scan, AlertCircle, Loader } from 'lucide-react';
import QrScanner from 'qr-scanner';
import { useLanguage } from '../contexts/LanguageContext';

interface QRScannerProps {
  onScanResult: (content: string) => void;
  mode: 'camera' | 'upload';
}

const QRScanner: React.FC<QRScannerProps> = ({ onScanResult, mode }) => {
  const { t } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [scanner, setScanner] = useState<QrScanner | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string>('');
  const [hasCamera, setHasCamera] = useState(true);

  const handleScan = useCallback((result: string) => {
    onScanResult(result);
    setIsScanning(false);
  }, [onScanResult]);

  useEffect(() => {
    if (mode === 'camera' && videoRef.current) {
      const qrScanner = new QrScanner(
        videoRef.current,
        (result) => handleScan(result.data),
        {
          highlightScanRegion: true,
          highlightCodeOutline: true,
          preferredCamera: 'environment',
        }
      );

      setScanner(qrScanner);

      return () => {
        qrScanner.destroy();
      };
    }
  }, [mode, handleScan]);

  const startScanning = async () => {
    if (!scanner) return;

    try {
      setError('');
      setIsScanning(true);
      await scanner.start();
    } catch (err) {
      setError(t('cameraPermissionError'));
      setHasCamera(false);
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    if (scanner) {
      scanner.stop();
      setIsScanning(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const result = await QrScanner.scanImage(file);
      handleScan(result);
    } catch (err) {
      setError(t('noQRFound'));
    }
  };

  if (mode === 'upload') {
    return (
      <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-8 border border-slate-700">
        <div className="text-center">
          <Upload className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">{t('uploadQRImage')}</h3>
          <p className="text-slate-400 mb-6">
            {t('uploadDesc')}
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            {t('selectImage')}
          </button>

          {error && (
            <div className="mt-4 flex items-center justify-center space-x-2 text-red-400">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-lg rounded-xl p-6 border border-slate-700">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Camera className="w-5 h-5 text-blue-400" />
          <h3 className="text-xl font-semibold text-white">{t('liveQRScanner')}</h3>
        </div>
        <p className="text-slate-400">
          {t('scannerDesc')}
        </p>
      </div>

      <div className="relative">
        <video
          ref={videoRef}
          className="w-full h-64 bg-slate-900 rounded-lg object-cover"
          playsInline
        />

        {!isScanning && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 rounded-lg">
            <div className="text-center">
              <Scan className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <p className="text-slate-300 mb-4">{t('cameraReady')}</p>
              <button
                onClick={startScanning}
                disabled={!hasCamera}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                {hasCamera ? t('startScanning') : t('cameraUnavailable')}
              </button>
            </div>
          </div>
        )}

        {isScanning && (
          <div className="absolute top-4 right-4">
            <div className="flex items-center space-x-2 bg-green-600 text-white px-3 py-1 rounded-full text-sm">
              <Loader className="w-4 h-4 animate-spin" />
              <span>{t('scanning')}</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-center mt-4 space-x-3">
        {isScanning ? (
          <button
            onClick={stopScanning}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            {t('stopScanning')}
          </button>
        ) : (
          hasCamera && (
            <button
              onClick={startScanning}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              {t('startScanning')}
            </button>
          )
        )}
      </div>

      {error && (
        <div className="mt-4 flex items-center justify-center space-x-2 text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm">{error}</span>
        </div>
      )}
    </div>
  );
};

export default QRScanner;