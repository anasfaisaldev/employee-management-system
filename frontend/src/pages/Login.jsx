import  React, { useState } from 'react';
import { BriefcaseBusiness, LogIn } from 'lucide-react';
import { authApi } from '../services/api.js';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setServerError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = 'Enter a valid email.';
    if (!form.password) nextErrors.password = 'Enter your password.';
    if (Object.keys(nextErrors).length) return setErrors(nextErrors);

    setLoading(true);
    try {
      const result = await authApi.login({ email: form.email.trim(), password: form.password });
      onLogin(result.data); // { token, user } App.jsx ko do
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return <div className="auth-screen">
    <section className="auth-card">
      <div className="brand"><div className="brand-mark"><BriefcaseBusiness size={19} strokeWidth={2.3} /></div><span>people<span className="brand-accent">desk</span></span></div>
      <h1>Sign in</h1>
      <p className="auth-subtitle">Use your work account to manage the employee directory.</p>
      {serverError && <div className="error-banner" role="alert"><span>{serverError}</span></div>}
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label className="field"><span>Email address</span><input name="email" type="email" autoComplete="username" value={form.email} onChange={updateField} placeholder="name@company.com" />{errors.email && <small>{errors.email}</small>}</label>
        <label className="field"><span>Password</span><input name="password" type="password" autoComplete="current-password" value={form.password} onChange={updateField} placeholder="Your password" />{errors.password && <small>{errors.password}</small>}</label>
        <button type="submit" className="button button-primary" disabled={loading}><LogIn size={16} /> {loading ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </section>
  </div>;
}
