import Link from 'next/link';

export default function Sidebar({ onNavigate }) {
  return (
    <>
      <Link href="/" className="sidebar-brand" onClick={onNavigate}>
        <span className="brand-mark">P</span>
        <span><strong>Product Hub</strong><small>INVENTORY MANAGER</small></span>
      </Link>
      <div className="sidebar-label">WORKSPACE</div>
      <nav aria-label="Main navigation">
        <Link href="/" className="sidebar-link active" aria-current="page" onClick={onNavigate}>
          <span className="nav-icon" aria-hidden="true">▦</span> Dashboard
        </Link>
      </nav>
      <div className="sidebar-footer">
        <span className="footer-avatar">A</span>
        <span><strong>Admin workspace</strong><small>Inventory overview</small></span>
      </div>
    </>
  );
}
