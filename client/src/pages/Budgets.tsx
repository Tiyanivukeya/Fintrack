import {useState} from 'react';import {motion} from 'framer-motion';import {api,useLoad} from '../api';import {Card,Head,FormModal,Cats,fmt} from '../ui';
export default function Budgets(){const{d,load}=useLoad('/budgets');const[m,setM]=useState<any>(null);
 const save=async(v:any)=>{await api('/budgets'+(m.id?'/'+m.id:''),{method:m.id?'PUT':'POST',body:{category:v.category,monthly_limit:v.monthly_limit}});load()};
 const del=async(id:number)=>{if(confirm('Delete this budget?')){await api('/budgets/'+id,{method:'DELETE'});load()}};
 return<><Cats/><Head t="Budgets" sub="Monthly spending limits, tracked live"><button className="btn" onClick={()=>setM({})}>+ New budget</button></Head>
 <div className="grid md:grid-cols-2 gap-4">{d.map((b:any,i:number)=>{const p=Math.min(100,Number(b.spent)/Number(b.monthly_limit)*100);const over=Number(b.spent)>Number(b.monthly_limit);
 return<Card key={b.id} i={i}><div className="flex justify-between"><div className="font-display text-xl text-white">{b.category}</div><div className="text-xs space-x-3"><button className="text-sky" onClick={()=>setM(b)}>Edit</button><button className="text-red-300" onClick={()=>del(b.id)}>Delete</button></div></div>
 <div className="h-2 rounded-full bg-navy mt-4 overflow-hidden"><motion.div className={`h-full rounded-full ${over?'bg-red-400':'bg-gradient-to-r from-electric to-sky'}`} initial={{width:0}} animate={{width:p+'%'}} transition={{duration:.9}}/></div>
 <div className="flex justify-between text-sm mt-2"><span>{fmt(b.spent)} spent</span><span className="text-sky">{over?'Over by '+fmt(Number(b.spent)-Number(b.monthly_limit)):fmt(Number(b.monthly_limit)-Number(b.spent))+' left'} of {fmt(b.monthly_limit)}</span></div></Card>})}
 {!d.length&&<p className="text-sky/60">No budgets yet. Create one to start tracking.</p>}</div>
 <FormModal open={!!m} onClose={()=>setM(null)} title={m?.id?'Edit budget':'New budget'} fields={[{k:'category',label:'Category',list:'cats'},{k:'monthly_limit',label:'Monthly limit (R)',type:'number'}]} initial={m} onSubmit={save}/></>}
