import type { ReactNode } from 'react';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <a className="skip" href="#main">
        Skip to form
      </a>
      <aside className="brand">
        <div>
          <div className="mark" aria-hidden="true">
            N
          </div>
          <p className="eyebrow">Notes App</p>
          <p className="brand-title">Your session starts here.</p>
          <p className="brand-copy">
            Create an account with your email, name, and a strong password. The application page stays behind a
            signed-in session.
          </p>
        </div>
        <ul className="brand-points">
          <li>Passwords are hashed before they are stored.</li>
          <li>Sessions expire and end when you log out.</li>
          <li>The profile route requires a valid token.</li>
        </ul>
      </aside>
      <main className="panel" id="main">
        <div className="form-wrap">{children}</div>
      </main>
    </div>
  );
}
