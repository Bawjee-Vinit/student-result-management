import { StrictMode, Suspense, lazy, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api';
import './style.css';

const Students = lazy(() => import('./Students'));

function App() {
  const [logged, setLogged] = useState(!!localStorage.getItem('token'));
  const [error, setError] = useState('');

  async function login(e) {
    e.preventDefault();
    try {
      const { token } = await api('/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
      localStorage.setItem('token', token);
      setLogged(true);
    } catch (err) { setError(err.message); }
  }

  if (!logged) return (
    <form className="login" onSubmit={login}>
      <h1>Result login</h1>
      <input name="username" placeholder="Username" required />
      <input name="password" type="password" placeholder="Password" required />
      <button>Log in</button>
      <p className="error">{error}</p>
    </form>
  );

  return (
    <main>
      <nav>
        <h1>Student Results</h1>
        <button onClick={() => { localStorage.removeItem('token'); setLogged(false); }}>Log out</button>
      </nav>
      <Suspense fallback={<p>Loading...</p>}><Students /></Suspense>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
