'use client';
import {useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import fetchApi from '../../components/fetchApi';
import {ActionIcon} from '../../components/Modal';
import {SortHeader} from '../../components/TableSort';
import ButtonIcon from '../../components/ButtonIcon';
import TablePagination from '../../components/TablePagination';
import invoiceNumber from './invoiceNumber';
import {formatCalendarDate, formatDateTime} from '../../components/dateDisplay';
import styles from './sale-warranty.module.css';
import WarrantyStatus, {WarrantyStatusFilter} from './WarrantyStatus';

function WarrantyResults({items = [], field}) {
  if (!items.length) return 'Not recorded';
  return <ul className={styles.results}>{items.map(item =>
    <li key={item.product_code}>
      {items.length > 1 && <span className={styles.barcode}>{item.product_code}</span>}
      <WarrantyStatus expiry={item[field]} supplierExpiry={field === 'customer_until' ? item.supplier_until : undefined}/>
    </li>
  )}</ul>;
}

const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
const money=value=>Number(value||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function DateFilter({label,value,onChange}) {
 const inputRef=useRef(null);
 return <label className="table-filter">{label}<span style={{position:'relative',display:'flex',alignItems:'center'}}><input type="text" readOnly aria-label={`${label} (DD/MM/YYYY)`} placeholder="DD/MM/YYYY" value={formatCalendarDate(value)} onClick={()=>{try{inputRef.current?.showPicker();}catch{inputRef.current?.focus();}}} /><input ref={inputRef} type="date" aria-label={`${label} calendar`} value={value} onChange={e=>onChange(e.target.value)} style={{position:'absolute',right:0,width:28,opacity:0,pointerEvents:'none'}} />{value && <button type="button" aria-label={`Clear ${label}`} onClick={()=>onChange('')} style={{position:'absolute',right:8,border:0,background:'transparent',color:'#e03131',cursor:'pointer',fontSize:18,fontWeight:400}}>x</button>}</span></label>;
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
export default function SalesPage(){
 const [result,setResult]=useState(null),[loading,setLoading]=useState(true);
 const [error,setError]=useState(''),[notice,setNotice]=useState(''),[page,setPage]=useState(1),[invoiceFilter,setInvoiceFilter]=useState(''),[customerFilter,setCustomerFilter]=useState(''),[fromDate,setFromDate]=useState(''),[toDate,setToDate]=useState('');
 const [sort,setSort]=useState({key:'',direction:'desc'});
 const [supplierStatus,setSupplierStatus]=useState('');
 const [customerStatus,setCustomerStatus]=useState('');
 const router=useRouter();
 useEffect(()=>{
  const url=new URL(window.location.href);
  const saved=url.searchParams.get('saved');
  if(saved&&/^\d+$/.test(saved)){
   setNotice(`Sale ${invoiceNumber(saved)} saved successfully.`);
   url.searchParams.delete('saved');
   window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);
  }
 },[]);
 useEffect(()=>{
  const controller=new AbortController();
  const query=new URLSearchParams({page:String(page),invoice:invoiceFilter,customer:customerFilter,from:fromDate,to:toDate,sort:sort.key,direction:sort.direction,supplierStatus,customerStatus});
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
 },[page,invoiceFilter,customerFilter,fromDate,toDate,sort,supplierStatus,customerStatus]);
 const totalCount=result?.totalCount ?? 0;
 const pages=Math.max(1,Math.ceil(totalCount/10)),current=result?.page ?? 1,visible=result?.rows ?? [];
 const sortBy=key=>{
  setSort(previous=>({key,direction:previous.key===key&&previous.direction==='asc'?'desc':'asc'}));
  setPage(1);
 };
 function resetFilters(){
  setInvoiceFilter('');setCustomerFilter('');setFromDate('');setToDate('');
  setSupplierStatus('');setCustomerStatus('');setPage(1);
 }
 return <div className="workspace-page"><h1 className="workspace-page-title">Sales</h1>{error&&<p className="workspace-error" role="alert">{error}</p>}{notice&&<div className="workspace-success dismissible-error" role="status"><span>{notice}</span><button type="button" aria-label="Dismiss success message" onClick={()=>setNotice('')}>&times;</button></div>}<div className="record-actions page-create"><button type="button" className="action-primary" onClick={()=>router.push('/sales/new')}><ButtonIcon name="add"/>New sale</button></div>
 <div className="table-panel"><div className="table-toolbar">
 <SearchFilter label="SaleID" placeholder="SaleID" value={invoiceFilter} onChange={value=>{setInvoiceFilter(value);setPage(1);}}/>
 <SearchFilter label="Customer" placeholder="Customer name" value={customerFilter} onChange={value=>{setCustomerFilter(value);setPage(1);}}/>
 <DateFilter label="From Date" value={fromDate} onChange={value=>{setFromDate(value);setPage(1);}} />
 <DateFilter label="To Date" value={toDate} onChange={value=>{setToDate(value);setPage(1);}} />
 <WarrantyStatusFilter label="Supplier warranty status" value={supplierStatus} onChange={value=>{setSupplierStatus(value);setPage(1);}}/>
 <WarrantyStatusFilter label="Customer warranty status" value={customerStatus} onChange={value=>{setCustomerStatus(value);setPage(1);}}/>
 <div className="record-actions"><button type="button" onClick={resetFilters} style={{color:'#e03131'}} aria-label="Clear all filters"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.35 5.65"/><path d="M20 4v7h-7"/></svg>Reset filters</button></div>
 </div><div className="record-table"><table><thead><tr><th>No.</th>{[['id','SaleID'],['sold_at','Sale date'],['customer_name','Customer'],['total','Total']].map(([field,label])=><SortHeader key={field} field={field} label={label} sort={sort} onSort={sortBy}/>)}<th>Supplier warranty</th><th>Customer warranty</th><th>Actions</th></tr></thead><tbody>{visible.map((row,index)=><tr key={row.id}><td>{(current-1)*10+index+1}</td><td>{invoiceNumber(row.id)}</td><td>{formatDateTime(row.sold_at)}</td><td>{row.customer_name}</td><td>{money(row.total)}</td><td className={styles.warrantyCell}><WarrantyResults items={row.warranties} field="supplier_until"/></td><td className={styles.warrantyCell}><WarrantyResults items={row.warranties} field="customer_until"/></td><td className={styles.actionsCell}><div className={`record-actions ${styles.rowActions}`}><ActionIcon name="view" label="View sale details" onClick={()=>router.push(`/sales/${row.id}/details`)}/><button type="button" className="icon-action" title="View invoice" aria-label="View invoice" onClick={()=>router.push(`/sales/${row.id}`)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/></svg></button></div></td></tr>)}{!visible.length&&<tr><td colSpan="8">{loading ? 'Loading sales…' : error ? 'Unable to load sales.' : 'No matching sales found.'}</td></tr>}</tbody>
 <tfoot className={styles.salesTotal}><tr><th scope="row" colSpan={4}>Total:</th><td><output aria-label="Total for matching sales">{loading || !result ? '—' : money(result.filteredTotal)}</output></td><td colSpan={3}/></tr></tfoot>
 </table></div><TablePagination page={current} pages={pages} total={totalCount} pageSize={10} onPageChange={setPage}/></div>

 </div>;
}
