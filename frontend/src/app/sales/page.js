'use client';
import {useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import fetchApi from '../../components/fetchApi';
import {ActionIcon} from '../../components/Modal';
import {useTableSort,SortHeader} from '../../components/TableSort';
import ButtonIcon from '../../components/ButtonIcon';
import TablePagination from '../../components/TablePagination';
import invoiceNumber from './invoiceNumber';
import {formatCalendarDate, formatDateTime} from '../../components/dateDisplay';
import styles from './sale-warranty.module.css';

const calendarDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Yangon',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function WarrantyResults({items = [], field}) {
  if (!items.length) return 'Not recorded';
  const parts = Object.fromEntries(calendarDate.formatToParts(new Date()).map(({type, value}) => [type, value]));
  const today = Date.parse(`${parts.year}-${parts.month}-${parts.day}`);

  return <ul className={styles.results}>{items.map(item => {
    const expiry = item[field];
    const daysLeft = expiry ? (Date.parse(expiry) - today) / 86400000 : null;
    const status = daysLeft === null ? 'Not recorded'
      : daysLeft < 0 ? 'Expired'
      : daysLeft === 0 ? 'Expires today'
      : daysLeft <= 30 ? 'Expiring soon'
      : 'Active';
    const uncovered = field === 'customer_until' && expiry && item.supplier_until && expiry > item.supplier_until;

    return <li key={item.product_code}>
      {items.length > 1 && <span className={styles.barcode}>{item.product_code}</span>}
      <strong className={daysLeft !== null && daysLeft <= 30 ? styles.warning : undefined}>{status}</strong>
      {expiry && <time dateTime={expiry}> · {formatCalendarDate(expiry)}</time>}
      {uncovered && <div className={styles.warning}>Extends past supplier warranty</div>}
    </li>;
  })}</ul>;
}

