import { useMemo } from 'react';
import { useStore } from '../lib/store.js';
import { reviewStats } from '../lib/revise.js';
import { dayKey } from '../lib/streak.js';
import { useAccount } from '../lib/account.js';
import { accountsEnabled } from '../lib/firebase.js';
import { Avatar } from './Avatar.jsx';

// Phone navigation: a bar of tabs along the bottom of the screen, like a
// native iOS or Android app. Shown only on narrow screens (see styles.css,
// "Phone app shell"); wider screens keep the header links.
const I = {
  home: <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />,
  paths: <><circle cx="6" cy="18" r="2.2" /><circle cx="18" cy="6" r="2.2" /><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8" /></>,
  review: <><path d="M20 12a8 8 0 0 1-14.3 4.9" /><path d="M4 12A8 8 0 0 1 18.3 7.1" /><path d="M18.6 3.5v3.8h-3.8" /><path d="M5.4 20.5v-3.8h3.8" /></>,
  code: <><path d="m8.5 8-4 4 4 4" /><path d="m15.5 8 4 4-4 4" /><path d="m13.2 5.5-2.4 13" /></>,
  plan: <><rect x="4" y="5" width="16" height="15" rx="2.5" /><path d="M4 10h16M9 3v4M15 3v4" /></>,
};
const Icon = ({ name }) => (
  <svg className="tab-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{I[name]}</svg>
);

export function TabBar({ route, hidden }) {
  const review = useStore((s) => s.review);
  const due = useMemo(() => reviewStats(review, dayKey()).due, [review]);
  const acct = useAccount();
  const signedIn = acct.status === 'signedIn';
  if (hidden) return null;

  const tabs = [
    { id: 'home', href: '#/', label: 'Home', icon: 'home', on: route === '' },
    { id: 'paths', href: '#/paths', label: 'Paths', icon: 'paths', on: route === 'paths' },
    { id: 'revise', href: '#/revise', label: 'Review', icon: 'review', on: route === 'revise', badge: due },
    { id: 'code', href: '#/code', label: 'Code', icon: 'code', on: route === 'code' },
    accountsEnabled
      ? { id: 'me', href: '#/account', label: signedIn ? 'Me' : 'Sign in', avatar: true, on: route === 'account' }
      : { id: 'plan', href: '#/plan', label: 'Roadmap', icon: 'plan', on: route === 'plan' },
  ];

  return (
    <nav className="tabbar" aria-label="App">
      {tabs.map((t) => (
        <a key={t.id} href={t.href} className={`tab${t.on ? ' on' : ''}`} aria-current={t.on ? 'page' : undefined}>
          <span className="tab-pill">
            {t.avatar ? <Avatar user={signedIn ? acct.user : null} size={26} /> : <Icon name={t.icon} />}
            {t.badge > 0 && <span className="tab-badge" aria-label={`${t.badge} due`}>{t.badge > 99 ? '99+' : t.badge}</span>}
          </span>
          <span className="tab-label">{t.label}</span>
        </a>
      ))}
    </nav>
  );
}
