export default function invoiceNumber(id) {
  return `S-${String(id).padStart(4, '0')}`;
}
