import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './install'; // listens for the browser's install offer from the first moment
import './styles/app.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Offline support, only in the PWA build and only where it is allowed (https / localhost).
if (import.meta.env.MODE === 'pwa' && 'serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    // When a new version takes over an open page, reload once to show it.
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloaded) {
        reloaded = true;
        window.location.reload();
      }
    });
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => reg.update())
      .catch(() => { /* not available here: the app still works */ });
  });
}
