'use client';

import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import fetchApi from '../../../../components/fetchApi';
import styles from './sale-details.module.css';

const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
const invoiceNumber=id=>`INV-${String(id).padStart(6,'0')}`;
const money=value=>Number(value||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const show=value=>value == null || value === '' ? '-' : value;
const date=value=>{const d=new Date(value);return Number.isNaN(d.getTime())?'-':d.toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'});};

export default function SaleDetailsPage(){
 const {id}=useParams();
 const [sale,setSale]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;setLoading(true);setError('');fetchApi(`${API}/sales/${encodeURIComponent(id)}`).then(async response=>{const body=await response.json();if(!response.ok)throw Error(body.error||'Unable to load sale');return body;}).then(data=>{if(active)setSale(data);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[id]);
 return <div className={styles.page}>
  <header className={styles.header}><div><p className={styles.eyebrow}>Sales</p><h1>Sale details</h1></div><Link href="/sales" className={styles.back}>← Back to sales</Link></header>
  {loading?<div className={styles.card} role="status">Loading sale...</div>:error?<div className={styles.card} role="alert">{error}</div>:sale&&<div className={styles.card}>
   <div className={styles.documentHeader}><div><p className={styles.label}>Sales document</p><h2>Sale details</h2></div><div className={styles.company}>PRODUCT HUB</div></div>
   <div className={styles.documentInfo}><div className={styles.billTo}><p className={styles.label}>Bill to</p><strong>{show(sale.customer_name)}</strong>{sale.customer_phone&&<p>{sale.customer_phone}</p>}{sale.customer_address&&<p>{sale.customer_address}</p>}</div><div className={styles.documentMeta}><p><span>Invoice #</span><strong>{invoiceNumber(sale.id)}</strong></p><p><span>Sale date</span><strong>{date(sale.sold_at)}</strong></p>{sale.supplier_name&&<p><span>Supplier</span><strong>{sale.supplier_name}</strong></p>}</div></div>
   <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>Product</th><th>Barcode</th><th>Quantity</th><th>Price</th><th>Amount</th></tr></thead><tbody>{sale.items.map((item,index)=><tr key={`${item.product_code}-${index}`}><td>{show(item.product_name)}</td><td>{show(item.product_code)}</td><td>1</td><td>{money(item.unit_price)}</td><td>{money(item.unit_price)}</td></tr>)}</tbody></table></div>
   <div className={styles.documentFooter}><Link className={styles.invoiceLink} href={`/sales/${sale.id}`}>View invoice</Link><div className={styles.amounts}><span>Total</span><strong>{money(sale.total)}</strong></div></div>
  </div>}
 </div>;
}
