import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import '../../styles/admin.css';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/admin" replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password, remember);
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <div className="dark">
        <div className="brand">
          <span className="brand-name">VfR Olympia</span>
          <span className="brand-tag">Website admin</span>
        </div>
        <div>
          <h1>Your website, updated in minutes.</h1>
          <ul>
            <li>Change texts, prices and opening hours</li>
            <li>Upload photos and approve guest photos</li>
            <li>Update the lunch menu and PDF menu</li>
            <li>Manage reservations and orders</li>
          </ul>
        </div>
        <small style={{ opacity: 0.6 }}>Private area · not visible to guests</small>
      </div>
      <div className="login-form">
        <form onSubmit={submit}>
          <h2>Sign in</h2>
          <p className="muted">For owners and the website administrator.</p>
          <label className="field">
            <span>Email</span>
            <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field">
            <span>Password</span>
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <label className="check" style={{ color: 'var(--ink)' }}>
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Stay signed in on this device
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-green btn-block" disabled={busy}>
            Sign in
          </button>
          <p className="muted" style={{ fontSize: '0.8rem', marginTop: 16 }}>
            Forgot your password? Ask the website administrator to reset it.
          </p>
        </form>
      </div>
    </div>
  );
}
