import { useEffect, useRef } from 'react';
import { SESSION_EXPIRED_MESSAGE } from './session';

type SessionExpiredDialogProps = {
  onDismiss: () => void;
};

export function SessionExpiredDialog({ onDismiss }: SessionExpiredDialogProps) {
  const dismissRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dismissRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onDismiss();
        return;
      }
      if (event.key !== 'Tab') return;
      event.preventDefault();
      dismissRef.current?.focus();
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onDismiss]);

  return (
    <div className="session-notice">
      <div
        className="session-notice-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="session-expired-title"
        aria-describedby="session-expired-copy"
      >
        <div className="session-notice-mark" aria-hidden="true">
          N
        </div>
        <p className="session-notice-kicker">Session ended</p>
        <h2 id="session-expired-title">{SESSION_EXPIRED_MESSAGE}</h2>
        <p id="session-expired-copy">Sign in to open your notebook again.</p>
        <button ref={dismissRef} className="button session-notice-action" type="button" onClick={onDismiss}>
          Sign in again
        </button>
      </div>
    </div>
  );
}
