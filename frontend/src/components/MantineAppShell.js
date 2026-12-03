'use client';

import { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import Link from 'next/link';
import fetchApi from './fetchApi';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';

export default function MantineAppShell({ children }) {
  const [opened, setOpened] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';
  useEffect(() => {
    if (pathname === '/login') { setUser(null); setAuthReady(false); return; }
    let active = true;
    fetchApi(`${API}/auth/me`).then(async response => {
      if (response.status === 401) { router.replace('/login'); return null; }
      if (!response.ok) throw new Error('Unable to verify session');
      return response.json();
    }).then(data => { if (active && data) { setUser(data); setAuthReady(true); } }).catch(() => { if (active) { setUser(null); setAuthReady(true); } });
    return () => { active = false; };
  }, [pathname, router, API]);
  async function logout() { await fetchApi(`${API}/auth/logout`, {method:'POST'}); setUser(null); setAuthReady(false); router.replace('/login'); }

  const [time, setTime] = useState(null);
  useEffect(() => {
    const update = () => setTime(new Date());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  const breadcrumbLabels = {'/products':'Product', '/sales':'Sale', '/customer':'Customer', '/suppliers':'Supplier', '/categories':'Product Category', '/product-models':'Product Model', '/user-management':'User List', '/user-management/roles':'Role & Permission', '/settings':'Setting', '/profile':'Profile'};

  if (pathname === '/login') return <main>{children}</main>;
  if (!authReady) return <main className="auth-message">Checking session...</main>;
  if (!user) return <main className="auth-message">Unable to connect to the server. Please check the backend and refresh.</main>;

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
          <nav className="breadcrumbs" aria-label="Breadcrumb"><ol><li>{pathname === '/' ? <span aria-current="page">Overview</span> : <Link href="/">Overview</Link>}</li>{pathname.startsWith('/user-management/') && <li><Link href="/user-management">User Management</Link></li>}{pathname.startsWith('/sales/') && <li><Link href="/sales">Sale</Link></li>}{pathname.startsWith('/products/') && <li><Link href="/products">Product</Link></li>}{['/suppliers','/categories','/product-models'].includes(pathname) && <li><Link href="/settings">Master Setting</Link></li>}{pathname !== '/' && <li aria-current="page">{pathname.startsWith('/sales/') ? (pathname === '/sales/new' ? 'New Sale' : pathname.endsWith('/details') ? 'Sale Details' : 'Invoice') : pathname.startsWith('/products/') ? 'Product Details' : breadcrumbLabels[pathname] || 'Page'}</li>}</ol></nav>
          <div className="navbar-clock" aria-label="Current Myanmar time">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            <time dateTime={time ? time.toISOString() : undefined}>{time ? `${time.toLocaleDateString('en-US', { timeZone: 'Asia/Yangon', weekday: 'short', month: 'short', day: 'numeric' })} | ${time.toLocaleTimeString('en-US', { timeZone: 'Asia/Yangon', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })} MMT` : '---, --- -- | --:--:-- -- MMT'}</time>
          </div>
          <details className="account-menu">
            <summary className="account-link" aria-label={`Account menu for ${user.name}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></svg>
              <span>{user.name}</span>
            </summary>
            <div className="account-dropdown">
              <Link href="/profile" onClick={e=>e.currentTarget.closest('details')?.removeAttribute('open')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>Profile</Link>
              <button type="button" onClick={logout}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 17v3H4V4h6v3M14 8l4 4-4 4M8 12h10"/></svg>Sign out</button>
            </div>
          </details>
        </div>
        {children}
      </main>
    </div>
  );
}
