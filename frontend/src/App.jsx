import  React, { useCallback, useEffect, useState } from 'react';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import { authApi, setUnauthorizedHandler, tokenStore } from './services/api.js';

// App ab sirf "gatekeeper" hai: login hai to Dashboard, warna Login page
export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(tokenStore.get())); // token mila to pehle verify karenge

  const logout = useCallback(() => { tokenStore.clear(); setUser(null); }, []);

  // API se 401 aaye to automatically logout
  useEffect(() => { setUnauthorizedHandler(logout); }, [logout]);

  // Page refresh: saved token se user ko wapas lao
  useEffect(() => {
    if (!tokenStore.get()) return;
    authApi.me()
      .then((result) => setUser(result.data.user))
      .catch(() => tokenStore.clear())
      .finally(() => setChecking(false));
  }, []);

  function handleLogin({ token, user: loggedInUser }) { tokenStore.set(token); setUser(loggedInUser); }

  if (checking) return <div className="auth-screen"><div className="loading-state"><span className="spinner" /> Checking your session...</div></div>;
  return user ? <Dashboard user={user} onLogout={logout} /> : <Login onLogin={handleLogin} />;
}
