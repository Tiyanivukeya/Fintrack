import {useCallback,useEffect,useState} from 'react';
export async function api(p:string,o:{method?:string;body?:any}={}){const t=localStorage.getItem('t');
 const r=await fetch('/api'+p,{method:o.method||'GET',headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:o.body?JSON.stringify(o.body):undefined});
 const j=await r.json().catch(()=>({}));
 if(r.status===401&&t&&!p.startsWith('/auth')){localStorage.removeItem('t');location.href='/login'}
 if(!r.ok)throw new Error(j.error||'Request failed');return j}
export function useLoad(path:string,init:any=[]){const[d,setD]=useState<any>(init);const[err,setErr]=useState('');
 const load=useCallback(()=>api(path).then(setD).catch(e=>setErr(e.message)),[path]);useEffect(()=>{load()},[load]);return{d,load,err}}
