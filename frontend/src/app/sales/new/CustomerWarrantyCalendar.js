import {useRef, useState} from 'react';
import {datePlaceholder, formatCalendarDate} from '../../../components/dateDisplay';
import styles from './new-sale.module.css';

const monthLabel = new Intl.DateTimeFormat('en-US', {month:'long', year:'numeric', timeZone:'UTC'});
const weekdays = ['Su','Mo','Tu','We','Th','Fr','Sa'];
const toISOString = date => date.toISOString().slice(0,10);
const myanmarDate = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Yangon', year:'numeric', month:'2-digit', day:'2-digit'});

export default function CustomerWarrantyCalendar({label, value, max, disabled, onChange}) {
 const dialogRef = useRef(null);
 const [today,setToday] = useState(() => myanmarDate.format(new Date()));
 const [month,setMonth] = useState(() => today.slice(0,7));
 const lastAllowedMonth = max ? (max < today ? today : max).slice(0,7) : '9999-12';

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
  const currentDate = myanmarDate.format(new Date());
  setToday(currentDate);
  setMonth((value >= currentDate && (!max || value <= max) ? value : currentDate).slice(0,7));
  dialogRef.current.showModal();
 }

 return <>
   <button type="button" className={styles.warrantyTrigger} disabled={disabled} aria-label={value ? `${label}, ${formatCalendarDate(value)}` : `${label} (${datePlaceholder})`}
    aria-haspopup="dialog" onClick={openCalendar}>{formatCalendarDate(value) || datePlaceholder}</button>
  <dialog ref={dialogRef} aria-label={calendarId} className={styles.warrantyCalendar}>
   <div className={styles.calendarHeading}>
    <button type="button" aria-label="Previous month" disabled={month<=today.slice(0,7)} onClick={()=>moveMonth(-1)}>‹</button>
    <strong aria-live="polite">{monthLabel.format(first)}</strong>
    <button type="button" aria-label="Next month" disabled={month>=lastAllowedMonth} onClick={()=>moveMonth(1)}>›</button>
   </div>
   <div className={styles.calendarDays}>
    {weekdays.map(day=><span key={day} aria-hidden="true">{day}</span>)}
    {Array.from({length:first.getUTCDay()},(_,index)=><span key={`blank-${index}`} aria-hidden="true"/>)}
    {Array.from({length:last.getUTCDate()},(_,index)=>{
     const day = index+1;
     const date = `${month}-${String(day).padStart(2,'0')}`;
     const supplierExpiry = date===max;
     const isToday = date===today;
     return <button key={date} type="button" disabled={date<today || Boolean(max && date>max)} aria-pressed={date===value}
      aria-current={isToday ? 'date' : undefined}
      aria-label={supplierExpiry ? `${formatCalendarDate(date)}, supplier warranty expiry` : formatCalendarDate(date)}
      className={`${supplierExpiry ? styles.supplierExpiryDay : ''} ${isToday ? styles.today : ''}`}
      onClick={()=>{onChange(date);dialogRef.current.close();}}>{day}</button>;
    })}
   </div>
   <div className={styles.calendarHeading}>
    <span className={styles.todayLegend}>Today</span>
    {max && <span className={styles.supplierExpiryDay}>Supplier warranty expiry</span>}
    {value && <button type="button" onClick={()=>{onChange('');dialogRef.current.close();}}>Clear</button>}
    <button type="button" onClick={()=>dialogRef.current.close()}>Close</button>
   </div>
  </dialog>
 </>;
}
