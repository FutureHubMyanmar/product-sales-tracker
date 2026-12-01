'use client';

import { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function MantineAppShell({ children }) {
  const [opened, setOpened] = useState(false);
  const pathname = usePathname();
  const [time, setTime] = useState(null);
  useEffect(() => {
    const update = () => setTime(new Date());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  if (pathname === '/login') return <main>{children}</main>;

  return (
    <div className="admin-shell">
      <header className="mobile-header">
        <a className="mobile-brand" href="/"> <span className="brand-mark"><img src="/logo.png" alt="" /></span> Product Hub</a>
        <button className="menu-button" type="button" aria-label={opened ? 'Close navigation' : 'Open navigation'} aria-expanded={opened} onClick={() => setOpened(!opened)}>
          {opened ? '✕' : '☰'}
        </button>
      </header>
      {opened && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setOpened(false)} />}
      <aside className={`admin-sidebar ${opened ? 'is-open' : ''}`}>
        <Sidebar onNavigate={() => setOpened(false)} />
      </aside>
      <main className="admin-main">
        <div className="account-bar">
          <div className="navbar-clock" aria-label="Current local time">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            <time dateTime={time ? time.toISOString() : undefined}>{time ? time.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--:--:--'}</time>
          </div>
          <Link href="/login" className="account-link" aria-label="Account: sign in">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></svg>
            <span>Guest</span>
          </Link>
        </div>
        {children}
      </main>
    </div>
  );
}
