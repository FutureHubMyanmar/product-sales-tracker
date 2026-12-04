export const datePlaceholder = 'DD MMM YYYY';

const myanmarDate = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Yangon', year:'numeric', month:'2-digit', day:'2-digit'});

export function todayInMyanmar() {
  return myanmarDate.format(new Date());
}

export function addCalendarMonths(date, months) {
  const [year, month, day] = date.split('-').map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString().slice(0, 10);
}

export function formatCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return '';
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0,10)!==value) return '';
  return formatDisplayDate(date);
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Yangon',
});

function formatDisplayDate(date) {
  const parts=Object.fromEntries(dateFormat.formatToParts(date).map(({type,value})=>[type,value]));
  return `${parts.day} ${parts.month} ${parts.year}`;
}

export function formatDate(value) {
  if (!value) return '-';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatCalendarDate(value) || '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : formatDisplayDate(date);
}
