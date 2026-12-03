import {useRef, useState} from 'react';
import WarrantyDateInput from '../../../components/WarrantyDateInput';
import {datePlaceholder, formatCalendarDate} from '../../../components/dateDisplay';
import styles from './new-sale.module.css';

const monthLabel = new Intl.DateTimeFormat('en-US', {month:'long', year:'numeric', timeZone:'UTC'});
const weekdays = ['Su','Mo','Tu','We','Th','Fr','Sa'];
const toISOString = date => date.toISOString().slice(0,10);

export default function CustomerWarrantyCalendar({label, value, max, disabled, onChange}) {
 const dialogRef = useRef(null);
 const [month,setMonth] = useState(() => (value || max || toISOString(new Date())).slice(0,7));
 if (!max) return <WarrantyDateInput label={label} value={value} min="0001-01-01" max="9999-12-31" disabled={disabled} onChange={onChange}/>;

 const first = new Date(`${month}-01T00:00:00Z`);
 const next = new Date(first);
 next.setUTCMonth(next.getUTCMonth()+1);
 const last = new Date(next.getTime()-86400000);
 const calendarId = `${label} calendar`;

 function moveMonth(offset) {
  const date = new Date(first);
  date.setUTCMonth(date.getUTCMonth()+offset);
  setMonth(toISOString(date).slice(0,7));
 }

 function openCalendar() {
  setMonth((value || max).slice(0,7));
  dialogRef.current.showModal();
 }

 return <>
   <button type="button" className={styles.warrantyTrigger} disabled={disabled} aria-label={value ? `${label}, ${formatCalendarDate(value)}` : `${label} (${datePlaceholder})`}
    aria-haspopup="dialog" onClick={openCalendar}>{formatCalendarDate(value) || datePlaceholder}</button>
  <dialog ref={dialogRef} aria-label={calendarId} className={styles.warrantyCalendar}>
   <div className={styles.calendarHeading}>
    <button type="button" aria-label="Previous month" disabled={month==='0001-01'} onClick={()=>moveMonth(-1)}>‹</button>
    <strong aria-live="polite">{monthLabel.format(first)}</strong>
    <button type="button" aria-label="Next month" disabled={month>=max.slice(0,7)} onClick={()=>moveMonth(1)}>›</button>
   </div>
   <div className={styles.calendarDays}>
    {weekdays.map(day=><span key={day} aria-hidden="true">{day}</span>)}
    {Array.from({length:first.getUTCDay()},(_,index)=><span key={`blank-${index}`} aria-hidden="true"/>)}
    {Array.from({length:last.getUTCDate()},(_,index)=>{
     const day = index+1;
     const date = `${month}-${String(day).padStart(2,'0')}`;
     const supplierExpiry = date===max;
     return <button key={date} type="button" disabled={date>max} aria-pressed={date===value}
      aria-label={supplierExpiry ? `${formatCalendarDate(date)}, supplier warranty expiry` : formatCalendarDate(date)}
      className={supplierExpiry ? styles.supplierExpiryDay : undefined}
      onClick={()=>{onChange(date);dialogRef.current.close();}}>{day}</button>;
    })}
   </div>
   <div className={styles.calendarHeading}>
    <span className={styles.supplierExpiryDay}>Supplier warranty expiry</span>
    {value && <button type="button" onClick={()=>{onChange('');dialogRef.current.close();}}>Clear</button>}
    <button type="button" onClick={()=>dialogRef.current.close()}>Close</button>
   </div>
  </dialog>
 </>;
}
