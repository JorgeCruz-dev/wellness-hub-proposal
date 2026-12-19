import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/ubuntu/400.css';
import '@fontsource/ubuntu/500.css';
import '@fontsource/ubuntu/700.css';
import './styles.css';
import { setupI18n } from './i18n';
import { App } from './App';

async function boot() {
  // Mock API is on unless VITE_USE_MOCKS=false (then requests go to VITE_API_BASE_URL).
  if (import.meta.env.VITE_USE_MOCKS !== 'false') {
    const { startMockApi } = await import('@wellness/mocks/browser');
    await startMockApi({ serviceWorkerUrl: `${import.meta.env.BASE_URL}mockServiceWorker.js` });
  }
  await setupI18n();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void boot();
