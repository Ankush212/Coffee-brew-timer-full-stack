import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store, applyTheme } from './app/store.js';
import App from './App.jsx';
import './index.css';

/* Google Fonts */
const fontHref =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Instrument+Sans:wght@400;500;600&display=swap';
[
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: '' },
  { rel: 'stylesheet', href: fontHref },
].forEach((attrs) => {
  const link = document.createElement('link');
  Object.assign(link, attrs);
  document.head.appendChild(link);
});

/* Apply saved theme before first paint */
applyTheme(store.getState().brew.theme);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
