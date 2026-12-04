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

const millisecondsPerDay = 86400000;

function warrantyToday() {
  const parts = Object.fromEntries(calendarDate.formatToParts(new Date()).map(({type, value}) => [type, value]));
  return Date.parse(`${parts.year}-${parts.month}-${parts.day}`);
}

export function getWarrantyStatus(expiry, today = warrantyToday()) {
  const daysLeft = (Date.parse(expiry) - today) / millisecondsPerDay;
  return !Number.isFinite(daysLeft) ? 'Not recorded'
    : daysLeft < 0 ? 'Expired'
    : daysLeft === 0 ? 'Expires today'
    : daysLeft <= 30 ? 'Expiring soon'
    : 'Active';
}

function remainingTime(today, expiry) {
  const start = new Date(today);
  const end = new Date(expiry);
  let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth();
  function anniversary(offset) {
    const day = new Date(today);
    day.setUTCDate(1);
    day.setUTCMonth(day.getUTCMonth() + offset + 1, 0);
    day.setUTCDate(Math.min(start.getUTCDate(), day.getUTCDate()));
    return day;
  }
  let monthEnd = anniversary(months);
  if (monthEnd > end) monthEnd = anniversary(--months);
  return {months, days:(end - monthEnd) / millisecondsPerDay};
}

export default function WarrantyStatus({expiry}) {
  const today = warrantyToday();
  const status = getWarrantyStatus(expiry, today);
  const statusColor = status === 'Not recorded' ? ''
    : status === 'Active' ? styles.active
    : status === 'Expired' ? styles.expired
    : styles.expiring;
  const remaining = statusColor && status !== 'Expired' ? remainingTime(today, expiry) : null;

  return <>
    {statusColor ? <span className={`${styles.badge} ${statusColor}`}>{status}</span> : '-'}
    {statusColor && <span className={styles.expiryDate}>
      <time dateTime={expiry}>{formatCalendarDate(expiry)}</time>
      {remaining && <sup className={`${styles.remaining} ${statusColor}`} title={`${remaining.months} months and ${remaining.days} days remaining`}>
        {remaining.months > 0 && `${remaining.months}mo `}{remaining.days}d
      </sup>}
    </span>}
  </>;
}
