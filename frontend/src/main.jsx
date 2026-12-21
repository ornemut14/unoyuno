import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Evita que el navegador restaure un scroll anterior al abrir enlaces directos.
if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
