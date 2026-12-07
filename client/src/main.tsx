import React,{useState} from 'react';import ReactDOM from 'react-dom/client';import {BrowserRouter,Routes,Route,Navigate,NavLink,useLocation,useNavigate} from 'react-router-dom';
import {AnimatePresence,motion} from 'framer-motion';import './index.css';import {api} from './api';
import Dashboard from './pages/Dashboard';import Transactions from './pages/Transactions';import Budgets from './pages/Budgets';import Goals from './pages/Goals';import Analytics from './pages/Analytics';import Settings from './pages/Settings';
function Auth(){const nav=useNavigate();const[reg,setReg]=useState(false);const[f,setF]=useState<any>({});const[err,setErr]=useState('');
 const go=async(e:any)=>{e.preventDefault();setErr('');try{const r=await api(reg?'/auth/register':'/auth/login',{method:'POST',body:f});localStorage.setItem('t',r.token);nav('/')}catch(x:any){setErr(x.message)}};
 return<div className="min-h-screen grid place-items-center p-4"><motion.form onSubmit={go} initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} className="glass rounded-3xl p-8 w-full max-w-sm space-y-3">
 <h1 className="font-display text-4xl text-white">Fin<span className="text-electric">Track</span></h1><p className="text-sky/70 text-sm pb-2">Private wealth management, in Rand.</p>
 {reg&&<input className="inp" placeholder="Full name" required onChange={e=>setF({...f,name:e.target.value})}/>}
 <input className="inp" type="email" placeholder="Email" required onChange={e=>setF({...f,email:e.target.value})}/>
 <input className="inp" type="password" placeholder="Password (8+ characters)" required minLength={8} onChange={e=>setF({...f,password:e.target.value})}/>
 {err&&<p className="text-red-300 text-sm">{err}</p>}<button className="btn w-full">{reg?'Create account':'Sign in'}</button>
 <button type="button" className="text-xs text-sky w-full" onClick={()=>setReg(!reg)}>{reg?'Have an account? Sign in':'New here? Create an account'}</button></motion.form></div>}
const nav=[['/','Dashboard'],['/transactions','Transactions'],['/budgets','Budgets'],['/goals','Savings Goals'],['/analytics','Analytics'],['/settings','Settings']];
function Layout(){const loc=useLocation();if(!localStorage.getItem('t'))return<Navigate to="/login"/>;
 return<div className="md:flex"><aside className="md:fixed md:inset-y-0 md:w-60 glass md:rounded-none p-4 md:p-6 flex md:flex-col gap-1 overflow-x-auto">
 <div className="font-display text-2xl text-white md:mb-6 pr-4">Fin<span className="text-electric">Track</span></div>
 {nav.map(([p,l])=><NavLink key={p} to={p} end={p==='/'} className={({isActive})=>`whitespace-nowrap rounded-xl px-3 py-2 text-sm transition ${isActive?'bg-electric/25 text-white':'text-sky hover:bg-royal'}`}>{l}</NavLink>)}</aside>
 <main className="md:ml-60 flex-1 p-4 md:p-8 max-w-6xl"><AnimatePresence mode="wait"><motion.div key={loc.pathname} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.25}}>
 <Routes location={loc}><Route path="/" element={<Dashboard/>}/><Route path="/transactions" element={<Transactions/>}/><Route path="/budgets" element={<Budgets/>}/><Route path="/goals" element={<Goals/>}/><Route path="/analytics" element={<Analytics/>}/><Route path="/settings" element={<Settings/>}/></Routes></motion.div></AnimatePresence></main></div>}
ReactDOM.createRoot(document.getElementById('root')!).render(<BrowserRouter><Routes><Route path="/login" element={<Auth/>}/><Route path="/*" element={<Layout/>}/></Routes></BrowserRouter>);
