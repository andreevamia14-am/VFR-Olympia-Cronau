import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
// Fonts are bundled with the site instead of loaded from Google, so no visitor data goes to Google (GDPR).
import '@fontsource/fraunces/400.css';
import '@fontsource/fraunces/600.css';
import '@fontsource/fraunces/400-italic.css';
import '@fontsource/fraunces/600-italic.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import { I18nProvider } from './i18n/I18nProvider.jsx';
import { SiteProvider } from './lib/SiteProvider.jsx';
import './styles/site.css';
// VfR look on top of the shared base styles (fonts, colours, header, hero, footer).
import './styles/theme-vfr.css';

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
