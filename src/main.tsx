import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Automatically register and update service worker for PWA offline & Android install support
registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(<App />);
