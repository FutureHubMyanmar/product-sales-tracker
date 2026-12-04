'use client';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import fetchApi from '../../components/fetchApi';
import {ActionIcon} from '../../components/Modal';
import {SortHeader} from '../../components/TableSort';
import TablePagination from '../../components/TablePagination';
import invoiceNumber from './invoiceNumber';
import {datePlaceholder, formatCalendarDate, formatDate} from '../../components/dateDisplay';
import styles from './sale-warranty.module.css';
const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
const money=value=>Number(value||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function DateFilter({label,value,onChange}) {
 return <div className={`table-filter ${styles.dateFilter}`}>
  <label>
   {label}
   <span className={styles.dateField}>
    <span className={styles.dateDisplay} aria-hidden="true">{formatCalendarDate(value) || datePlaceholder}</span>
    <input type="date" aria-label={label} value={value} onChange={event=>onChange(event.target.value)}/>
   </span>
  </label>
  {value && <button type="button" className={styles.clearDate} aria-label={`Clear ${label}`} onClick={()=>onChange('')}>×</button>}
 </div>;
}
function SearchFilter({label,placeholder,value,onChange}){
 return <label className="table-filter">{label}
  <span className="search-input">
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/>
   </svg>
   <input type="search" placeholder={placeholder} value={value} onChange={event=>onChange(event.target.value)}/>
  </span>
 </label>;
}
export default function SalesTable({periodStart='',periodEnd='',rowLimit} = {}){
 const [result,setResult]=useState(null),[loading,setLoading]=useState(true);
 const [error,setError]=useState(''),[page,setPage]=useState(1),[invoiceFilter,setInvoiceFilter]=useState(''),[customerFilter,setCustomerFilter]=useState(''),[fromDate,setFromDate]=useState(''),[toDate,setToDate]=useState('');
 const [sort,setSort]=useState({key:'',direction:'desc'});
 const router=useRouter();
 useEffect(()=>{
  if(fromDate && toDate && fromDate>toDate){
   setResult(null);
   setError('From Date must be on or before To Date.');
   setLoading(false);
   return;
  }
  const controller=new AbortController();
  const rangeStart=periodStart>fromDate ? periodStart : fromDate;
  const rangeEnd=toDate && (!periodEnd || toDate<periodEnd) ? toDate : periodEnd;
  const query=new URLSearchParams({page:String(page),invoice:invoiceFilter,customer:customerFilter,sort:sort.key || (rowLimit ? 'sold_at' : ''),direction:sort.direction});
  if(rangeStart)query.set('from',rangeStart);
  if(rangeEnd)query.set('to',rangeEnd);
  setLoading(true);
  setError('');
  const timer=setTimeout(async()=>{
   try{
    const response=await fetchApi(`${API}/sales?${query}`,{signal:controller.signal});
    const body=await response.json();
    if(!response.ok)throw Error(body.error||'Unable to load sales');
    if(!controller.signal.aborted)setResult(body);
   }catch(error){
    if(!controller.signal.aborted){setResult(null);setError(error.message);}
   }finally{
    if(!controller.signal.aborted)setLoading(false);
   }
  },invoiceFilter||customerFilter ? 200 : 0);
  return()=>{clearTimeout(timer);controller.abort();};
 },[page,invoiceFilter,customerFilter,fromDate,toDate,sort,periodStart,periodEnd,rowLimit]);
 const totalCount=result?.totalCount ?? 0;
 const pages=Math.max(1,Math.ceil(totalCount/10)),current=result?.page ?? 1;
 const rows=result?.rows ?? [];
 const visible=rowLimit ? rows.slice(0,rowLimit) : rows;
 const sortBy=key=>{
  setSort(previous=>({key,direction:previous.key===key&&previous.direction==='asc'?'desc':'asc'}));
  setPage(1);
 };
 function resetFilters(){
  setInvoiceFilter('');setCustomerFilter('');setFromDate('');setToDate('');
  setPage(1);
 }
 return <>
 {error&&<p className="workspace-error" role="alert">{error}</p>}
 <div className="table-panel"><div className="table-toolbar">
 <SearchFilter label="SaleID" placeholder="SaleID" value={invoiceFilter} onChange={value=>{setInvoiceFilter(value);setPage(1);}}/>
 <SearchFilter label="Customer" placeholder="Customer name" value={customerFilter} onChange={value=>{setCustomerFilter(value);setPage(1);}}/>
 <div className={styles.dateRange}>
  <DateFilter label="From Date" value={fromDate} onChange={value=>{setFromDate(value);setPage(1);}} />
  <span className={styles.dateSeparator} aria-hidden="true">~</span>
  <DateFilter label="To Date" value={toDate} onChange={value=>{setToDate(value);setPage(1);}} />
 </div>
 <div className="record-actions"><button type="button" onClick={resetFilters} style={{color:'#e03131'}} aria-label="Clear all filters"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.35 5.65"/><path d="M20 4v7h-7"/></svg>Reset filters</button></div>
 </div><div className="record-table"><table><thead><tr><th>No.</th>{[['id','SaleID'],['sold_at','Sale Date'],['customer_name','Customer'],['total','Total']].map(([field,label])=><SortHeader key={field} field={field} label={label} sort={sort} onSort={sortBy}/>)}<th>Actions</th></tr></thead><tbody>{visible.map((row,index)=><tr key={row.id}><td>{(current-1)*10+index+1}</td><td>{invoiceNumber(row.id)}</td><td>{formatDate(row.sold_at)}</td><td>{row.customer_name}</td><td>{money(row.total)}</td><td className={styles.actionsCell}><div className={`record-actions ${styles.rowActions}`}><ActionIcon name="view" label="View sale details" onClick={()=>router.push(`/sales/${row.id}/details`)}/><button type="button" className="icon-action" title="View invoice" aria-label="View invoice" onClick={()=>router.push(`/sales/${row.id}`)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/></svg></button></div></td></tr>)}{!visible.length&&<tr><td colSpan="6">{loading ? 'Loading sales…' : error ? 'Unable to load sales.' : 'No matching sales found.'}</td></tr>}</tbody>
 <tfoot className={styles.salesTotal}><tr><th scope="row" colSpan={4}>Total:</th><td><output aria-label="Total for matching sales">{loading || !result ? '—' : money(result.filteredTotal)}</output></td><td/></tr></tfoot>
 </table></div>{!rowLimit&&<TablePagination page={current} pages={pages} total={totalCount} pageSize={10} onPageChange={setPage}/>}</div>
 </>;
}
