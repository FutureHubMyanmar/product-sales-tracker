'use client';
import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import fetchApi from '../../../components/fetchApi';
import ProductDetailsFields from '../../../components/ProductDetailsFields';
import ButtonIcon from '../../../components/ButtonIcon';
import styles from './product-details.module.css';

const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
export default function ProductDetailsPage(){
 const {id}=useParams();
 const [product,setProduct]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;setLoading(true);fetchApi(`${API}/products/${encodeURIComponent(id)}`).then(async response=>{const data=await response.json();if(!response.ok)throw Error(data.error||'Unable to load product');return data;}).then(data=>{if(active)setProduct(data);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[id]);
 return <div className={styles.layout}><header className={styles.header}><h1 className="workspace-page-title">Product details</h1><div className={styles.headerActions}><Link href="/products" className={styles.back}>← Back to products</Link>{!loading&&!error&&product&&product.status!=='SOLD'&&<Link href={`/products?edit=${encodeURIComponent(product.id)}`} className={styles.edit}><ButtonIcon name="edit"/>Edit product</Link>}</div></header>{loading?<div className={styles.card} role="status">Loading product...</div>:error?<div className={styles.card} role="alert">{error}</div>:product&&<ProductDetailsFields product={product}/>}</div>;
}
