import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', shopName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    if (!form.email || !form.password || (isRegister && !form.name.trim())) return setError('Fill in all required fields.');
    setBusy(true);
    try {
      await (isRegister ? register(form) : login(form));
      navigate('/');
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <div className="auth">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>{isRegister ? 'Create your ledger' : 'Welcome back'}</h1>
        <p className="muted">{isRegister ? 'Start tracking customer credit in minutes.' : 'Log in to see who owes what.'}</p>
        {isRegister && <>
          <label>Your name <input value={form.name} onChange={set('name')} /></label>
          <label>Shop name (optional) <input value={form.shopName} onChange={set('shopName')} /></label>
        </>}
        <label>Email <input type="email" value={form.email} onChange={set('email')} /></label>
        <label>Password <input type="password" value={form.password} onChange={set('password')} placeholder={isRegister ? 'At least 6 characters' : ''} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary wide" disabled={busy}>{isRegister ? 'Create account' : 'Log in'}</button>
        <p className="muted center">
          {isRegister ? <>Already have an account? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Create an account</Link></>}
        </p>
      </form>
    </div>
  );
}