import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { validateEmail, validateSignInPassword } from '../auth/validation';
import { AuthLayout } from '../components/AuthLayout';
import { Field } from '../components/Field';

type Errors = { email: string | null; password: string | null };

export function SignInPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({ email: null, password: null });
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Sign in · Notes App';
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = {
      email: validateEmail(email),
      password: validateSignInPassword(password),
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setServerError(null);
    setSubmitting(true);
    try {
      await signIn({ email: email.trim(), password });
      const from = (location.state as { from?: string } | null)?.from;
      const destination = from && from.startsWith('/') && !from.startsWith('//') ? from : '/';
      navigate(destination, { replace: true });
    } catch (error) {
      setServerError(error instanceof ApiError ? error.message : 'Something went wrong. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <form className="form" noValidate onSubmit={handleSubmit}>
        <h1>Sign in</h1>
        <p className="lede">Use the email and password for your account.</p>
        {serverError ? (
          <div className="banner" role="alert">
            {serverError}
          </div>
        ) : null}
        <Field
          label="Email"
          name="email"
          type="email"
          value={email}
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          error={errors.email}
          onChange={(value) => {
            setEmail(value);
            setErrors((current) => ({ ...current, email: null }));
          }}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          value={password}
          autoComplete="current-password"
          error={errors.password}
          onChange={(value) => {
            setPassword(value);
            setErrors((current) => ({ ...current, password: null }));
          }}
        />
        <button className="button" type="submit" disabled={submitting} aria-busy={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="switch">
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
