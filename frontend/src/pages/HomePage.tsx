import { useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { NotesBoard } from '../notes/NotesBoard';

export function HomePage() {
  const { user, token, logout } = useAuth();

  useEffect(() => {
    document.title = 'Welcome · Notes App';
  }, []);

  if (!user || !token) return null;

  return (
    <div className="home">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <p className="wordmark">Notes App</p>
        <div className="session">
          <span>{user.name}</span>
          <button type="button" className="button button-ghost" onClick={logout}>
            Log out
          </button>
        </div>
      </header>
      <main className="stage" id="main">
        <p className="eyebrow">Signed in as {user.name}</p>
        <h1>Welcome to the application.</h1>
        <NotesBoard token={token} />
      </main>
    </div>
  );
}
