import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const icons = {
  dashboard: <><path d="M12 21a9 9 0 0 1 0-18c4.97 0 9 3.582 9 8 0 1.06-.474 2.078-1.318 2.828-.844.75-1.989 1.172-3.182 1.172H14a2 2 0 0 0-1 3.75 1.3 1.3 0 0 1-1 2.25" /><path d="M7.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11.5 7.5a1 1 0 1 0 2 0a1 1 0 1 0-2 0M15.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0-2 0" /></>,
  customer: <><circle cx="12" cy="8" r="4" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>,
  product: <><path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z" /><path d="m3 8 9 5 9-5M12 13v8" /></>,
  sale: <><path d="M3 4h2l2.2 10h9.9l2-7H6" /><circle cx="9" cy="19" r="1" /><circle cx="17" cy="19" r="1" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1" /></>,
  roles: <><path d="M12 3 5 6v5c0 4.5 2.8 7.8 7 10 4.2-2.2 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></>,
  settings: <><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.08a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.08A1.65 1.65 0 0 0 4.59 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.08A1.65 1.65 0 0 0 15 4.59a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.32 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.08A1.65 1.65 0 0 0 19.4 15z" /><circle cx="12" cy="12" r="3" /></>,
};

function NavIcon({ name }) {
  return <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

export default function Sidebar({ onNavigate }) {
  const pathname = usePathname();
  const [usersOpen, setUsersOpen] = useState(() => pathname.startsWith('/user-management'));
  const inSettings = ['/settings', '/suppliers', '/categories', '/product-models'].some(path => pathname === path || pathname.startsWith(path + '/'));
  const [settingsOpen, setSettingsOpen] = useState(inSettings);
  useEffect(() => { if (inSettings) setSettingsOpen(true); }, [inSettings]);
  useEffect(() => { if (pathname.startsWith('/user-management')) setUsersOpen(true); }, [pathname]);
  return (
    <>
      <Link href="/" className="sidebar-brand" onClick={onNavigate}>
        <span className="brand-mark"><img src="/sidebar-logo.svg" alt="" /></span>
        <span>
          <strong>Product Hub</strong>
          <small className="brand-subtitle">Stock &amp; Sale Tracker</small>
        </span>
      </Link>
      <div className="sidebar-label">WORKSPACE</div>
      <nav aria-label="Main navigation">
        <Link href="/" className={`sidebar-link ${pathname === '/' ? 'active' : ''}`} aria-current={pathname === '/' ? 'page' : undefined} onClick={onNavigate}>
          <NavIcon name="dashboard" /> Overview
        </Link>
        <button type="button" className={`sidebar-link sidebar-accordion ${inSettings ? 'section-active' : ''}`} aria-expanded={settingsOpen} aria-controls="settings-submenu" onClick={() => setSettingsOpen(value => !value)}>
          <NavIcon name="settings" /><span>Master Setting</span><svg className={`sidebar-chevron ${settingsOpen ? 'is-open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
        <div id="settings-submenu" className="sidebar-submenu" hidden={!settingsOpen}>
          <Link href="/suppliers" className={`sidebar-link ${pathname === '/suppliers' ? 'active' : ''}`} aria-current={pathname === '/suppliers' ? 'page' : undefined} onClick={onNavigate}><NavIcon name="customer" />Supplier</Link>
          <Link href="/categories" className={`sidebar-link ${pathname === '/categories' ? 'active' : ''}`} aria-current={pathname === '/categories' ? 'page' : undefined} onClick={onNavigate}><NavIcon name="product" />Product Category</Link>
          <Link href="/product-models" className={`sidebar-link ${pathname === '/product-models' ? 'active' : ''}`} aria-current={pathname === '/product-models' ? 'page' : undefined} onClick={onNavigate}><NavIcon name="product" />Product Model</Link>
        </div>
        <Link href="/customer" className={`sidebar-link ${pathname === '/customer' ? 'active' : ''}`} aria-current={pathname === '/customer' ? 'page' : undefined} onClick={onNavigate}><NavIcon name="customer" />Customer</Link>
        <Link href="/products" className={`sidebar-link ${(pathname === '/products' || pathname.startsWith('/products/')) ? 'active' : ''}`} aria-current={pathname === '/products' ? 'page' : undefined} onClick={onNavigate}><NavIcon name="product" />Product</Link>
        <Link href="/sales" className={`sidebar-link ${(pathname === '/sales' || pathname.startsWith('/sales/')) ? 'active' : ''}`} aria-current={pathname === '/sales' ? 'page' : undefined} onClick={onNavigate}><NavIcon name="sale" />Sale</Link>
        <button type="button" className={`sidebar-link sidebar-accordion ${pathname.startsWith('/user-management') ? 'section-active' : ''}`} aria-expanded={usersOpen} aria-controls="users-submenu" onClick={() => setUsersOpen(value => !value)}>
          <NavIcon name="users" /><span>User Management</span><svg className={`sidebar-chevron ${usersOpen ? 'is-open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </button>
        <div id="users-submenu" className="sidebar-submenu" hidden={!usersOpen}>
          <Link href="/user-management" className={`sidebar-link ${pathname === '/user-management' ? 'active' : ''}`} aria-current={pathname === '/user-management' ? 'page' : undefined} onClick={onNavigate}><NavIcon name="customer" />User List</Link>
          <Link href="/user-management/roles" className={`sidebar-link ${pathname === '/user-management/roles' ? 'active' : ''}`} aria-current={pathname === '/user-management/roles' ? 'page' : undefined} onClick={onNavigate}><NavIcon name="roles" />Role &amp; Permission</Link>
        </div>

      </nav>
      <footer className="sidebar-footer"><small>© Future Hub Myanmar Co., Ltd.</small></footer>
    </>
  );
}
