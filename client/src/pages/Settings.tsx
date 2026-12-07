import {useState} from 'react';import {useNavigate} from 'react-router-dom';import {api,useLoad} from '../api';import {Card,Head,FormModal} from '../ui';
export default function Settings(){const nav=useNavigate();const{d,load}=useLoad('/me',{});const[m,setM]=useState('');
 const out=()=>{localStorage.removeItem('t');nav('/login')};
 const delAcc=async()=>{if(confirm('Permanently delete your account and ALL data?')){await api('/me',{method:'DELETE'});out()}};
 return<><Head t="Profile & Settings" sub="Manage your account"/><Card><div className="lbl">Name</div><div className="text-white text-lg">{d.name}</div><div className="lbl mt-3">Email</div><div>{d.email}</div><div className="lbl mt-3">Currency</div><div>South African Rand (ZAR, R)</div>
 <div className="flex gap-2 mt-5 flex-wrap"><button className="btn" onClick={()=>setM('p')}>Edit name</button><button className="btn2" onClick={()=>setM('w')}>Change password</button><button className="btn2" onClick={out}>Sign out</button><button className="btn2 !text-red-300" onClick={delAcc}>Delete account</button></div></Card>
 <FormModal open={m==='p'} onClose={()=>setM('')} title="Edit name" fields={[{k:'name',label:'Full name'}]} initial={{name:d.name}} onSubmit={async(v:any)=>{await api('/me',{method:'PUT',body:{name:v.name}});load()}}/>
 <FormModal open={m==='w'} onClose={()=>setM('')} title="Change password" fields={[{k:'current',label:'Current password',type:'password'},{k:'next',label:'New password (8+ characters)',type:'password'}]} initial={{}} onSubmit={(v:any)=>api('/me/password',{method:'PUT',body:v})}/></>}
