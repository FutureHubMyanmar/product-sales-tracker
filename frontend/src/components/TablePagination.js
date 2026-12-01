export default function TablePagination({page, pages, total, pageSize, onPageChange}) {
  const current = Math.min(page, pages);
  return <div className="table-footer"><span>Records: {total ? (current - 1) * pageSize + 1 : 0}–{Math.min(current * pageSize, total)} of {total}</span><div className="pagination"><button type="button" aria-label="Previous page" disabled={current <= 1} onClick={() => onPageChange(current - 1)}>‹</button><span>Page {current} of {pages}</span><button type="button" aria-label="Next page" disabled={current >= pages} onClick={() => onPageChange(current + 1)}>›</button></div></div>;
}