const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
const money=value=>Number(value||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const localDate=value=>{if(!value)return '';const d=new Date(value);return Number.isNaN(d.getTime())?'':`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
function DateFilter({label,value,onChange}) {
 const inputRef=useRef(null);
 return <label className="table-filter">{label}<span style={{position:'relative',display:'flex',alignItems:'center'}}><input type="text" readOnly aria-label={`${label} (DD/MM/YYYY)`} placeholder="DD/MM/YYYY" value={formatCalendarDate(value)} onClick={()=>{try{inputRef.current?.showPicker();}catch{inputRef.current?.focus();}}} /><input ref={inputRef} type="date" aria-label={`${label} calendar`} value={value} onChange={e=>onChange(e.target.value)} style={{position:'absolute',right:0,width:28,opacity:0,pointerEvents:'none'}} />{value && <button type="button" aria-label={`Clear ${label}`} onClick={()=>onChange('')} style={{position:'absolute',right:8,border:0,background:'transparent',color:'#e03131',cursor:'pointer',fontSize:18,fontWeight:400}}>x</button>}</span></label>;
}
export default function SalesPage(){
 const [sales,setSales]=useState([]),[error,setError]=useState(''),[notice,setNotice]=useState(''),[page,setPage]=useState(1),[invoiceFilter,setInvoiceFilter]=useState(''),[customerFilter,setCustomerFilter]=useState(''),[fromDate,setFromDate]=useState(''),[toDate,setToDate]=useState('');
 const router=useRouter();
 async function get(path){const response=await fetchApi(`${API}${path}`);const body=await response.json();if(!response.ok)throw Error(body.error||'Unable to load data');return body;}
 useEffect(()=>{let active=true;const url=new URL(window.location.href);const saved=url.searchParams.get('saved');if(saved&&/^\d+$/.test(saved)){setNotice(`Sale ${invoiceNumber(saved)} saved successfully.`);url.searchParams.delete('saved');window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);}get('/sales').then(rows=>{if(active)setSales(rows);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[]);
 const filtered=sales.filter(row=>invoiceNumber(row.id).toLowerCase().includes(invoiceFilter.trim().toLowerCase())&&(row.customer_name||'').toLowerCase().includes(customerFilter.trim().toLowerCase())&&(!(fromDate||toDate)||(localDate(row.sold_at)&&(!fromDate||localDate(row.sold_at)>=fromDate)&&(!toDate||localDate(row.sold_at)<=toDate))));
 const filteredTotalCents=filtered.reduce((sum,row)=>sum+Math.round(Number(row.total ?? 0)*100),0);
 const {sorted,sort,toggleSort}=useTableSort(filtered);
 const pages=Math.max(1,Math.ceil(filtered.length/10)),current=Math.min(page,pages),visible=sorted.slice((current-1)*10,current*10);
 const sortBy=key=>{toggleSort(key);setPage(1);};
 function resetFilters(){setInvoiceFilter('');setCustomerFilter('');setFromDate('');setToDate('');setPage(1);} 
 return <div className="workspace-page"><h1 className="workspace-page-title">Sales</h1>{error&&<p className="workspace-error" role="alert">{error}</p>}{notice&&<div className="workspace-success dismissible-error" role="status"><span>{notice}</span><button type="button" aria-label="Dismiss success message" onClick={()=>setNotice('')}>&times;</button></div>}<div className="record-actions page-create"><button type="button" className="action-primary" onClick={()=>router.push('/sales/new')}><ButtonIcon name="add"/>New sale</button></div>
 <div className="table-panel"><div className="table-toolbar">
 <label className="table-filter">SaleID<input type="search" placeholder="SaleID" value={invoiceFilter} onChange={e=>{setInvoiceFilter(e.target.value);setPage(1);}} /></label>
 <label className="table-filter">Customer<input type="search" placeholder="Customer name" value={customerFilter} onChange={e=>{setCustomerFilter(e.target.value);setPage(1);}} /></label>
 <DateFilter label="From Date" value={fromDate} onChange={value=>{setFromDate(value);setPage(1);}} />
 <DateFilter label="To Date" value={toDate} onChange={value=>{setToDate(value);setPage(1);}} />
 <div className="record-actions"><button type="button" onClick={resetFilters} style={{color:'#e03131'}} aria-label="Clear all filters"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.35 5.65"/><path d="M20 4v7h-7"/></svg>Reset filters</button></div>
 </div><div className="record-table"><table><thead><tr><th>No.</th>{[['id','SaleID'],['sold_at','Sale date'],['customer_name','Customer'],['total','Total']].map(([field,label])=><SortHeader key={field} field={field} label={label} sort={sort} onSort={sortBy}/>)}<th>Supplier warranty</th><th>Customer warranty</th><th>Actions</th></tr></thead><tbody>{visible.map((row,index)=><tr key={row.id}><td>{(current-1)*10+index+1}</td><td>{invoiceNumber(row.id)}</td><td>{formatDateTime(row.sold_at)}</td><td>{row.customer_name}</td><td>{money(row.total)}</td><td><WarrantyResults items={row.warranties} field="supplier_until"/></td><td><WarrantyResults items={row.warranties} field="customer_until"/></td><td className="record-actions"><ActionIcon name="view" label="View sale details" onClick={()=>router.push(`/sales/${row.id}/details`)}/><button type="button" className="icon-action" title="View invoice" aria-label="View invoice" onClick={()=>router.push(`/sales/${row.id}`)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/></svg></button></td></tr>)}{!visible.length&&<tr><td colSpan="8">No matching sales found.</td></tr>}</tbody>
 <tfoot className={styles.salesTotal}><tr><th scope="row" colSpan={4}>Total:</th><td><output aria-label="Total for matching sales">{error ? '—' : money(filteredTotalCents/100)}</output></td><td colSpan={3}/></tr></tfoot>
 </table></div><TablePagination page={current} pages={pages} total={filtered.length} pageSize={10} onPageChange={setPage}/></div>

 </div>;
}
