'use client';

import {useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import fetchApi from '../../../components/fetchApi';
import {ActionIcon} from '../../../components/Modal';
import ButtonIcon from '../../../components/ButtonIcon';
import CustomerSearch from '../../../components/CustomerSearch';
import styles from './new-sale.module.css';
import CustomerWarrantyCalendar from './CustomerWarrantyCalendar';
import {formatCalendarDate} from '../../../components/dateDisplay';

const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
const money=value=>Number(value||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const validPrice=value=>/^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/.test(String(value));
const cents=value=>{const [whole,fraction='']=String(value).split('.');return Number(whole)*100+Number((fraction+'00').slice(0,2));};
function itemForBarcode(products, code){
 const product=products.find(item=>item.product_code===code);
 if(!product)throw Error('Barcode not found.');
 if(product.status!=='AVAILABLE')throw Error('This product is not available for sale.');
 return {id:product.id,code:product.product_code,name:product.product_name||'',price:product.sale_price == null ? '' : String(product.sale_price),supplierUntil:product.warranty_to ?? '',warrantyUntil:''};
}

export default function NewSalePage(){
 const router=useRouter(),barcodeRef=useRef(null);
 const [products,setProducts]=useState([]),[customers,setCustomers]=useState([]),[customer,setCustomer]=useState(''),[barcode,setBarcode]=useState(''),[items,setItems]=useState([]),[error,setError]=useState(''),[saving,setSaving]=useState(false),[loading,setLoading]=useState(true);
 useEffect(()=>{
  let active=true;
  const initialBarcode=new URLSearchParams(window.location.search).get('barcode');
  Promise.all(['/products','/customers'].map(async path=>{
   const response=await fetchApi(`${API}${path}`);
   if(!response.ok)throw Error('Unable to load products or customers.');
   return response.json();
  })).then(([products,customers])=>{
   if(!active)return;
   setProducts(products);
   setCustomers(customers);
   if(initialBarcode)setItems([itemForBarcode(products,initialBarcode)]);
  }).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[]);
 useEffect(()=>{let active=true;async function refreshCustomers(){try{const response=await fetchApi(`${API}/customers`);if(!response.ok)throw Error('Unable to refresh customers.');const rows=await response.json();if(active)setCustomers(rows);}catch(e){if(active)setError(e.message);}}window.addEventListener('focus',refreshCustomers);return()=>{active=false;window.removeEventListener('focus',refreshCustomers);};},[]);
 const total=items.reduce((sum,item)=>sum+(validPrice(item.price)?cents(item.price):0),0);
 function addBarcode(){
  const code=barcode.trim();
  if(!code)return;
  try{
   const item=itemForBarcode(products,code);
   if(items.some(row=>row.id===item.id))throw Error('This barcode is already in the sale.');
   setItems(current=>[...current,item]);
   setBarcode('');
   setError('');
  }catch(e){setError(e.message);}
 }
 async function save(e){e.preventDefault();setError('');if(!customer){setError('Please select a customer.');return;}if(!items.length){setError('Add at least one product.');return;}if(items.some(item=>!validPrice(item.price))){setError('Enter a valid price for every product (up to two decimal places).');return;}setSaving(true);try{const response=await fetchApi(`${API}/sales`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({customer_id:customer,items:items.map(item=>({product_code:item.code,unit_price:item.price,customer_warranty_until:item.warrantyUntil}))})});const data=await response.json();if(!response.ok)throw Error(data.error||'Unable to save sale');router.replace(`/sales/${encodeURIComponent(data.id)}?print=1`);}catch(e){setError(e.message);setSaving(false);}}
 return <div className={styles.page}><header className={styles.header}><h1 className="workspace-page-title">New sale</h1><Link href="/sales" className={styles.back}>← Back to sales</Link></header>
 <form onSubmit={save} className={`${styles.form} record-form modal-form`}>
  {loading&&<p role="status">Loading products and customers...</p>}
  <div className="sale-customer-row"><label><span>Customer <span className="required-mark" aria-hidden="true">*</span></span><CustomerSearch customers={customers} value={customer} onChange={setCustomer} disabled={loading||saving}/></label><div className={styles.newCustomer}><a className={styles.newCustomerLink} href="/customer?create=1" target="_blank" rel="noopener noreferrer" aria-label="Create a new customer (opens in a new tab)">Not in customer list? <span aria-hidden="true">?</span></a></div></div>
  <label><span>Barcode <span className="required-mark" aria-hidden="true">*</span></span><span className="sale-barcode-input"><input ref={barcodeRef} disabled={loading||saving} value={barcode} placeholder="Scan or enter barcode" onChange={e=>setBarcode(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addBarcode();}}}/><button type="button" className={`sale-new-customer ${styles.addButton}`} disabled={loading||saving} onClick={addBarcode}><ButtonIcon name="add"/>Add</button></span></label>
  {error&&<p role="alert" className="workspace-error">{error}</p>}
  <div className="record-table sale-items"><table><thead><tr><th>No.</th><th>Barcode</th><th>Product</th><th>Price</th><th>Customer warranty expiry</th><th>Total</th><th>Action</th></tr></thead><tbody>{items.map((item,index)=><tr key={item.id}><td>{index+1}</td><td>{item.code}</td><td>{item.name||'-'}</td><td><input autoFocus type="number" min="0" max="9999999999.99" step="0.01" required disabled={saving} aria-label={`Price for ${item.code}`} value={item.price} onChange={e=>setItems(current=>current.map(row=>row.id===item.id?{...row,price:e.target.value}:row))}/></td><td><CustomerWarrantyCalendar max={item.supplierUntil} disabled={saving} label={`Customer warranty expiry for ${item.code}`} value={item.warrantyUntil} onChange={value=>setItems(current=>current.map(row=>row.id===item.id?{...row,warrantyUntil:value}:row))}/>{item.supplierUntil && <div className={styles.warrantyLimit}>Supplier expiry: <time dateTime={item.supplierUntil}>{formatCalendarDate(item.supplierUntil)}</time></div>}</td><td>{validPrice(item.price)?money(cents(item.price)/100):'-'}</td><td><ActionIcon name="delete" label={`Remove ${item.code} from sale`} onClick={()=>{if(!saving)setItems(current=>current.filter(row=>row.id!==item.id));}}/></td></tr>)}{!items.length&&<tr><td colSpan="7">Scan a barcode to add a product.</td></tr>}</tbody></table></div>
  <p className="sale-grand-total">Total: <strong>{money(total/100)}</strong></p>
  <div className="record-actions"><button type="submit" className="action-primary" disabled={loading||saving}><ButtonIcon name="save"/>{saving?'Saving...':'Save & Print'}</button><Link href="/sales" className={styles.cancel} aria-disabled={saving} onClick={e=>{if(saving)e.preventDefault();}}><ButtonIcon name="cancel"/>Cancel</Link></div>
 </form></div>;
}
