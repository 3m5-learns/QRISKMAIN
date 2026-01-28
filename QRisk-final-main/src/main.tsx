import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Set document title based on saved language
const savedLanguage = localStorage.getItem('qrisk-language') as 'en' | 'ne' || 'en';
document.title = savedLanguage === 'ne' 
  ? 'QRisk - AI-संचालित QR कोड खतरा पत्ता लगाउने'
  : 'QRisk - AI-Powered QR Code Threat Detection';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
