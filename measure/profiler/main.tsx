// The real React DevTools interface, embedded in a page, with the profiled application in a frame below.
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { activate, initialize as initializeBackend } from 'react-devtools-inline/backend';
import { initialize as initializeFrontend } from 'react-devtools-inline/frontend';

declare global {
  interface Window {
    attachDevTools: (target: Window) => void;
  }
}

// profile.mjs puts a call of this function before all other scripts of the application,
// because the DevTools hook must exist before React loads.
window.attachDevTools = (target) => {
  initializeBackend(target);
  const DevTools = initializeFrontend(target);
  createRoot(document.getElementById('devtools')!).render(createElement(DevTools, { browserTheme: 'light', showTabBar: true }));
  activate(target);
};

document.querySelector('iframe')!.src = '/';
