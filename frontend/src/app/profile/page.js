'use client';
import {useEffect,useState} from 'react';
import fetchApi from '../../components/fetchApi';
const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:5001/api';
export default function Profile(){
 const [user,setUser]=useState(null),[error,setError]=useState('');
 useEffect(()=>{let active=true;fetchApi(`${API}/auth/me`).then(r=>{if(!r.ok)throw Error('Unable to load profile');return r.json();}).then(data=>{if(active)setUser(data);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[]);
 return <div className="workspace-page"><h1>Profile</h1><p className="workspace-note">Your account details.</p>{error&&<p role="alert" className="workspace-error">{error}</p>}{user?<div className="profile-card"><dl><div><dt>Name</dt><dd>{user.name}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Role</dt><dd>{user.role}</dd></div></dl></div>:!error&&<p>Loading...</p>}</div>;
}
