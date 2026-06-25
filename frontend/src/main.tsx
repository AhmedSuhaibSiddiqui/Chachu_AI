import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import './styles/globals.css';
import App from './App';
import * as Sentry from "@sentry/react";

// Intercept Vite full reload requests to preserve chat history and app state in dev mode
if (import.meta.hot) {
  import.meta.hot.on('vite:beforeFullReload', () => {
    console.warn('[Vite HMR] Full reload prevented to preserve chat state. Press F5 to reload manually if needed.');
    throw 'skipping full reload';
  });
}

if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration(),
    ],
    tracesSampleRate: 1.0, 
    replaysSessionSampleRate: 0.1, 
    replaysOnErrorSampleRate: 1.0,
  });
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Toaster 
      theme="dark" 
      position="top-center"
      toastOptions={{
        style: {
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          color: 'var(--text-primary)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
        },
      }}
    />
    <App />
  </StrictMode>,
);
