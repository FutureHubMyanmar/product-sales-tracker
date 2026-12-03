'use client';
import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import fetchApi from '../../../components/fetchApi';
import styles from './product-details.module.css';

const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
const show=value=>value == null || value === '' ? '-' : value;
const price=value=>value == null || value === '' ? '-' : Number(value).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const date=value=>value && !Number.isNaN(new Date(value).getTime()) ? new Date(value).toLocaleDateString('en-US',{month:'numeric',day:'numeric',year:'numeric'}) : '-';
export default function ProductDetailsPage(){
 const {id}=useParams();
 const [product,setProduct]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;setLoading(true);fetchApi(`${API}/products/${encodeURIComponent(id)}`).then(async response=>{const data=await response.json();if(!response.ok)throw Error(data.error||'Unable to load product');return data;}).then(data=>{if(active)setProduct(data);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[id]);
 const fields=product ? [['Category',product.category],['Product model',product.model_name],['Supplier',product.supplier_name],['Code / barcode',product.product_code],['Product name',product.product_name],['Purchase Price',price(product.purchase_price)],['Sale Price',price(product.sale_price)],['Start Sale Date',date(product.warranty_from)],['Supplier warranty expiry',date(product.warranty_to)],['Status',product.status==='SOLD'?'Sold':'Available'],['Customer',product.customer_name],['Sale Date',date(product.sold_date)],['Remark',product.remark]] : [];
 return <div className={styles.page}><header className={styles.header}><div><h1>Product details</h1><p>View product and sales information.</p></div><Link href="/products" className={styles.back}>← Back to products</Link></header>{loading?<div className={styles.card} role="status">Loading product...</div>:error?<div className={styles.card} role="alert">{error}</div>:<section className={styles.card}><dl className="product-details">{fields.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{label==='Status'?<span className={`product-status ${product.status==='SOLD'?'is-sold':'is-available'}`}>{value}</span>:show(value)}</dd></div>)}</dl></section>}</div>;
}
