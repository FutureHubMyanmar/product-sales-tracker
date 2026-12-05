'use client';

import { useEffect, useState } from 'react';
import {formatDate} from './dateDisplay';
import Sidebar from './Sidebar';
import ScannerStatus from './ScannerStatus';
import Link from 'next/link';
import fetchApi from './fetchApi';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';

const breadcrumbLabels = {'/products':'Product', '/sales':'Sale', '/customer':'Customer', '/suppliers':'Supplier', '/categories':'Product Category', '/product-models':'Product Model', '/user-management':'User List', '/user-management/roles':'Role & Permission', '/settings':'Setting', '/profile':'Profile'};

function Breadcrumbs({pathname}) {
  const items = [{label: 'Overview', href: '/'}];

  if (pathname === '/user-management' || pathname.startsWith('/user-management/')) {
    items.push({label: 'User Management'});
  }
  if (['/suppliers', '/categories', '/product-models'].includes(pathname)) items.push({label: 'Master Setting'});

  if (pathname.startsWith('/sales/')) {
    items.push({label: 'Sale', href: '/sales'});
    items.push({label: pathname === '/sales/new' ? 'New Sale' : pathname.endsWith('/details') ? 'Sale Details' : 'Invoice'});
  } else if (pathname.startsWith('/products/')) {
    items.push({label: 'Product', href: '/products'}, {label: 'Product Details'});
  } else if (pathname !== '/') {
    items.push({label: breadcrumbLabels[pathname] || 'Page'});
  }

  return <nav className="breadcrumbs" aria-label="Breadcrumb">
    <ol>{items.map(({label, href}, index) => {
      const current = index === items.length - 1;
      const content = <>{index === 0 && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7M5 9v11h14V9M10 20v-6h4v6"/></svg>}{label}</>;
      return <li key={label}>
        {index > 0 && <svg className="breadcrumb-separator" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 4 4 4-4 4" strokeLinecap="round" strokeLinejoin="round"/></svg>}
        {!current && href
          ? <Link href={href}>{content}</Link>
          : <span aria-current={current ? 'page' : undefined}>{content}</span>}
      </li>;
    })}</ol>
  </nav>;
}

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
      if (!active) return null;
      if (response.status === 401) {
        setUser(null);
        setAuthReady(false);
        router.replace('/login');
        return null;
      }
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

  if (pathname === '/login') return <main>{children}</main>;
  if (authReady && !user) return <main className="auth-message">Unable to connect to the server. Please check the backend and refresh.</main>;

  return (
    <div className="admin-shell">
      {!authReady && <div className="auth-loading-bar" role="progressbar" aria-label="Loading workspace" />}
      <header className="mobile-header">
        <a className="mobile-brand" href="/">
          <span className="brand-mark"><img src="/sidebar-logo.svg" alt="" /></span>
          <span>
            Product Hub
            <small className="brand-subtitle">Stock &amp; Sale Tracker</small>
          </span>
        </a>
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
          <Breadcrumbs pathname={pathname}/>
          {user && <ScannerStatus api={API}/>}
          <div className="navbar-clock" aria-label="Current Myanmar time">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            <time dateTime={time ? time.toISOString() : undefined}>{time ? `${formatDate(time)} | ${time.toLocaleTimeString('en-US', { timeZone: 'Asia/Yangon', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })} MMT` : '---, --- -- | --:--:-- -- MMT'}</time>
          </div>
          {user && <details className="account-menu">
            <summary className="account-link" aria-label={`Account menu for ${user.name}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></svg>
              <span>{user.name}</span>
            </summary>
            <div className="account-dropdown">
              <Link href="/profile" onClick={e=>e.currentTarget.closest('details')?.removeAttribute('open')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>Profile</Link>
              <button type="button" onClick={logout}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 17v3H4V4h6v3M14 8l4 4-4 4M8 12h10"/></svg>Sign out</button>
            </div>
          </details>}
        </div>
        {authReady && user && children}
      </main>
    </div>
  );
}
