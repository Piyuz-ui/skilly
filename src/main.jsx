import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import { initFx } from './lib/fx.js';
import { initPwa } from './lib/pwa.js';
import { IN_APP, openLinksInBrowser, markPlatform } from './lib/platform.js';
import { hideSplash, waitSplash } from './lib/splash.js';
import { trackEvent } from './lib/analytics.js';

markPlatform();
waitSplash();
initFx();
initPwa();
openLinksInBrowser();
if (IN_APP) trackEvent('app-open');

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
// Two frames: React has painted the first screen behind the splash. The timer
// covers windows that pause animation frames (opened in the background).
requestAnimationFrame(() => requestAnimationFrame(hideSplash));
setTimeout(hideSplash, 600);
