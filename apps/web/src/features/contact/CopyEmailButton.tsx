import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FOCUS_RING_CLASS } from '../../components/ui/focusClasses';
import { cn } from '../../lib/cn';
import { CONTACT_SECONDARY_BUTTON_CLASS, CONTACT_STATUS_CLASS } from './contactClasses';

/** After this long the status line is emptied and the icon goes back to "copy". */
const COPY_STATUS_RESET_DELAY_MS = 3000;

const COPY_STATUS = { idle: 'idle', copied: 'copied', failed: 'failed' } as const;

type CopyStatus = (typeof COPY_STATUS)[keyof typeof COPY_STATUS];

/** A new object per click (attemptId), so a second click restarts the reset timer even with the same status. */
type CopyAttempt = {
  status: CopyStatus;
  attemptId: number;
};

type CopyEmailButtonProps = {
  email: string;
};

/**
 * "Copy email" button and the status line under it, which tells screen readers (and everyone else) whether the
 * copy worked. The status element is always in the DOM and only its text changes, so the change is announced;
 * after COPY_STATUS_RESET_DELAY_MS it is emptied (not removed), so the next copy is announced again.
 *
 * Not rendered at all when the browser has no Clipboard API (pages served over plain http, old browsers):
 * the email stays visible as text on the mailto link, so it can still be selected and copied by hand.
 */
export function CopyEmailButton({ email }: CopyEmailButtonProps) {
  const { t } = useTranslation();
  const [attempt, setAttempt] = useState<CopyAttempt>({ status: COPY_STATUS.idle, attemptId: 0 });

  // Back to idle a few seconds after each attempt; the cleanup cancels the timer when another attempt starts
  // or the button unmounts (like disposing a timer in C#).
  useEffect(() => {
    if (attempt.status === COPY_STATUS.idle) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setAttempt((current) => ({ ...current, status: COPY_STATUS.idle }));
    }, COPY_STATUS_RESET_DELAY_MS);
    return () => {
      clearTimeout(timeoutId);
    };
  }, [attempt]);

  async function copyEmail() {
    let status: CopyStatus;
    try {
      await navigator.clipboard.writeText(email);
      status = COPY_STATUS.copied;
    } catch {
      // Permission denied, or the page is not focused: the visitor can still select the email by hand.
      status = COPY_STATUS.failed;
    }
    setAttempt((current) => ({ status, attemptId: current.attemptId + 1 }));
  }

  function handleCopyClick() {
    void copyEmail();
  }

  // The DOM types say navigator.clipboard always exists, but browsers leave it out outside secure contexts.
  if (!('clipboard' in navigator)) {
    return null;
  }

  const isCopied = attempt.status === COPY_STATUS.copied;
  const isFailed = attempt.status === COPY_STATUS.failed;

  return (
    <>
      {/* Fixed name ("Copy email"): only the icon changes, so screen readers hear the result once, from the
          status line, not twice. */}
      <button
        type="button"
        onClick={handleCopyClick}
        className={cn(CONTACT_SECONDARY_BUTTON_CLASS, 'cursor-pointer', FOCUS_RING_CLASS)}
      >
        {isCopied ? (
          <Check aria-hidden="true" className="size-5 text-accent-teal" />
        ) : (
          <Copy aria-hidden="true" className="size-5" />
        )}
        {t('contact.copyEmail')}
      </button>
      <p role="status" className={cn(CONTACT_STATUS_CLASS, isFailed && 'text-accent-amber')}>
        {isCopied && t('contact.copied')}
        {isFailed && t('contact.copyFailed')}
      </p>
    </>
  );
}
