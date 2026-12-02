'use client';
import {Modal} from './Modal';
import ButtonIcon from './ButtonIcon';

export default function DeleteConfirmation({name,onCancel,onConfirm}) {
 return <Modal title="Confirm deletion" className="delete-confirm-dialog" onClose={onCancel}><div className="delete-confirmation"><p>Are you sure you want to delete <strong>{name}</strong>?</p><div className="record-actions"><button type="button" onClick={onCancel} autoFocus><ButtonIcon name="cancel"/>Cancel</button><button type="button" className="delete-confirm-button" onClick={onConfirm}>Delete</button></div></div></Modal>;
}
