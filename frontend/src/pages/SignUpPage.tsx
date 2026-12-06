import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { passwordChecks, validateEmail, validateName, validatePassword } from '../auth/validation';
import { AuthLayout } from '../components/AuthLayout';
import { Field } from '../components/Field';

type Errors = { email: string | null; name: string | null; password: string | null };

export function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({ email: null, name: null, password: null });
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Sign up · Notes App';
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = {
      email: validateEmail(email),
      name: validateName(name),
      password: validatePassword(password),
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.name || nextErrors.password) return;

    setServerError(null);
    setSubmitting(true);
    try {
      await signUp({ email: email.trim(), name: name.trim(), password });
      navigate('/', { replace: true });
    } catch (error) {
      setServerError(error instanceof ApiError ? error.message : 'Something went wrong. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <form className="form" noValidate onSubmit={handleSubmit}>
        <h1>Create your account</h1>
        <p className="lede">Email, name, and a password that meets the rules below.</p>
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
          label="Name"
          name="name"
          value={name}
          autoComplete="name"
          maxLength={80}
          error={errors.name}
          onChange={(value) => {
            setName(value);
            setErrors((current) => ({ ...current, name: null }));
          }}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          value={password}
          autoComplete="new-password"
          error={errors.password}
          describedBy="password-hint password-rules"
          onChange={(value) => {
            setPassword(value);
            setErrors((current) => ({ ...current, password: null }));
          }}
        >
          <p className="hint" id="password-hint">
            A special character is any character that is not a letter or a number.
          </p>
          <ul id="password-rules" className="checks" aria-label="Password requirements">
            {passwordChecks(password).map((check) => (
              <li key={check.id} data-met={check.met ? 'true' : 'false'}>
                <span aria-hidden="true">{check.met ? '✓' : '○'}</span>
                {check.label}
                <span className="sr-only">{check.met ? 'Met.' : 'Not met.'}</span>
              </li>
            ))}
          </ul>
        </Field>
        <button className="button" type="submit" disabled={submitting} aria-busy={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
        <p className="switch">
          Already have an account? <Link to="/signin">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
