import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
// Fonts are bundled with the site instead of loaded from Google, so no visitor data goes to Google (GDPR).
import '@fontsource/dm-serif-display/400.css';
import '@fontsource/dm-serif-display/400-italic.css';
import '@fontsource/figtree/400.css';
import '@fontsource/figtree/500.css';
import '@fontsource/figtree/600.css';
import '@fontsource/figtree/700.css';
import { I18nProvider } from './i18n/I18nProvider.jsx';
import { SiteProvider } from './lib/SiteProvider.jsx';
import './styles/site.css';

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
