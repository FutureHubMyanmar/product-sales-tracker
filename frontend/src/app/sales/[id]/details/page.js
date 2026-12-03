'use client';
import invoiceNumber from '../../invoiceNumber';

import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import fetchApi from '../../../../components/fetchApi';
import DetailsCard, {detailInput} from '../../../../components/DetailsCard';
import ButtonIcon from '../../../../components/ButtonIcon';
import {formatDateTime} from '../../../../components/dateDisplay';
import detailStyles from '../../../../components/ProductDetailsFields.module.css';
import styles from './sale-details.module.css';

const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
const money=value=>Number(value||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});

export default function SaleDetailsPage(){
 const {id}=useParams();
 const [sale,setSale]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;setLoading(true);setError('');fetchApi(`${API}/sales/${encodeURIComponent(id)}`).then(async response=>{const body=await response.json();if(!response.ok)throw Error(body.error||'Unable to load sale');return body;}).then(data=>{if(active)setSale(data);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[id]);
 return <div className={styles.page}>
  <header className={styles.header}>
   <h1 className="workspace-page-title">Sale details</h1>
   <div className={styles.actions}>
    <Link href="/sales" className={styles.back}>&larr; Back to sales</Link>
    {!loading && !error && sale && <Link className={styles.invoiceLink} href={`/sales/${sale.id}`}><ButtonIcon name="invoice"/>View invoice</Link>}
   </div>
  </header>
  {loading?<div className={detailStyles.card} role="status">Loading sale...</div>:error?<div className={detailStyles.card} role="alert">{error}</div>:sale&&<>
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
    <div className={detailStyles.layout}>
     {sale.items.map((item,index)=><DetailsCard key={`${item.product_code}-${index}`} title={item.product_name || `Product ${index+1}`} fields={[
      detailInput('Barcode', item.product_code),
      detailInput('Price', money(item.unit_price)),
     ]}/>)}
    </div>
   </section>
  </>}
 </div>;
}
