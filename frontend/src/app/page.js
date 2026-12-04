'use client';
import fetchApi from '../components/fetchApi';
import SalesTable from './sales/SalesTable';
import {useEffect, useState} from 'react';
import Link from 'next/link';
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';
const periods=[{label:'Today',days:1},{label:'Last 7 days',days:7},{label:'Last 30 days',days:30}];
const myanmarDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Yangon',year:'numeric',month:'2-digit',day:'2-digit'});
const amountFormat=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const quantityFormat=new Intl.NumberFormat('en-US');
const monthFormat=new Intl.DateTimeFormat('en-US',{month:'short',timeZone:'UTC'});
function MonthlyChart({monthEnd, monthlySales, yearControl}) {
 const salesByMonth=new Map(monthlySales.map(month=>[month.month,month]));
 const year=monthEnd.slice(0,4);
 const months=Array.from({length:Number(monthEnd.slice(5,7))},(_,index)=>{
  const month=`${year}-${String(index+1).padStart(2,'0')}`;
  const label=monthFormat.format(new Date(`${month}-01T00:00:00Z`));
  return {month,label,amount:0,quantity:0,...salesByMonth.get(month)};
 });
 const metrics=[
  {key:'amount',label:'Sales amount',format:amountFormat},
  {key:'quantity',label:'Quantity sold',format:quantityFormat},
 ].map(metric=>({...metric,peak:Math.max(0,...months.map(month=>Number(month[metric.key])))}));
 return <section className="dash-panel monthly-chart">
  <div className="dash-panel-title"><h2>Monthly sales in {year}</h2>{yearControl}</div>
  <div className="monthly-chart-legend">{metrics.map(({key,label,format,peak})=>
   <span key={key}><i className={key} aria-hidden="true"/>{label} (0–{format.format(peak || 1)})</span>
  )}</div>
  <div className="monthly-chart-plot">
   <div className="monthly-chart-scale" aria-label="Percentage of each measure's highest month">
    {[100,75,50,25,0].map(percent=><span key={percent}>{percent}%</span>)}
   </div>
   <ol className="monthly-chart-bars" aria-label="Monthly sales amount and quantity sold">{months.map(month=>
   <li key={month.month}>
    <span className="monthly-chart-value">{month.label}. {metrics.map(({key,label,format})=>`${label} ${format.format(month[key])}`).join(', ')}</span>
    {metrics.map(({key,label,format,peak})=>
     <span key={key} className={`monthly-chart-bar ${key}`} style={{height:`${Number(month[key])/(peak || 1)*100}%`}}
      title={`${month.label} · ${label} · ${format.format(month[key])}`} aria-hidden="true">
      {Number(month[key])>0&&<span className="monthly-chart-number">{format.format(month[key])}</span>}
     </span>
    )}
    <span className="monthly-chart-month" aria-hidden="true">{month.label}</span>
   </li>
   )}</ol>
  </div>
 </section>;
}
function salesPeriod(now,days){
 const end=myanmarDate.format(now);
 const start=new Date(`${end}T00:00:00Z`);
 start.setUTCDate(start.getUTCDate()-days+1);
 return {start:start.toISOString().slice(0,10),end};
}
export default function Dashboard(){
 const [data,setData]=useState(null),[error,setError]=useState(''),[days,setDays]=useState(7),[now,setNow]=useState(null);
 const [monthlySales,setMonthlySales]=useState(null),[monthlyError,setMonthlyError]=useState(false);
 const [selectedYear,setSelectedYear]=useState('');
 const today=now ? myanmarDate.format(now) : '';
 const firstYear=2026;
 const currentYear=today ? String(Math.max(firstYear,Number(today.slice(0,4)))) : '';
 const year=selectedYear || currentYear;
 const monthEnd=today ? `${year}-12-31` : '';
 const lastYear=Math.max(2027,Number(currentYear));
 const yearOptions=today ? Array.from({length:lastYear-firstYear+1},(_,index)=>String(lastYear-index)) : [];
 useEffect(()=>{
  if(!monthEnd)return;
  let active=true;
  const query=new URLSearchParams({page:'1',from:`${monthEnd.slice(0,4)}-01-01`,to:monthEnd,includeQuantity:'true'});
  fetchApi(`${API}/sales?${query}`).then(async response=>{
   if(!response.ok)throw Error();
   const summary=await response.json();
   if(!Array.isArray(summary.monthlySales))throw Error();
   if(active)setMonthlySales(summary.monthlySales);
  }).catch(()=>{if(active)setMonthlyError(true);});
  return()=>{active=false;};
 },[monthEnd]);
 useEffect(()=>{let active=true;setNow(new Date());Promise.all(['products','customers'].map(async path=>{const r=await fetchApi(`${API}/${path}`);if(!r.ok)throw Error();return r.json();})).then(([products,customers])=>{if(active)setData({products,customers});}).catch(()=>{if(active)setError('Unable to load dashboard data. Please check the backend connection.');});return()=>{active=false;};},[]);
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
 })}
 </div>
 {today&&<MonthlyChart monthEnd={monthEnd} monthlySales={monthlySales ?? []} yearControl={
  <label className="monthly-chart-year">Filter by year
   <select value={year} onChange={event=>{
    setMonthlySales(null);
    setMonthlyError(false);
    setSelectedYear(event.target.value);
   }}>{yearOptions.map(option=><option key={option}>{option}</option>)}</select>
   {monthlyError&&<span role="alert">Unable to load monthly sales.</span>}
   {!monthlySales&&!monthlyError&&<span role="status">Loading…</span>}
  </label>
 }/>}
 <div className="dash-grid"><section className="dash-panel recent-panel">
  <div className="dash-panel-title"><h2>Recent sales</h2><Link href="/sales">View all sales</Link></div>
  {period&&<SalesTable key={days} periodStart={period.start} periodEnd={period.end} rowLimit={5}/>}
 </section>
 </div></div>;
}
