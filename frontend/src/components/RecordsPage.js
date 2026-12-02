'use client';
import DeleteConfirmation from './DeleteConfirmation';
import fetchApi from './fetchApi';
import { useEffect, useRef, useState } from 'react';
import TablePagination from './TablePagination';
import {Modal, ActionIcon} from './Modal';
import {useTableSort, SortHeader} from './TableSort';
import ButtonIcon from './ButtonIcon';
function parseCsv(text) {
  const rows = []; let row = [], field = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i+1] === '"') { field += '"'; i++; } else if (c === '"') quoted = false; else field += c; }
    else if (c === '"' && field === '') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i+1] === '\n') i++; row.push(field); if (row.some(v => v.trim())) rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (quoted) throw new Error('CSV has an unclosed quoted field.');
  row.push(field); if (row.some(v => v.trim())) rows.push(row);
  return rows;
}
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';
export default function RecordsPage({ title, endpoint, fields, note }) {
  const empty = {...Object.fromEntries(fields.map(f => [f.name, f.default || ''])), ...(endpoint === 'users' ? {password:''} : {})};
  const [form,setForm]=useState(empty), [items,setItems]=useState([]), [editing,setEditing]=useState(null), [error,setError]=useState(''), [search,setSearch]=useState(''), [page,setPage]=useState(1), [open,setOpen]=useState(false), [phoneSearch,setPhoneSearch]=useState(''), [importing,setImporting]=useState(false), [notice,setNotice]=useState('');
  const fileRef=useRef(null);
  const [roles,setRoles]=useState([]);
  const [pendingDelete,setPendingDelete]=useState(null);
  async function load(){try{const r=await fetchApi(`${API}/${endpoint}`); if(!r.ok) throw Error('Unable to load records'); setItems(await r.json());}catch(e){setError(e.message);}}
  useEffect(()=>{load();if(endpoint==='users') fetchApi(`${API}/roles`).then(r=>{if(!r.ok)throw Error('Unable to load roles');return r.json();}).then(setRoles).catch(e=>setError(e.message));},[]);
  async function submit(e){e.preventDefault();setError('');try{const r=await fetchApi(`${API}/${endpoint}${editing?`/${editing}`:''}`,{method:editing?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)}); const d=await r.json();if(!r.ok)throw Error(d.error);setEditing(null);setForm(empty);setOpen(false);await load();}catch(e){setError(e.message);}}
  async function remove(row){setError('');try{const r=await fetchApi(`${API}/${endpoint}/${row.id}`,{method:'DELETE'});const d=await r.json();if(!r.ok)throw Error(d.error);if(editing===row.id){setEditing(null);setForm(empty);}await load();}catch(e){setError(e.message);}}
  function downloadTemplate() {
    const url=URL.createObjectURL(new Blob(['\ufeffname,phone,address\r\n'],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a'); link.href=url; link.download='customer-import-template.csv'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function importCustomers(event) {
    const file=event.target.files?.[0]; event.target.value=''; if(!file) return;
    setError(''); setNotice(''); setImporting(true); let imported=0;
    try {
      const rows=parseCsv(await file.text());
      if(!rows.length) throw new Error('The CSV file is empty.');
      const headers=rows[0].map(h=>h.trim().toLowerCase());
      const name=headers.indexOf('name'), phone=headers.indexOf('phone'), address=headers.indexOf('address');
      if(name<0) throw new Error('CSV must have a name column. Optional columns: phone, address.');
      const data=rows.slice(1);
      if(!data.length) throw new Error('The CSV has no customer rows.');
      if(data.some(row=>!row[name]?.trim())) throw new Error('Every customer row needs a name. No rows were imported.');
      for(const row of data) {
        const res=await fetchApi(`${API}/customers`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:row[name].trim(),phone:phone<0?'':(row[phone]||'').trim(),address:address<0?'':(row[address]||'').trim()})});
        if(!res.ok) { const body=await res.json(); throw new Error(body.error||'Import failed'); }
        imported++;
      }
      setNotice(`Imported ${imported} customer(s).`); setPage(1);
    } catch(e) { setError(`${e.message}${imported ? ` ${imported} customer(s) were imported before the error.` : ''}`); }
    finally { await load(); setImporting(false); }
  }
  const filtered=items.filter(row=>fields.some(f=>String((f.name==='role_id'?row.role:row[f.name])||'').toLowerCase().includes(search.toLowerCase())) && (endpoint !== 'customers' || String(row.phone||'').toLowerCase().includes(phoneSearch.trim().toLowerCase())));
  const {sorted,sort,toggleSort}=useTableSort(filtered);
  const pages=Math.max(1,Math.ceil(filtered.length/10)), current=Math.min(page,pages), visible=sorted.slice((current-1)*10,current*10);
  const sortBy=field=>{toggleSort(field);setPage(1);};
  return <div className="workspace-page">{pendingDelete&&<DeleteConfirmation name={pendingDelete.name} onCancel={()=>setPendingDelete(null)} onConfirm={()=>{const item=pendingDelete;setPendingDelete(null);remove(item);}}/>}<h1>{title}</h1>{note && <p className="workspace-note">{note}</p>}{error && <p role="alert" className="workspace-error">{error}</p>}{notice && <p role="status" className="workspace-note">{notice}</p>}<div className="record-actions page-create">{endpoint === 'customers' && <><button type="button" onClick={downloadTemplate}><ButtonIcon name="download"/>Download CSV template</button><input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={importCustomers}/><button type="button" disabled={importing} onClick={()=>fileRef.current?.click()}><ButtonIcon name="upload"/>{importing ? 'Importing...' : 'Import CSV'}</button></>}<button className="action-primary" onClick={()=>{setForm(empty);setEditing(null);setError('');setOpen(true);}}><ButtonIcon name="add"/>Add {title}</button></div>{open && <Modal title={`${editing?'Edit':'Add'} ${title}`} onClose={()=>{setOpen(false);setError('');}}>{error && <p role="alert" className="workspace-error">{error}</p>}<form className="record-form modal-form" onSubmit={submit}>{fields.map(f=><label key={f.name}><span>{f.label}{(f.required || (endpoint==='users' && f.name==='role_id')) && <span className="required-mark" aria-hidden="true"> *</span>}</span>{f.name==='role_id' && endpoint==='users'?<select required value={form.role_id} onChange={e=>setForm({...form,role_id:e.target.value})}><option value="">Select role</option>{roles.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select>:f.options?<select value={form[f.name]} onChange={e=>setForm({...form,[f.name]:e.target.value})}>{f.options.map(x=><option key={x}>{x}</option>)}</select>:<input type={f.type||'text'} placeholder={f.type==='email'?'Enter email address':`Enter ${f.label.toLowerCase()}`} required={f.required} value={form[f.name]} onChange={e=>setForm({...form,[f.name]:e.target.value})} />}</label>)}{endpoint === 'users' && <label><span>{editing ? 'New password (leave blank to keep)' : 'Password'}{!editing && <span className="required-mark" aria-hidden="true"> *</span>}</span><input type="password" placeholder={editing?"Enter a new password (optional)":"Enter at least 12 characters"} minLength={12} maxLength={256} required={!editing} autoComplete="new-password" value={form.password||''} onChange={e=>setForm({...form,password:e.target.value})}/></label>}<div className="record-actions"><button className="action-primary"><ButtonIcon name={editing?'save':'add'}/>{editing?'Save changes':'Add '+title}</button><button type="button" onClick={()=>{setOpen(false);setEditing(null);setForm(empty);setError('');}}><ButtonIcon name="cancel"/>Cancel</button></div></form></Modal>}<div className="table-panel"><div className="table-toolbar"><label className="table-filter">Search {title.toLowerCase()}<span className="search-input"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg><input placeholder="Search..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} /></span></label>{endpoint === 'customers' && <label className="table-filter">Phone<span className="search-input"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg><input type="search" placeholder="Phone number" value={phoneSearch} onChange={e=>{setPhoneSearch(e.target.value);setPage(1);}}/></span></label>}</div><div className="record-table"><table><thead><tr>{fields.map(f=><SortHeader key={f.name} label={f.label} field={f.name} sort={sort} onSort={sortBy}/>)}<th>Actions</th></tr></thead><tbody>{visible.map(row=><tr key={row.id}>{fields.map(f=><td key={f.name}>{row[f.name]||'-'}</td>)}<td className="record-actions"><ActionIcon name="edit" label={`Edit ${title}`} onClick={()=>{setEditing(row.id);setForm(Object.fromEntries(fields.map(f=>[f.name,row[f.name]||''])));setError('');setOpen(true);}}/><ActionIcon name="delete" label={`Delete ${title}`} onClick={()=>setPendingDelete(row)}/></td></tr>)}{!filtered.length && <tr><td colSpan={fields.length+1}>No matching records.</td></tr>}</tbody></table></div><TablePagination page={current} pages={pages} total={filtered.length} pageSize={10} onPageChange={setPage}/></div></div>;
}
