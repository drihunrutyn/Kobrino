import '@fontsource/oranienbaum/cyrillic-400.css';
import '@fontsource/oranienbaum/latin-400.css';
import '@fontsource/cormorant-infant/cyrillic-400.css';
import '@fontsource/cormorant-infant/latin-400.css';
import '@fontsource/cormorant-infant/cyrillic-600.css';
import '@fontsource/cormorant-infant/latin-600.css';
import '@fontsource/cormorant-infant/cyrillic-400-italic.css';
import '@fontsource/cormorant-infant/latin-400-italic.css';
import '@fontsource/cormorant-infant/cyrillic-600-italic.css';
import '@fontsource/cormorant-infant/latin-600-italic.css';
import '@fontsource/literata/cyrillic-400.css';
import '@fontsource/literata/latin-400.css';
import '@fontsource/literata/cyrillic-500.css';
import '@fontsource/literata/latin-500.css';
import '@fontsource/golos-text/cyrillic-400.css';
import '@fontsource/golos-text/latin-400.css';
import '@fontsource/golos-text/cyrillic-500.css';
import '@fontsource/golos-text/latin-500.css';
import '@fontsource/golos-text/cyrillic-600.css';
import '@fontsource/golos-text/latin-600.css';
import '@fontsource/ruslan-display/cyrillic-400.css';
import '@fontsource/ruslan-display/latin-400.css';

import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import {initAnalytics} from './lib/analytics';

initAnalytics();

if (import.meta.env.PROD) {
  registerSW({
    onOfflineReady() {
      window.dispatchEvent(new CustomEvent('pwa-offline-ready'));
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
