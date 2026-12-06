import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, api, setSessionExpiredHandler } from '../api/client';
import type { AuthResponse, PublicUser } from '../api/types';
import { SessionExpiredDialog } from './SessionExpiredDialog';
import { claimExpiryNotice, releaseExpiryNotice, sessionExpiryMs } from './session';

const TOKEN_KEY = 'notes.accessToken';

type SignUpInput = { email: string; name: string; password: string };
type SignInInput = { email: string; password: string };

type AuthContextValue = {
  user: PublicUser | null;
  token: string | null;
  ready: boolean;
  signUp: (input: SignUpInput) => Promise<void>;
  signIn: (input: SignInInput) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  const clearSession = useCallback(() => {
    writeToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const expireSession = useCallback(() => {
    if (!claimExpiryNotice()) return;
    clearSession();
    setSessionExpired(true);
    navigate('/signin', { replace: true });
  }, [clearSession, navigate]);

  const dismissSessionExpired = useCallback(() => {
    setSessionExpired(false);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(expireSession);
    return () => setSessionExpiredHandler(null);
  }, [expireSession]);

  useEffect(() => {
    const existing = readToken();
    if (!existing) {
      setReady(true);
      return;
    }

    let active = true;
    api<PublicUser>('/auth/me', { token: existing })
      .then((profile) => {
        if (!active) return;
        setToken(existing);
        setUser(profile);
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) expireSession();
        else clearSession();
      })
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, [clearSession, expireSession]);

  useEffect(() => {
    if (!token) return;
    const expiresAt = sessionExpiryMs(token);
    if (expiresAt === null) return;
    const delay = expiresAt - Date.now();
    if (delay <= 0) {
      expireSession();
      return;
    }
    const timer = window.setTimeout(expireSession, delay);
    return () => window.clearTimeout(timer);
  }, [token, expireSession]);

  const signUp = useCallback(async (input: SignUpInput) => {
    const result = await api<AuthResponse>('/auth/signup', { method: 'POST', body: input });
    releaseExpiryNotice();
    persistSession(result, setToken, setUser);
  }, []);

  const signIn = useCallback(async (input: SignInInput) => {
    const result = await api<AuthResponse>('/auth/signin', { method: 'POST', body: input });
    releaseExpiryNotice();
    persistSession(result, setToken, setUser);
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ user, token, ready, signUp, signIn, logout }),
    [user, token, ready, signUp, signIn, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {sessionExpired ? <SessionExpiredDialog onDismiss={dismissSessionExpired} /> : null}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

function persistSession(
  result: AuthResponse,
  setToken: (token: string) => void,
  setUser: (user: PublicUser) => void,
): void {
  writeToken(result.accessToken);
  setToken(result.accessToken);
  setUser(result.user);
}

function readToken(): string | null {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token || token.split('.').length !== 3) return null;
    return token;
  } catch {
    return null;
  }
}

function writeToken(token: string | null): void {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Keep the in-memory session when storage is blocked.
  }
}
