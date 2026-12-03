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
  <header className={styles.header}><div><h1>Sale details</h1><p>View sale and customer information.</p></div><Link href="/sales" className={styles.back}>&larr; Back to sales</Link></header>
  {loading?<div className={styles.card} role="status">Loading sale...</div>:error?<div className={styles.card} role="alert">{error}</div>:sale&&<section className={styles.card}>
   <dl className="product-details">{[['Sale date',date(sale.sold_at)],['Invoice',invoiceNumber(sale.id)],['Customer',sale.customer_name],['Phone',sale.customer_phone],['Address',sale.customer_address],['Total',money(sale.total)]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{show(value)}</dd></div>)}</dl>
   <h2 className={styles.itemsTitle}>Products</h2><div className={styles.productGrid}>{sale.items.map((item,index)=><article className={styles.productCard} key={`${item.product_code}-${index}`}><h3>{index+1}. {show(item.product_name)}</h3><dl><div><dt>Barcode</dt><dd>{show(item.product_code)}</dd></div><div><dt>Price</dt><dd>{money(item.unit_price)}</dd></div></dl></article>)}</div>
   <div className={styles.actions}><Link className={styles.invoiceLink} href={`/sales/${sale.id}`}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/></svg>View invoice</Link></div>
  </section>}
 </div>;
}
