'use client';

import { useState } from 'react';
import Sidebar from './Sidebar';

export default function MantineAppShell({ children }) {
  const [opened, setOpened] = useState(false);

  return (
    <div className="admin-shell">
      <header className="mobile-header">
        <a className="mobile-brand" href="/"> <span className="brand-mark">P</span> Product Hub</a>
        <button className="menu-button" type="button" aria-label={opened ? 'Close navigation' : 'Open navigation'} aria-expanded={opened} onClick={() => setOpened(!opened)}>
          {opened ? '✕' : '☰'}
        </button>
      </header>
      {opened && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setOpened(false)} />}
      <aside className={`admin-sidebar ${opened ? 'is-open' : ''}`}>
        <Sidebar onNavigate={() => setOpened(false)} />
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
