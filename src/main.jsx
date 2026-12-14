import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { preloadMemoryImages } from './utils/textures';

if (typeof window !== 'undefined') {
  const bootMemories = window.__INITIAL_PROJECT_STATE__?.memories;
  if (Array.isArray(bootMemories) && bootMemories.length > 0) {
    preloadMemoryImages(bootMemories);
  }
  if ('serviceWorker' in navigator) {
    window.addEventListener(
      'load',
      () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      },
      { once: true }
    );
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
