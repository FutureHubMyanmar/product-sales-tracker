'use client';
import DeleteConfirmation from './DeleteConfirmation';
import fetchApi from './fetchApi';
import { useEffect, useRef, useState } from 'react';
import TablePagination from './TablePagination';
import {Modal, ActionIcon} from './Modal';
import {useTableSort, SortHeader} from './TableSort';
import ButtonIcon from './ButtonIcon';
function parseCsv(text) {
  const rows = []; let row = [], field = '', quoted = false, line = 1, rowLine = 1;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i+1] === '"') { field += '"'; i++; } else if (c === '"') quoted = false; else { field += c; if (c === '\n' || (c === '\r' && text[i+1] !== '\n')) line++; } }
    else if (c === '"' && field === '') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i+1] === '\n') i++; row.push(field); if (row.some(v => v.trim())) rows.push({ values: row, line: rowLine }); row = []; field = ''; line++; rowLine = line; }
    else field += c;
  }
  if (quoted) throw new Error('CSV has an unclosed quoted field.');
  row.push(field); if (row.some(v => v.trim())) rows.push({ values: row, line: rowLine });
  return rows;
}
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';
export default function RecordsPage({ title, endpoint, fields }) {
  const isProductModelList=endpoint==='product-models';
  const [categorySearch,setCategorySearch]=useState('');
  const empty = {...Object.fromEntries(fields.map(f => [f.name, f.default || ''])), ...(endpoint === 'users' ? {password:''} : {})};
  const [form,setForm]=useState(empty), [items,setItems]=useState([]), [editing,setEditing]=useState(null), [error,setError]=useState(''), [search,setSearch]=useState(''), [page,setPage]=useState(1), [open,setOpen]=useState(false), [phoneSearch,setPhoneSearch]=useState(''), [importing,setImporting]=useState(false), [notice,setNotice]=useState('');
  const fileRef=useRef(null), editLinkHandled=useRef(false), createLinkHandled=useRef(false);
  const saveInProgress=useRef(false);
  const [saving,setSaving]=useState(false);
  const [roles,setRoles]=useState([]), [categories,setCategories]=useState([]);
  const [pendingDelete,setPendingDelete]=useState(null);
  async function load(){try{const r=await fetchApi(`${API}/${endpoint}`); if(!r.ok) throw Error('Unable to load records'); const rows=await r.json();setItems(rows);if(endpoint==='customers'&&!createLinkHandled.current){createLinkHandled.current=true;const url=new URL(window.location.href);if(url.searchParams.get('create')==='1'){url.searchParams.delete('create');window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);setForm(empty);setEditing(null);setError('');setOpen(true);}}if(endpoint==='suppliers'&&!editLinkHandled.current){editLinkHandled.current=true;const url=new URL(window.location.href);const editId=url.searchParams.get('edit');if(editId){const row=rows.find(item=>String(item.id)===editId);url.searchParams.delete('edit');window.history.replaceState(window.history.state,'',url.pathname+url.search+url.hash);if(row){setEditing(row.id);setForm(Object.fromEntries(fields.map(f=>[f.name,row[f.name]??''])));setOpen(true);}else setError('Supplier not found.');}}}catch(e){setError(e.message);}}
  useEffect(()=>{load();if(endpoint==='product-models') fetchApi(`${API}/categories`).then(r=>{if(!r.ok)throw Error('Unable to load categories');return r.json();}).then(setCategories).catch(e=>setError(e.message));if(endpoint==='users') fetchApi(`${API}/roles`).then(r=>{if(!r.ok)throw Error('Unable to load roles');return r.json();}).then(setRoles).catch(e=>setError(e.message));},[]);
  async function submit(e){
    e.preventDefault();
    if(saveInProgress.current)return;
    saveInProgress.current=true;
    setSaving(true);
    setError('');
    try{
      const response=await fetchApi(`${API}/${endpoint}${editing?`/${editing}`:''}`,{method:editing?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
      const record=await response.json();
      if(!response.ok)throw Error(record.error);
      setEditing(null);
      setForm(empty);
      setOpen(false);
      await load();
    }catch(error){
      setError(error.message);
    }finally{
      saveInProgress.current=false;
      setSaving(false);
    }
  }
  async function remove(row){setError('');const r=await fetchApi(`${API}/${endpoint}/${row.id}`,{method:'DELETE'});const d=await r.json();if(!r.ok)throw Error(d.error||'Unable to delete this record.');if(editing===row.id){setEditing(null);setForm(empty);}await load();}
  function downloadTemplate() {
    const url=URL.createObjectURL(new Blob(['\ufeffname,phone,address\r\n'],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a'); link.href=url; link.download='customer-import-template.csv'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function downloadCustomers() {
    const rows=[['name','phone','address'],...items.map(({name,phone,address})=>[name,phone,address])];
    const csv=rows.map(row=>row.map(value=>{let text=String(value??'');if(/^[\s\u0000-\u001f]*[=+@-]/.test(text)) text="'"+text;return '"'+text.replaceAll('"','""')+'"';}).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='customer-list.csv';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function importCustomers(event) {
    const file=event.target.files?.[0]; event.target.value=''; if(!file) return;
    setError(''); setNotice(''); setImporting(true); let imported=0;
    try {
      const signature = new Uint8Array(await file.slice(0, 4).arrayBuffer());
      if (signature[0] === 0x50 && signature[1] === 0x4b && signature[2] === 0x03 && signature[3] === 0x04) throw new Error('Excel files are not supported. Save the file as CSV UTF-8 and import the CSV file.');
      const rows=parseCsv(await file.text());
      if(!rows.length) throw new Error('The CSV file is empty.');
      const headers=rows[0].values.map(h=>h.trim().toLowerCase());
      const name=headers.indexOf('name'), phone=headers.indexOf('phone'), address=headers.indexOf('address');
      if(name<0) throw new Error('Name column is required.');
      const data=rows.slice(1);
      if(!data.length) throw new Error('The CSV has no customer rows.');
      const missingName=data.find(row=>!row.values[name]?.trim());
      if(missingName) throw new Error(`Row ${missingName.line}: Name is required. No rows were imported.`);
      const existingResponse=await fetchApi(`${API}/customers`);
      if(!existingResponse.ok) throw new Error('Unable to check existing customers.');
      const existing=await existingResponse.json();
      const customerKey=(customerName,customerPhone)=>JSON.stringify([customerName.trim().toLowerCase(),customerPhone.trim()]);
      const seen=new Set(existing.map(customer=>customerKey(customer.name,customer.phone||'')));
      for(const entry of data) {
        const key=customerKey(entry.values[name],phone<0?'':(entry.values[phone]||''));
        if(seen.has(key)) throw new Error(`Row ${entry.line}: A customer with the same name and phone already exists or is repeated in this file. No rows were imported.`);
        seen.add(key);
      }
      for(const entry of data) {
        const row=entry.values;
        const res=await fetchApi(`${API}/customers`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:row[name].trim(),phone:phone<0?'':(row[phone]||'').trim(),address:address<0?'':(row[address]||'').trim()})});
        if(!res.ok) { const body=await res.json(); throw new Error(body.error||'Import failed'); }
        imported++;
      }
      setNotice(`Import successful. ${imported} customer${imported === 1 ? '' : 's'} imported.`); setPage(1);
    } catch(e) { setError(`${e.message}${imported ? ` ${imported} customer(s) were imported before the error.` : ''}`); }
    finally { await load(); setImporting(false); }
  }
  const modelQuery=search.trim().toLowerCase();
  const categoryQuery=categorySearch.trim().toLowerCase();
  const filtered=items.filter(row=>{
    if(isProductModelList){
      return (row.name ?? '').toLowerCase().includes(modelQuery)
        && (row.category_name ?? '').toLowerCase().includes(categoryQuery);
    }
    return fields.some(f=>String((f.name==='role_id'?row.role:row[f.name])||'').toLowerCase().includes(search.toLowerCase()))
      && (!['customers','suppliers'].includes(endpoint) || String(row.phone||'').toLowerCase().includes(phoneSearch.trim().toLowerCase()));
  });
  const {sorted,sort,toggleSort}=useTableSort(filtered);
  const pages=Math.max(1,Math.ceil(filtered.length/10)), current=Math.min(page,pages), visible=sorted.slice((current-1)*10,current*10);
  const sortBy=field=>{toggleSort(field);setPage(1);};
  return <div className="workspace-page">{pendingDelete&&<DeleteConfirmation name={pendingDelete.name} onCancel={()=>setPendingDelete(null)} onConfirm={()=>remove(pendingDelete)}/>}<h1 className="workspace-page-title">{title}</h1>{error && <div role="alert" className="workspace-error dismissible-error"><span>{error}</span><button type="button" aria-label="Dismiss error message" onClick={()=>setError('')}>&times;</button></div>}{notice && <div role="status" className="workspace-success"><span>{notice}</span><button type="button" aria-label="Dismiss success message" onClick={()=>setNotice('')}>&times;</button></div>}<div className="record-actions page-create">{endpoint === 'customers' && <><button type="button" onClick={downloadTemplate}><ButtonIcon name="download"/>CSV template</button><input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={importCustomers}/><button type="button" disabled={importing} onClick={()=>fileRef.current?.click()}><ButtonIcon name="upload"/>{importing ? 'Importing...' : 'Import CSV'}</button><button type="button" onClick={downloadCustomers} disabled={!items.length}><ButtonIcon name="download"/>Customer list</button></>}<button className="action-primary" onClick={()=>{setForm(empty);setEditing(null);setError('');setOpen(true);}}><ButtonIcon name="add"/>Add {title}</button></div>{open && <Modal title={`${editing?'Edit':'Add'} ${title}`} onClose={()=>{setOpen(false);setError('');}}>{error && <p role="alert" className="workspace-error">{error}</p>}<form className="record-form modal-form" onSubmit={submit}>{fields.map(f=><label key={f.name}><span>{f.label}{(f.required || (endpoint==='users' && f.name==='role_id')) && <span className="required-mark" aria-hidden="true"> *</span>}</span>{f.name==='category_id' && endpoint==='product-models'?<select required value={form.category_id} onChange={e=>setForm({...form,category_id:e.target.value})}><option value="">Select category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>:f.name==='role_id' && endpoint==='users'?<select required value={form.role_id} onChange={e=>setForm({...form,role_id:e.target.value})}><option value="">Select role</option>{roles.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select>:f.options?<select value={form[f.name]} onChange={e=>setForm({...form,[f.name]:e.target.value})}>{f.options.map(x=><option key={x}>{x}</option>)}</select>:<input type={f.type||'text'} min={f.min} max={f.max} step={f.step} placeholder={f.type==='email'?'Enter email address':`Enter ${f.label.toLowerCase()}`} required={f.required} value={form[f.name]} onChange={e=>setForm({...form,[f.name]:e.target.value})} />}</label>)}{endpoint === 'users' && <label><span>{editing ? 'New password (leave blank to keep)' : 'Password'}{!editing && <span className="required-mark" aria-hidden="true"> *</span>}</span><input type="password" placeholder={editing?"Enter a new password (optional)":"Enter at least 12 characters"} minLength={12} maxLength={256} required={!editing} autoComplete="new-password" value={form.password||''} onChange={e=>setForm({...form,password:e.target.value})}/></label>}<div className="record-actions"><button className="action-primary" disabled={saving}><ButtonIcon name={editing?'save':'add'}/>{saving?'Saving…':editing?'Save changes':'Add '+title}</button><button type="button" onClick={()=>{setOpen(false);setEditing(null);setForm(empty);setError('');}}><ButtonIcon name="cancel"/>Cancel</button></div></form></Modal>}<div className="table-panel"><div className="table-toolbar">{isProductModelList && <label className="table-filter">Search category<span className="search-input"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg><input type="search" placeholder="Category name" value={categorySearch} onChange={e=>{setCategorySearch(e.target.value);setPage(1);}}/></span></label>}<label className="table-filter">Search {title.toLowerCase()}<span className="search-input"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg><input placeholder={isProductModelList ? "Model name" : "Search..."} value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} /></span></label>{['customers','suppliers'].includes(endpoint) && <label className="table-filter">Phone<span className="search-input"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg><input type="search" placeholder="Phone number" value={phoneSearch} onChange={e=>{setPhoneSearch(e.target.value);setPage(1);}}/></span></label>}</div><div className="record-table"><table><thead><tr><th>No.</th>{fields.map(f=><SortHeader key={f.name} label={f.label} field={endpoint==='users' && f.name==='role_id'?'role':endpoint==='product-models' && f.name==='category_id'?'category_name':f.name} sort={sort} onSort={sortBy}/>)}<th>Actions</th></tr></thead><tbody>{visible.map((row,index)=><tr key={row.id}><td>{(current-1)*10+index+1}</td>{fields.map(f=><td key={f.name}>{(endpoint==='users' && f.name==='role_id'?row.role:f.name==='category_id'&&endpoint==='product-models'?row.category_name:row[f.name])||'-'}</td>)}<td className="record-actions"><ActionIcon name="edit" label={`Edit ${title}`} onClick={()=>{setEditing(row.id);setForm(Object.fromEntries(fields.map(f=>[f.name,row[f.name]||''])));setError('');setOpen(true);}}/><ActionIcon name="delete" label={row.delete_blocked ? `${title} is in use and cannot be deleted` : `Delete ${title}`} disabled={row.delete_blocked} onClick={()=>setPendingDelete(row)}/></td></tr>)}{!filtered.length && <tr><td colSpan={fields.length+2}>No matching records.</td></tr>}</tbody></table></div><TablePagination page={current} pages={pages} total={filtered.length} pageSize={10} onPageChange={setPage}/></div></div>;
}
