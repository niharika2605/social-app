import { useState } from 'react';
import { login, signup } from '../api.js';

export default function AuthForm({ onAuth, onCancel }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = mode === 'login' ? await login(form) : await signup(form);
      onAuth(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card auth" onSubmit={submit}>
      <h2>{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
      {mode === 'signup' && (
        <input name="username" placeholder="Username" value={form.username} onChange={change} required minLength={3} maxLength={20} />
      )}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input name="password" type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={change} required minLength={6} />
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Sign up'}</button>
      <p className="switch">
        {mode === 'login' ? 'New here? ' : 'Already have an account? '}
        <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setMode(mode === 'login' ? 'signup' : 'login'); }}>
          {mode === 'login' ? 'Sign up' : 'Login'}
        </a>
      </p>
      <a href="#" className="cancel" onClick={(e) => { e.preventDefault(); onCancel(); }}>Back to feed</a>
    </form>
  );
}
