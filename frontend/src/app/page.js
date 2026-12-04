'use client';
import fetchApi from '../components/fetchApi';
import SalesTable from './sales/SalesTable';
import {useEffect, useState} from 'react';
import Link from 'next/link';
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';
const periods=[{label:'Today',days:1},{label:'Last 7 days',days:7},{label:'Last 30 days',days:30}];
const myanmarDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Yangon',year:'numeric',month:'2-digit',day:'2-digit'});
function salesPeriod(now,days){
 const end=myanmarDate.format(now);
 const start=new Date(`${end}T00:00:00Z`);
 start.setUTCDate(start.getUTCDate()-days+1);
 return {start:start.toISOString().slice(0,10),end};
}
export default function Dashboard(){
 const [data,setData]=useState(null),[error,setError]=useState(''),[days,setDays]=useState(7),[now,setNow]=useState(null);
 useEffect(()=>{let active=true;setNow(new Date());Promise.all(['products','customers','categories'].map(async path=>{const r=await fetchApi(`${API}/${path}`);if(!r.ok)throw Error();return r.json();})).then(([products,customers,categories])=>{if(active)setData({products,customers,categories});}).catch(()=>{if(active)setError('Unable to load dashboard data. Please check the backend connection.');});return()=>{active=false;};},[]);
 const allSold=(data?.products||[]).filter(p=>p.status==='SOLD');
 const period=now ? salesPeriod(now,days) : null;
 const totalProducts=data?.products.length ?? 0;
 const availableProducts=data?.products.filter(p=>p.status==='AVAILABLE').length ?? 0;
 const totalCustomers=data?.customers.length ?? 0;
 const soldCustomerIds=new Set(allSold.map(p=>p.customer_id));
 const customersWithPurchases=data?.customers.filter(customer=>soldCustomerIds.has(customer.id)).length ?? 0;
 const cards=[
  {label:'Total Product',value:totalProducts,icon:'▣',tone:'rose',href:'/products',count:totalProducts,total:totalProducts,basis:'of inventory'},
  {label:'Available Product',value:availableProducts,icon:'✓',tone:'green',href:'/products',count:availableProducts,total:totalProducts,basis:'of inventory'},
  {label:'Sold Product',value:allSold.length,icon:'↗',tone:'amber',href:'/products',count:allSold.length,total:totalProducts,basis:'of inventory'},
  {label:'Customers',value:totalCustomers,icon:'♙',tone:'blue',href:'/customer',count:customersWithPurchases,total:totalCustomers,basis:'with purchases'},
 ];
 return <div className="workspace-page dashboard-page"><div className="dash-heading"><h1 className="workspace-page-title">Overview</h1><div className="dash-period dash-heading-period" role="group" aria-label="Recent sales period">{periods.map(p=><button key={p.days} type="button" aria-pressed={days===p.days} className={days===p.days?'selected':''} onClick={()=>setDays(p.days)}>{p.label}</button>)}</div></div>{error&&<p className="workspace-error" role="alert">{error}</p>}
 <div className="dash-summary">{cards.map(card=>{
  const percentage=card.total ? card.count/card.total*100 : 0;
  const progressLabel=data ? `${Math.round(percentage)}% ${card.basis}` : '—';
  return <Link href={card.href} className={`dash-stat ${card.tone}`} key={card.label}>
   <span className="dash-stat-icon" aria-hidden="true">{card.icon}</span>
   <span><strong>{error?'—':data&&now?card.value:'…'}</strong><small>{card.label}</small></span>
   <span className="dash-stat-progress">
    <progress aria-label={`${card.label} ${card.basis}`} max={100} value={percentage} aria-hidden={!data}/>
    <small>{progressLabel}</small>
   </span>
  </Link>;
 })}</div>
 <div className="dash-grid"><section className="dash-panel recent-panel">
  <div className="dash-panel-title"><h2>Recent sales</h2><Link href="/sales">View all sales</Link></div>
  {period&&<SalesTable key={days} periodStart={period.start} periodEnd={period.end}/>}
 </section>
 <section className="dash-panel overview-panel"><div className="dash-panel-title"><div><h2>Inventory overview</h2><p>Current product status</p></div></div><div className="overview-row"><span>Available products</span><strong>{data?data.products.filter(p=>p.status==='AVAILABLE').length:'—'}</strong></div><div className="overview-row"><span>Sold products</span><strong>{data?allSold.length:'—'}</strong></div><div className="overview-row"><span>Product categories</span><strong>{data?data.categories.length:'—'}</strong></div><Link className="overview-link" href="/products">Manage inventory →</Link></section></div></div>;
}
