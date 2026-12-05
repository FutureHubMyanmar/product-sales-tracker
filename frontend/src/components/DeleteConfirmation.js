'use client';

import {useRef, useState} from 'react';
import {Modal} from './Modal';
import ButtonIcon from './ButtonIcon';

export default function DeleteConfirmation({name,onCancel,onConfirm,blockedReason}) {
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const deleting=useRef(false);

  function close() {
    if (!deleting.current) onCancel();
  }

  async function confirm() {
    if (deleting.current || blockedReason) return;
    deleting.current=true;
    setBusy(true);
    setError('');
    try {
      await onConfirm();
      onCancel();
    } catch (err) {
      setError(err.message || 'Unable to delete this record.');
    } finally {
      deleting.current=false;
      setBusy(false);
    }
  }

  return <Modal title={blockedReason ? 'Cannot delete' : 'Confirm deletion'} className="delete-confirm-dialog" onClose={close}>
    <div className="delete-confirmation">
      {!blockedReason && <p>Are you sure you want to delete <strong>{name}</strong>?</p>}
      {(blockedReason || error) && <p className="workspace-error" role="alert">{blockedReason || error}</p>}
      <div className="record-actions">
        <button type="button" onClick={close} disabled={busy} autoFocus><ButtonIcon name="cancel"/>{blockedReason || error ? 'Close' : 'Cancel'}</button>
        {!blockedReason && !error && <button type="button" className="delete-confirm-button" onClick={confirm} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</button>}
      </div>
    </div>
  </Modal>;
}
