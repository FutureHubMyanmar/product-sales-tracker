'use client';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import ButtonIcon from '../../components/ButtonIcon';
import invoiceNumber from './invoiceNumber';
import SalesTable from './SalesTable';

export default function SalesPage(){
 const [notice,setNotice]=useState('');
 const router=useRouter();
 useEffect(()=>{
  const url=new URL(window.location.href);
  const saved=url.searchParams.get('saved');
  if(saved&&/^\d+$/.test(saved)){
   setNotice(`Sale ${invoiceNumber(saved)} saved successfully.`);
   url.searchParams.delete('saved');
   window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);
  }
 },[]);
 return <div className="workspace-page">
  <h1 className="workspace-page-title">Sales</h1>
  {notice&&<div className="workspace-success dismissible-error" role="status"><span>{notice}</span><button type="button" aria-label="Dismiss success message" onClick={()=>setNotice('')}>&times;</button></div>}
  <div className="record-actions page-create"><button type="button" className="action-primary" onClick={()=>router.push('/sales/new')}><ButtonIcon name="add"/>New sale</button></div>
  <SalesTable/>
 </div>;
}
