import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

/** Starts the mock API in the browser. Requests with no mock handler go to the network untouched. */
export async function startMockApi({ serviceWorkerUrl = '/mockServiceWorker.js' }: { serviceWorkerUrl?: string } = {}) {
  const worker = setupWorker(...handlers);
  await worker.start({
    // The worker file lives next to index.html, so it follows the site's base path (GitHub Pages serves a sub-folder).
    serviceWorker: { url: serviceWorkerUrl },
    onUnhandledFrame: 'bypass',
    quiet: true,
  });
  return worker;
}
