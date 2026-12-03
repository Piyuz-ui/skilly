// Removes the opening animation (#splash in index.html) once Skilly is on screen.
// - App or installed site: waits for the whole animation (about 1.7 s from
//   launch), so opening the app always feels the same.
// - Website: goes as soon as the page is ready, so visitors never wait for it.
// If loading takes longer than the animation, the wordmark breathes gently
// until the page is ready.
const FULL_MS = 1750;

export function hideSplash() {
  const el = document.getElementById('splash');
  if (!el || el.dataset.hiding) return;
  el.dataset.hiding = '1';
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const app = document.documentElement.classList.contains('is-app');
  const elapsed = Date.now() - (window.__splashAt || 0);
  const wait = app && !reduced ? Math.max(0, FULL_MS - elapsed) : 0;
  setTimeout(() => {
    el.classList.add('out');
    el.setAttribute('aria-hidden', 'true');
    setTimeout(() => el.remove(), 450);
  }, wait);
}

// Starts the "still loading" breathing once the intro has finished.
export function waitSplash() {
  setTimeout(() => document.querySelector('#splash .sp-word')?.classList.add('wait'), FULL_MS);
}
