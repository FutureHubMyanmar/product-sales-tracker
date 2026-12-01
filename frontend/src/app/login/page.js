import Link from 'next/link';
import ButtonIcon from '../../components/ButtonIcon';

export default function LoginPage() {
  return (
    <div className="login-page">
      <div className="login-card">
        <Link href="/" className="login-brand"><span className="brand-mark"><img src="/logo.png" alt="" /></span> Product Hub</Link>
        <h1>Welcome back</h1>
        <p className="login-intro">Sign in to manage your inventory and sales.</p>
        <form className="login-form">
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="username" placeholder="you@example.com" />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" />
          <button type="button" disabled><ButtonIcon name="login"/>Sign in</button>
          <p className="login-notice">Sign-in is not available yet. Authentication needs to be configured.</p>
        </form>
        <Link href="/" className="login-back">? Back to dashboard</Link>
      </div>
    </div>
  );
}
