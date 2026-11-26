import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
// Fonts are bundled with the site instead of loaded from Google, so no visitor data goes to Google (GDPR).
import '@fontsource/playfair-display/400.css';
import '@fontsource/playfair-display/400-italic.css';
import '@fontsource/playfair-display/500.css';
import '@fontsource/playfair-display/500-italic.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import { I18nProvider } from './i18n/I18nProvider.jsx';
import { SiteProvider } from './lib/SiteProvider.jsx';
import './styles/site.css';
// "Clubhaus Olympia" redesign on top of the shared base styles.
import './styles/olympia.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <SiteProvider>
          <App />
        </SiteProvider>
      </I18nProvider>
    </BrowserRouter>
  </React.StrictMode>
);
