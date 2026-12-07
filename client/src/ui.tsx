import {motion,AnimatePresence,animate} from 'framer-motion';
import {useEffect,useState,ReactNode} from 'react';
export const fmt=(v:string|number)=>{const n=Number(v)||0;return(n<0?'-':'')+'R'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})};
export const today=()=>new Date().toISOString().slice(0,10);
export function Counter({v}:{v:number}){const[n,setN]=useState(0);useEffect(()=>{const c=animate(0,v,{duration:1.1,ease:'easeOut',onUpdate:setN});return()=>c.stop()},[v]);return<>{fmt(n)}</>}
export const Card=({children,className='',i=0}:{children:ReactNode;className?:string;i?:number})=>
 <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{delay:i*.06}} whileHover={{y:-3}} className={`glass rounded-2xl p-5 ${className}`}>{children}</motion.div>;
export const Head=({t,sub,children}:any)=><div className="flex flex-wrap items-end justify-between gap-3 mb-6"><div><h1 className="font-display text-3xl text-white">{t}</h1><p className="text-sky/70 text-sm">{sub}</p></div>{children}</div>;
export function Modal({open,onClose,children}:any){return<AnimatePresence>{open&&<motion.div className="fixed inset-0 z-50 grid place-items-center bg-navy/80 backdrop-blur-sm p-4" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={onClose}>
 <motion.div onClick={e=>e.stopPropagation()} initial={{scale:.95,y:20,opacity:0}} animate={{scale:1,y:0,opacity:1}} exit={{scale:.95,opacity:0}} className="glass rounded-2xl p-6 w-full max-w-md max-h-[85vh] overflow-auto">{children}</motion.div></motion.div>}</AnimatePresence>}
export function FormModal({open,onClose,title,fields,initial,onSubmit,cta='Save'}:any){
 const[v,setV]=useState<any>({});const[err,setErr]=useState('');const[busy,setB]=useState(false);const[ok,setOk]=useState(false);
 useEffect(()=>{if(open){setV(initial||{});setErr('');setOk(false)}},[open]);
 const go=async(e:any)=>{e.preventDefault();setB(true);setErr('');try{await onSubmit(v);setOk(true);setTimeout(onClose,800)}catch(x:any){setErr(x.message)}setB(false)};
 return<Modal open={open} onClose={onClose}><form onSubmit={go} className="space-y-3"><h3 className="font-display text-2xl text-white">{title}</h3>
 {fields.map((f:any)=><label key={f.k} className="block text-xs text-sky">{f.label}
  {f.options?<select className="inp" value={v[f.k]??f.options[0]} onChange={e=>setV({...v,[f.k]:e.target.value})}>{f.options.map((o:string)=><option key={o}>{o}</option>)}</select>
  :<input className="inp" type={f.type||'text'} step={f.type==='number'?'0.01':undefined} min={f.type==='number'?'0.01':undefined} list={f.list} required={!f.optional} minLength={f.type==='password'?8:undefined} value={v[f.k]??''} onChange={e=>setV({...v,[f.k]:e.target.value})}/>}</label>)}
 {err&&<p className="text-red-300 text-sm">{err}</p>}
 <div className="flex gap-2 justify-end pt-1"><button type="button" className="btn2" onClick={onClose}>Cancel</button>
 <motion.button whileTap={{scale:.96}} className="btn" disabled={busy||ok}>{ok?'✓ Saved':cta}</motion.button></div></form></Modal>}
export const CATS=['Salary','Groceries','Rent','Transport','Dining','Utilities','Health','Entertainment','Shopping','Savings','Other'];
export const Cats=()=><datalist id="cats">{CATS.map(c=><option key={c} value={c}/>)}</datalist>;
export const Tip=({active,payload,label}:any)=>active&&payload?.length?<div className="glass rounded-xl px-3 py-2 text-xs"><div className="text-sky">{label||payload[0].name}</div>{payload.map((p:any)=><div key={p.name}>{p.name}: {fmt(p.value)}</div>)}</div>:null;
