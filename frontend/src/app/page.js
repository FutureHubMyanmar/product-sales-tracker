'use client';
import fetchApi from '../components/fetchApi';
import {formatDate} from '../components/dateDisplay';
import {useEffect, useState} from 'react';
import Link from 'next/link';
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';
const colors=['#7042ad','#53a9e8','#ee708a','#efa950','#56af98'];
const periods=[{label:'Today',days:1},{label:'Last 7 days',days:7},{label:'Last 30 days',days:30}];
function dayKey(date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
export default function Dashboard(){
 const [data,setData]=useState(null),[error,setError]=useState(''),[days,setDays]=useState(7),[now,setNow]=useState(null);
 useEffect(()=>{let active=true;setNow(new Date());Promise.all(['products','customers','categories'].map(async path=>{const r=await fetchApi(`${API}/${path}`);if(!r.ok)throw Error();return r.json();})).then(([products,customers,categories])=>{if(active)setData({products,customers,categories});}).catch(()=>{if(active)setError('Unable to load dashboard data. Please check the backend connection.');});return()=>{active=false;};},[]);
 const allSold=(data?.products||[]).filter(p=>p.status==='SOLD');
 const sold=allSold;
 const buckets=now?Array.from({length:days},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(days-1-i));return {key:dayKey(d),label:d.toLocaleDateString(undefined,{month:'short',day:'numeric'}),count:0};}):[];
 const counts=new Map(buckets.map(b=>[b.key,b]));sold.forEach(p=>{if(p.sold_date){const d=new Date(p.sold_date);if(!Number.isNaN(d.getTime())){const b=counts.get(dayKey(d));if(b)b.count++;}}});
 const periodSales=buckets.reduce((n,b)=>n+b.count,0),max=Math.max(1,...buckets.map(b=>b.count));
 const categoryCounts={};sold.forEach(p=>{const category=p.category||'Uncategorized';categoryCounts[category]=(categoryCounts[category]||0)+1;});
 const categories=Object.entries(categoryCounts).sort((a,b)=>b[1]-a[1]);const leading=categories.slice(0,4);if(categories.length>4)leading.push(['Other',categories.slice(4).reduce((sum,item)=>sum+item[1],0)]);
 let angle=0;const segments=leading.map((entry,i)=>{const start=angle;angle+=entry[1]/sold.length*100;return `${colors[i]} ${start}% ${angle}%`;});
 const recent=sold.filter(p=>p.sold_date && !Number.isNaN(new Date(p.sold_date).getTime()) && counts.has(dayKey(new Date(p.sold_date)))).sort((a,b)=>new Date(b.sold_date||0)-new Date(a.sold_date||0)).slice(0,6);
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
 <div className="dash-grid"><section className="dash-panel recent-panel"><div className="dash-panel-title"><div><h2>Recent sales</h2><p>Products marked as sold in the selected period</p></div><Link href="/products">View products</Link></div><div className="dash-table-wrap"><table><thead><tr><th>Product</th><th>Code</th><th>Customer</th><th>Sale Date</th><th>Status</th></tr></thead><tbody>{recent.map(p=><tr key={p.id}><td>{p.product_name||'-'}</td><td>{p.product_code}</td><td>{p.customer_name||'-'}</td><td>{p.sold_date?formatDate(p.sold_date):'—'}</td><td><span className="dash-badge">Sold</span></td></tr>)}</tbody></table></div>{!recent.length&&<p className="dash-empty">{error?'Data unavailable.':data?'No sales in this period.':'Loading…'}</p>}</section>
 <section className="dash-panel overview-panel"><div className="dash-panel-title"><div><h2>Inventory overview</h2><p>Current product status</p></div></div><div className="overview-row"><span>Available products</span><strong>{data?data.products.filter(p=>p.status==='AVAILABLE').length:'—'}</strong></div><div className="overview-row"><span>Sold products</span><strong>{data?sold.length:'—'}</strong></div><div className="overview-row"><span>Product categories</span><strong>{data?data.categories.length:'—'}</strong></div><Link className="overview-link" href="/products">Manage inventory →</Link></section></div><p className="dash-footnote">Sales reflect products currently marked as sold. Changing a product back to available removes it from these totals.</p></div>;
}
