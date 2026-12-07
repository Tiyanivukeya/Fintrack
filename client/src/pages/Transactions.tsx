import {useState} from 'react';import {AnimatePresence,motion} from 'framer-motion';import {api,useLoad} from '../api';import {Head,FormModal,Cats,fmt,today} from '../ui';
export default function Transactions(){const[f,setF]=useState<any>({type:'',q:'',month:''});const qs=new URLSearchParams(Object.entries(f).filter(([,x])=>x) as any).toString();
 const{d,load,err}=useLoad('/transactions?'+qs);const[m,setM]=useState<any>(null);
 const fields=[{k:'type',label:'Type',options:['expense','income']},{k:'amount',label:'Amount (R)',type:'number'},{k:'category',label:'Category',list:'cats'},{k:'date',label:'Date',type:'date'},{k:'note',label:'Note (optional)',optional:true}];
 const save=async(v:any)=>{await api('/transactions'+(m.id?'/'+m.id:''),{method:m.id?'PUT':'POST',body:{type:'expense',...v}});load()};
 const del=async(id:number)=>{if(confirm('Delete this transaction?')){await api('/transactions/'+id,{method:'DELETE'});load()}};
 return<><Cats/><Head t="Transactions" sub="Income, expenses and full history"><button className="btn" onClick={()=>setM({date:today()})}>+ Add transaction</button></Head>
 <div className="flex flex-wrap gap-2 mb-4"><select className="inp !w-auto !mt-0" onChange={e=>setF({...f,type:e.target.value})}><option value="">All types</option><option>income</option><option>expense</option></select>
 <input className="inp !w-auto !mt-0" type="month" onChange={e=>setF({...f,month:e.target.value})}/><input className="inp !w-auto !mt-0" placeholder="Search…" onChange={e=>setF({...f,q:e.target.value})}/></div>
 {err&&<p className="text-red-300">{err}</p>}<div className="glass rounded-2xl divide-y divide-sky/10"><AnimatePresence>{d.map((x:any)=><motion.div key={x.id} layout initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0,height:0}} className="flex items-center justify-between gap-3 p-4 text-sm">
 <div><div className="text-white">{x.category}</div><div className="text-xs text-sky/60">{x.date}{x.note&&' · '+x.note}</div></div>
 <div className="flex items-center gap-3"><span className={x.type==='income'?'text-sky font-semibold':'text-red-300 font-semibold'}>{x.type==='income'?'+':'-'}{fmt(x.amount)}</span><button className="text-xs text-sky" onClick={()=>setM({...x,amount:x.amount})}>Edit</button><button className="text-xs text-red-300" onClick={()=>del(x.id)}>Delete</button></div></motion.div>)}</AnimatePresence>
 {!d.length&&<p className="p-6 text-sky/60 text-sm">No transactions found.</p>}</div>
 <FormModal open={!!m} onClose={()=>setM(null)} title={m?.id?'Edit transaction':'New transaction'} fields={fields} initial={m} onSubmit={save}/></>}
