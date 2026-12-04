'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import ButtonIcon from '../../components/ButtonIcon';
import fetchApi from '../../components/fetchApi';
const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
export default function LoginPage(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);const router=useRouter();
 async function login(e){e.preventDefault();setError('');setBusy(true);try{const r=await fetchApi(`${API}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});const data=await r.json();if(!r.ok)throw Error(data.error||'Unable to sign in');router.replace('/');router.refresh();}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <div className="login-page"><div className="login-card"><div className="login-brand login-logo"><img src="/shop-logo-transparent.png" alt="Phoe Thar Hla" /></div><h1>Welcome back</h1><p className="login-intro">Sign in to manage your inventory and sales.</p><form className="login-form" onSubmit={login}><label htmlFor="email">Email address <span className="required-mark" aria-hidden="true">*</span></label><input id="email" name="email" type="email" placeholder="Enter email address" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/><label htmlFor="password">Password <span className="required-mark" aria-hidden="true">*</span></label><input id="password" name="password" type="password" placeholder="Enter password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/>{error&&<p role="alert" className="workspace-error">{error}</p>}<button type="submit" disabled={busy}><ButtonIcon name="login"/>{busy?'Signing in...':'Sign in'}</button><p className="login-notice">Forgot your password? Contact your administrator.</p></form></div></div>;
}
