'use client';
import {useId, useState} from 'react';

export default function CustomerSearch({customers, value, onChange, disabled = false}) {
 const [query,setQuery]=useState(''), [open,setOpen]=useState(false), [active,setActive]=useState(0);
 const listId=useId();
 const matches=customers.filter(c=>`${c.name} ${c.phone || ''}`.toLowerCase().includes(query.trim().toLowerCase()));
 function choose(customer) { onChange(String(customer.id)); setQuery(`${customer.name}${customer.phone ? ` - ${customer.phone}` : ''}`); setOpen(false); }
 return <div className="customer-search">
  <input aria-label="Customer" disabled={disabled} role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={listId} aria-activedescendant={open && matches[active] ? `${listId}-${active}` : undefined} placeholder="Search customer name or phone" value={query} onFocus={()=>setOpen(true)} onBlur={()=>setOpen(false)} onChange={e=>{setQuery(e.target.value);onChange('');setActive(0);setOpen(true);}} onKeyDown={e=>{
   if(e.key==='ArrowDown'){e.preventDefault();setOpen(true);setActive(i=>Math.min(i+1,matches.length-1));}
   if(e.key==='ArrowUp'){e.preventDefault();setActive(i=>Math.max(i-1,0));}
   if(e.key==='Enter' && open){e.preventDefault();if(matches[active])choose(matches[active]);}
   if(e.key==='Escape')setOpen(false);
  }}/>
  {open && <div className="customer-search-options" role="listbox" id={listId}>{matches.length ? matches.map((c,i)=><div key={c.id} id={`${listId}-${i}`} role="option" aria-selected={String(c.id)===String(value)} className={i===active?'is-active':''} onMouseEnter={()=>setActive(i)} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(c)}>{c.name}{c.phone ? ` - ${c.phone}` : ''}</div>) : <div className="customer-search-empty">No customers found.</div>}</div>}
 </div>;
}
