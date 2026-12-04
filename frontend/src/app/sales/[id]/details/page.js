'use client';
import invoiceNumber from '../../invoiceNumber';

import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import fetchApi from '../../../../components/fetchApi';
import DetailsCard, {detailInput} from '../../../../components/DetailsCard';
import ButtonIcon from '../../../../components/ButtonIcon';
import {formatDateTime} from '../../../../components/dateDisplay';
import WarrantyStatus, {getWarrantyStatus} from '../../WarrantyStatus';
import salesTableStyles from '../../sale-warranty.module.css';
import detailStyles from '../../../../components/ProductDetailsFields.module.css';
import styles from './sale-details.module.css';

const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
const money=value=>Number(value||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const warrantyStatuses=['Active','Expiring soon','Expires today','Expired','Not recorded'];

function WarrantyStatusFilter({label,value,onChange}){
 return <label className="table-filter">{label}
  <select value={value} onChange={event=>onChange(event.target.value)}>
   <option value="">All statuses</option>
   {warrantyStatuses.map(status=><option key={status}>{status}</option>)}
  </select>
 </label>;
}

function ProductSearchFilter({label,placeholder,value,onChange}){
 return <label className="table-filter">{label}
  <span className="search-input">
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/>
   </svg>
   <input type="search" placeholder={placeholder} value={value} onChange={event=>onChange(event.target.value)}/>
  </span>
 </label>;
}

export default function SaleDetailsPage(){
 const {id}=useParams();
 const [sale,setSale]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const [productFilter,setProductFilter]=useState('');
 const [barcodeFilter,setBarcodeFilter]=useState('');
 const [supplierStatus,setSupplierStatus]=useState('');
 const [customerStatus,setCustomerStatus]=useState('');
 useEffect(()=>{let active=true;setLoading(true);setError('');fetchApi(`${API}/sales/${encodeURIComponent(id)}`).then(async response=>{const body=await response.json();if(!response.ok)throw Error(body.error||'Unable to load sale');return body;}).then(data=>{if(active)setSale(data);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[id]);
 const productQuery=productFilter.trim().toLowerCase();
 const barcodeQuery=barcodeFilter.trim().toLowerCase();
 const products=(sale?.items ?? []).filter(item=>
  (item.product_name ?? '').toLowerCase().includes(productQuery) &&
  (item.product_code ?? '').toLowerCase().includes(barcodeQuery) &&
  (!supplierStatus || getWarrantyStatus(item.supplier_warranty_until)===supplierStatus) &&
  (!customerStatus || getWarrantyStatus(item.customer_warranty_until)===customerStatus)
 );
 const priceTotalCents=products.reduce((sum,item)=>sum+Math.round(Number(item.unit_price)*100),0);
 function resetFilters(){
  setProductFilter('');
  setBarcodeFilter('');
  setSupplierStatus('');
  setCustomerStatus('');
 }
 return <div className={styles.page}>
  <header className={styles.header}>
   <h1 className="workspace-page-title">Sale details</h1>
   <div className={styles.actions}>
    <Link href="/sales" className={styles.back}>&larr; Back to sales</Link>
    {!loading && !error && sale && <Link className={styles.invoiceLink} href={`/sales/${sale.id}`}><ButtonIcon name="invoice"/>View invoice</Link>}
   </div>
  </header>
  {loading?<div className={`${detailStyles.card} ${styles.loading}`}>
   <span role="status">Loading sale details…</span>
   <progress aria-label="Loading sale details"/>
  </div>:error?<div className={detailStyles.card} role="alert">{error}</div>:sale&&<>
   <div className={detailStyles.layout}>
    <DetailsCard title="Sale overview" fields={[
     detailInput('SaleID', invoiceNumber(sale.id)),
     detailInput('Total', money(sale.total)),
     detailInput('Sale date', formatDateTime(sale.sold_at), true),
    ]}/>
    <DetailsCard title="Customer information" fields={[
     detailInput('Customer', sale.customer_name),
     detailInput('Phone', sale.customer_phone),
     detailInput('Address', sale.customer_address, true),
    ]}/>
   </div>
   <section className={styles.products}>
    <h2>Products</h2>
    <div className={`table-panel ${styles.productTable}`}>
     <div className="table-toolbar">
      <ProductSearchFilter label="Product name" placeholder="Search by name" value={productFilter} onChange={setProductFilter}/>
      <ProductSearchFilter label="Barcode" placeholder="Search by barcode" value={barcodeFilter} onChange={setBarcodeFilter}/>
      <WarrantyStatusFilter label="Supplier warranty status" value={supplierStatus} onChange={setSupplierStatus}/>
      <WarrantyStatusFilter label="Customer warranty status" value={customerStatus} onChange={setCustomerStatus}/>
      <div className="record-actions">
       <button type="button" style={{color:'#e03131'}} aria-label="Clear all filters" onClick={resetFilters}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.35 5.65"/><path d="M20 4v7h-7"/></svg>
        Reset filters
       </button>
      </div>
     </div>
     <div className="record-table">
     <table aria-label="Sale products">
      <thead><tr>
       <th scope="col">No.</th>
       <th scope="col">Product</th>
       <th scope="col">Barcode</th>
       <th scope="col">Price</th>
       <th scope="col">Supplier warranty</th>
       <th scope="col">Customer warranty</th>
      </tr></thead>
      <tbody>{products.map((item,index)=><tr key={item.product_code}>
       <td>{index+1}</td>
       <td>{item.product_name || '-'}</td>
       <td>{item.product_code}</td>
       <td>{money(item.unit_price)}</td>
       <td><WarrantyStatus expiry={item.supplier_warranty_until}/></td>
       <td><WarrantyStatus expiry={item.customer_warranty_until} supplierExpiry={item.supplier_warranty_until}/></td>
      </tr>)}
       {!products.length&&<tr><td colSpan={6}>No matching products found.</td></tr>}
      </tbody>
      <tfoot className={salesTableStyles.salesTotal}>
       <tr>
        <th scope="row" colSpan={3}>Price Total:</th>
        <td><output aria-label="Price total for matching products">{money(priceTotalCents/100)}</output></td>
        <td colSpan={2}/>
       </tr>
      </tfoot>
     </table>
     </div>
    </div>
   </section>
  </>}
 </div>;
}
