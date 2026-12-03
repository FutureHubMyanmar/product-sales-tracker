export const datePlaceholder = 'DD/MM/YYYY';

export function formatCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return '';
  const [year, month, day] = value.split('-');
  return [day, month, year].join('/');
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: '2-digit', year: 'numeric',
});
const timeFormat = new Intl.DateTimeFormat('en-US', {timeStyle: 'short'});

export function formatDate(value) {
  if (!value) return '-';
  const calendarDate = formatCalendarDate(value);
  if (calendarDate) return calendarDate;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : dateFormat.format(date);
}

export function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : `${dateFormat.format(date)}, ${timeFormat.format(date)}`;
}
