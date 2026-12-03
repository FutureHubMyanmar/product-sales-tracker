import {useRef} from 'react';
import {datePlaceholder, formatCalendarDate} from './dateDisplay';

export default function WarrantyDateInput({label, value, onChange, min, max, disabled}) {
 const dateRef = useRef(null);
 const shown = formatCalendarDate(value);

 function openCalendar() {
  try {
   dateRef.current?.showPicker();
  } catch {
   dateRef.current?.focus();
  }
 }

 return <span className="warranty-date-field">
  <input type="text" readOnly disabled={disabled} aria-label={`${label} (${datePlaceholder})`} placeholder={datePlaceholder} value={shown}
   onClick={openCalendar} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openCalendar();}}}/>
  <input ref={dateRef} className="warranty-date-picker" type="date" disabled={disabled} aria-label={`${label} calendar`}
   value={value} min={min} max={max} onChange={event=>{if(event.currentTarget.validity.valid) onChange(event.currentTarget.value);}}/>
  {value && <button type="button" disabled={disabled} aria-label={`Clear ${label}`} onClick={()=>onChange('')}>&times;</button>}
 </span>;
}
