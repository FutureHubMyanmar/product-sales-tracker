import {formatCalendarDate} from '../../components/dateDisplay';
import styles from './sale-warranty.module.css';

const calendarDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Yangon',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const warrantyStatuses=['Active','Expiring soon','Expires today','Expired','Not recorded'];

export function WarrantyStatusFilter({label,value,onChange}){
  return <label className="table-filter">{label}
    <select value={value} onChange={event=>onChange(event.target.value)}>
      <option value="">All statuses</option>
      {warrantyStatuses.map(status=><option key={status}>{status}</option>)}
    </select>
  </label>;
}

export function getWarrantyStatus(expiry) {
  const parts = Object.fromEntries(calendarDate.formatToParts(new Date()).map(({type, value}) => [type, value]));
  const today = Date.parse(`${parts.year}-${parts.month}-${parts.day}`);
  const daysLeft = expiry ? (Date.parse(expiry) - today) / 86400000 : null;
  return daysLeft === null ? 'Not recorded'
    : daysLeft < 0 ? 'Expired'
    : daysLeft === 0 ? 'Expires today'
    : daysLeft <= 30 ? 'Expiring soon'
    : 'Active';
}

export default function WarrantyStatus({expiry, supplierExpiry}) {
  const status = getWarrantyStatus(expiry);
  const statusColor = status === 'Active' ? styles.active : status === 'Not recorded' ? '' : styles.warning;
  const uncovered = expiry && supplierExpiry && expiry > supplierExpiry;

  return <>
    <span className={`${styles.status} ${statusColor}`}>{status}</span>
    {expiry && <time dateTime={expiry}> · {formatCalendarDate(expiry)}</time>}
    {uncovered && <div className={styles.warning}>Extends past supplier warranty</div>}
  </>;
}
