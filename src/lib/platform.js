// Where Skilly is running: the website, or the Skilly app (Tauri), which
// loads the same pages from inside the app instead of from the web.
export const SITE_URL = 'https://skilly-bq5c.netlify.app';

export const IN_APP = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

// A developer's own computer (vite dev/preview). Never true inside the app,
// even though the app's pages also use a "localhost" address.
export const isLocalDev = () => !IN_APP && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

// The public address of the site, for links in share cards and calendar invites.
export const siteUrl = () => (IN_APP ? SITE_URL : `${location.origin}${location.pathname}`.replace(/\/$/, ''));
export const siteHost = () => (IN_APP ? new URL(SITE_URL).host : location.host);

// Sends a Netlify form. On the website the form is posted to the site itself.
// In the app it goes to the website; the browser can't read the reply from
// there, so a sent request counts as delivered.
export async function postForm(fields) {
  const body = new URLSearchParams(fields).toString();
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
  if (IN_APP) {
    await fetch(`${SITE_URL}/`, { method: 'POST', mode: 'no-cors', headers, body });
    return;
  }
  const res = await fetch('/', { method: 'POST', headers, body, keepalive: true });
  if (!res.ok) throw new Error(String(res.status));
}

// In the app, links to other websites open in the normal browser.
export function openLinksInBrowser() {
  if (!IN_APP) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented) return;
    const href = a.getAttribute('href');
    if (!/^(https?:|mailto:|tel:)/i.test(href)) return;
    e.preventDefault();
    import('@tauri-apps/plugin-opener').then(({ openUrl }) => openUrl(href)).catch(() => {});
  }, true);
}

// Which phone or computer this is, so the phone layout can follow each
// system's own look (iOS tab bar vs Android's Material navigation bar).
export function detectPlatform() {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent;
  if (/Android/.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios'; // iPads report as Macs
  return 'other';
}

// Opened as an app: the Skilly app, or the website installed to the home screen.
export const isAppLike = () => IN_APP || (typeof window !== 'undefined'
  && /[?&]app\b/.test(window.location.search)) || (typeof window !== 'undefined'
  && (window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true));

// Marks <html> so CSS can tell the platform and app mode apart.
export function markPlatform() {
  const d = document.documentElement;
  d.dataset.platform = detectPlatform();
  if (isAppLike()) d.classList.add('is-app'); // index.html may already have set it
}
