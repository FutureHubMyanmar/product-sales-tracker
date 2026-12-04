'use client';
import invoiceNumber from '../../invoiceNumber';

import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import fetchApi from '../../../../components/fetchApi';
import DetailsCard, {detailInput} from '../../../../components/DetailsCard';
import ButtonIcon from '../../../../components/ButtonIcon';
import {formatDate,formatDateTime} from '../../../../components/dateDisplay';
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
    <div className={`table-panel ${styles.productTable}`}>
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
      <tbody>{sale.items.map((item,index)=><tr key={`${item.product_code}-${index}`}>
       <td>{index+1}</td>
       <td>{item.product_name || '-'}</td>
       <td>{item.product_code}</td>
       <td>{money(item.unit_price)}</td>
       <td>{formatDate(item.supplier_warranty_until)}</td>
       <td>{formatDate(item.customer_warranty_until)}</td>
      </tr>)}</tbody>
     </table>
     </div>
    </div>
   </section>
  </>}
 </div>;
}
