'use client';

import { useId, useRef, useState } from 'react';
import './confirmation.css';

type Choice = { action: string; message: string; proceed: () => void };

/** Keep the pending operation local. Escape and the initial focus both favor cancellation. */
export function useConfirmation() {
  const id = useId();
  const [choice, setChoice] = useState<Choice>();
  const modal = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const confirm = (action: string, message: string, proceed: () => void, trigger?: HTMLElement) => {
    opener.current = trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setChoice({ action, message, proceed });
    modal.current?.showModal();
    modal.current?.querySelector('button')?.focus();
  };
  const close = () => {
    modal.current?.close();
    setChoice(undefined);
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  };
  const dialog = <dialog className="tg-confirm" ref={modal} aria-labelledby={choice ? id : undefined} aria-describedby={choice ? id + '-message' : undefined}
    onCancel={event => { event.preventDefault(); close(); }}>
    <h3 id={choice ? id : undefined}>{choice?.action}?</h3>
    <p id={choice ? id + '-message' : undefined}>{choice?.message}</p>
    <div>
      <button type="button" onClick={close}>Cancel</button>
      <button type="button" onClick={() => { close(); choice?.proceed(); }}>{choice?.action}</button>
    </div>
  </dialog>;
  return { confirm, dialog };
}
