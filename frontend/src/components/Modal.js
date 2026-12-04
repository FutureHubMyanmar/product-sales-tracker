'use client';
import {useEffect,useRef} from 'react';
export function Modal({title,onClose,children,className=''}) {
 const ref=useRef(null);
 useEffect(()=>{const dialog=ref.current;dialog.showModal();return()=>{if(dialog.open)dialog.close();};},[]);
 return <dialog ref={ref} className={`form-dialog ${className}`} onCancel={e=>{e.preventDefault();onClose();}} aria-labelledby="form-dialog-title"><div className="dialog-heading"><h2 id="form-dialog-title">{title}</h2><button type="button" className="dialog-close" aria-label="Close" onClick={onClose}>×</button></div>{children}</dialog>;
}
const paths={view:<><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,edit:<><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,delete:<><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6"/></>,sale:<><path d="M4 7h16v12H4zM8 7V5a4 4 0 0 1 8 0v2"/><path d="M9 13h6m-3-3v6"/></>,undo:<><path d="M4 10V5m0 5h5M4 10a8 8 0 1 1 2 8"/></>};
export function ActionIcon({name,label,onClick,disabled}) {return <button type="button" className={`icon-action icon-${name}`} title={label} aria-label={label} onClick={onClick} disabled={disabled}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg></button>;}
