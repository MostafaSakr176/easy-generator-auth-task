import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { StatusScreen } from './StatusScreen';

export function GuestRoute({ children }: { children: ReactNode }) {
  const { ready, user } = useAuth();
  if (!ready) return <StatusScreen title="Checking your session" />;
  if (user) return <Navigate to="/" replace />;
  return children;
}
