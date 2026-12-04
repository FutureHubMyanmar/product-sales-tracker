'use client';
import invoiceNumber from '../invoiceNumber';

import {useEffect,useRef,useState} from 'react';
import {useParams,useRouter} from 'next/navigation';
import Link from 'next/link';
import fetchApi from '../../../components/fetchApi';
import styles from './invoice.module.css';

const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
const money=value=>Number(value||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const date=value=>{const d=new Date(value);return Number.isNaN(d.getTime())?'-':d.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});};
async function waitForLogo(logo){
 if(logo)await logo.decode().catch(()=>{});
}

export default function InvoicePage(){
 const {id}=useParams();
 const router=useRouter();
 const logoRef=useRef(null);
 const [invoice,setInvoice]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;setLoading(true);setError('');fetchApi(`${API}/sales/${encodeURIComponent(id)}`).then(async response=>{const body=await response.json();if(!response.ok)throw Error(body.error||'Unable to load invoice');return body;}).then(data=>{if(active)setInvoice(data);}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[id]);
 useEffect(()=>{
  if(!invoice||loading)return;
  const url=new URL(window.location.href);
  if(url.searchParams.get('print')!=='1')return;
  let active=true;
  const afterPrint=()=>router.replace(`/sales?saved=${encodeURIComponent(id)}`);
  waitForLogo(logoRef.current).then(()=>{
   if(!active)return;
   url.searchParams.delete('print');
   window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);
   window.addEventListener('afterprint',afterPrint,{once:true});
   window.print();
  });
  return()=>{active=false;window.removeEventListener('afterprint',afterPrint);};
 },[invoice,loading,id,router]);
 return <div className={styles.page}>
  <div className={styles.toolbar}><Link href="/sales" className={styles.back}>← Back to sales</Link>{invoice&&<button type="button" className={styles.print} onClick={async()=>{await waitForLogo(logoRef.current);window.print();}}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4V9h16v9h-2"/><path d="M6 14h12v7H6zM17 11h.01"/></svg>Print invoice</button>}</div>
  {loading?<div className={styles.message} role="status">Loading invoice...</div>:error?<div className={styles.message} role="alert">{error}</div>:invoice&&<article id="printable-area" className={styles.sheet}>
   <header className={styles.header}><div className={styles.brand}><span>PRODUCT HUB</span><img ref={logoRef} src="/shop-logo.png" width="90" height="90" alt="ဖိုးသာလှ CCTV and GPS logo" /></div><div className={styles.invoiceHeading}><h1>INVOICE</h1><div className={styles.invoiceInfo}><p><span>Invoice no.</span><strong>{invoiceNumber(invoice.id)}</strong></p><p><span>Sale date</span><strong>{date(invoice.sold_at)}</strong></p></div></div></header>
   <div className={styles.metadata}><div className={styles.billTo}><p className={styles.caption}>Billed to</p><strong>{invoice.customer_name}</strong>{invoice.customer_phone&&<p>{invoice.customer_phone}</p>}{invoice.customer_address&&<p>{invoice.customer_address}</p>}</div></div>
   <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>No.</th><th>Item</th><th>Qty</th><th>Unit price</th><th>Total</th></tr></thead><tbody>{invoice.items.map((item,index)=><tr key={`${item.product_code}-${index}`}><td>{index+1}</td><td><strong>{item.product_name||'Product'}</strong><span>{item.product_code}</span></td><td>1</td><td>{money(item.unit_price)}</td><td>{money(item.unit_price)}</td></tr>)}</tbody></table></div>
   <div className={styles.summary}><div><span>Subtotal</span><span>{money(invoice.total)}</span></div><div className={styles.total}><strong>Total</strong><strong>{money(invoice.total)}</strong></div></div>
   <footer className={styles.shopFooter}><strong>🎥 ဖိုးသာလှ - CCTV &amp; Security Accessories</strong><p>ထိပ်တန်း Brand စုံ CCTV ကင်မရာများနှင့် ကွန်ရက်ပစ္စည်းများ လက်လီ/လက်ကား ရရှိနိုင်ပါသည်။</p><p>📍 အမှတ် (၁၆)၊ ၁၀၇ လမ်း၊ မင်္ဂလာတောင်ညွန့်၊ ရန်ကုန်။</p><p>📞 09425008284 | 09678128536 | 09685700673</p></footer>
  </article>}
 </div>;
}
