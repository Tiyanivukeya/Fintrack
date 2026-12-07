require('dotenv').config();
const express=require('express'),cors=require('cors'),pg=require('pg'),bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken'),{z}=require('zod'),Decimal=require('decimal.js');
pg.types.setTypeParser(1082,v=>v); // DATE as 'YYYY-MM-DD'; NUMERIC stays a string (never a float)
if(!process.env.JWT_SECRET){console.error('JWT_SECRET required');process.exit(1)}
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});
const q=(t,p)=>pool.query(t,p).then(r=>r.rows);
const app=express();app.use(cors({origin:process.env.CLIENT_ORIGIN||true}),express.json());
const wrap=f=>(req,res,next)=>f(req,res).catch(next);
const amt=z.string().regex(/^\d{1,12}(\.\d{1,2})?$/,'Enter a valid Rand amount').refine(v=>new Decimal(v).gt(0),'Must be greater than 0').transform(v=>new Decimal(v).toFixed(2));
const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/,'Invalid date');
const text=n=>z.string().trim().min(1,'Required').max(n);
const sign=u=>jwt.sign({id:u.id},process.env.JWT_SECRET,{expiresIn:'7d'});
const pub=u=>({id:u.id,name:u.name,email:u.email,currency:'ZAR'});
const auth=(req,res,next)=>{try{req.uid=jwt.verify((req.headers.authorization||'').slice(7),process.env.JWT_SECRET).id;next()}catch{res.status(401).json({error:'Please sign in'})}};
// auth
const reg=z.object({name:text(80),email:z.string().trim().toLowerCase().email(),password:z.string().min(8,'Password must be at least 8 characters').max(100)});
app.post('/api/auth/register',wrap(async(req,res)=>{const d=reg.parse(req.body);const [u]=await q('insert into users(name,email,password_hash) values($1,$2,$3) returning *',[d.name,d.email,await bcrypt.hash(d.password,10)]);res.status(201).json({token:sign(u),user:pub(u)})}));
app.post('/api/auth/login',wrap(async(req,res)=>{const d=z.object({email:z.string().trim().toLowerCase(),password:z.string()}).parse(req.body);const [u]=await q('select * from users where email=$1',[d.email]);if(!u||!await bcrypt.compare(d.password,u.password_hash))return res.status(401).json({error:'Incorrect email or password'});res.json({token:sign(u),user:pub(u)})}));
app.get('/api/me',auth,wrap(async(req,res)=>{const [u]=await q('select * from users where id=$1',[req.uid]);u?res.json(pub(u)):res.status(401).json({error:'Please sign in'})}));
app.put('/api/me',auth,wrap(async(req,res)=>{const d=z.object({name:text(80)}).parse(req.body);const [u]=await q('update users set name=$2 where id=$1 returning *',[req.uid,d.name]);res.json(pub(u))}));
app.put('/api/me/password',auth,wrap(async(req,res)=>{const d=z.object({current:z.string(),next:reg.shape.password}).parse(req.body);const [u]=await q('select * from users where id=$1',[req.uid]);if(!await bcrypt.compare(d.current,u.password_hash))return res.status(400).json({error:'Current password is incorrect'});await q('update users set password_hash=$2 where id=$1',[req.uid,await bcrypt.hash(d.next,10)]);res.json({ok:true})}));
app.delete('/api/me',auth,wrap(async(req,res)=>{await q('delete from users where id=$1',[req.uid]);res.json({ok:true})}));
// generic user-scoped CRUD
function crud(path,table,schema,cols){
 app.post(path,auth,wrap(async(req,res)=>{const d=schema.parse(req.body);const [r]=await q(`insert into ${table}(user_id,${cols}) values($1,${cols.map((_,i)=>'$'+(i+2))}) returning *`,[req.uid,...cols.map(c=>d[c])]);res.status(201).json(r)}));
 app.put(path+'/:id',auth,wrap(async(req,res)=>{const d=schema.parse(req.body);const [r]=await q(`update ${table} set ${cols.map((c,i)=>`${c}=$${i+3}`)} where id=$1 and user_id=$2 returning *`,[req.params.id,req.uid,...cols.map(c=>d[c])]);r?res.json(r):res.status(404).json({error:'Not found'})}));
 app.delete(path+'/:id',auth,wrap(async(req,res)=>{const r=await q(`delete from ${table} where id=$1 and user_id=$2 returning id`,[req.params.id,req.uid]);r[0]?res.json({ok:true}):res.status(404).json({error:'Not found'})}));
}
crud('/api/transactions','transactions',z.object({type:z.enum(['income','expense']),amount:amt,category:text(50),note:z.string().max(200).optional().default(''),date}),['type','amount','category','note','date']);
crud('/api/budgets','budgets',z.object({category:text(50),monthly_limit:amt}),['category','monthly_limit']);
crud('/api/goals','goals',z.object({name:text(80),target_amount:amt,target_date:date}),['name','target_amount','target_date']);
app.get('/api/transactions',auth,wrap(async(req,res)=>{const {type,q:s,month,limit}=req.query;const p=[req.uid];let w='user_id=$1';
 if(type==='income'||type==='expense'){p.push(type);w+=` and type=$${p.length}`}
 if(s){p.push(`%${s}%`);w+=` and (category ilike $${p.length} or note ilike $${p.length})`}
 if(/^\d{4}-\d{2}$/.test(month||'')){p.push(month);w+=` and to_char(date,'YYYY-MM')=$${p.length}`}
 p.push(Math.min(+limit||500,500));res.json(await q(`select * from transactions where ${w} order by date desc,id desc limit $${p.length}`,p))}));
app.get('/api/budgets',auth,wrap(async(req,res)=>res.json(await q(`select b.*,coalesce((select sum(amount) from transactions t where t.user_id=b.user_id and t.type='expense' and t.category=b.category and date_trunc('month',t.date)=date_trunc('month',current_date)),0) as spent from budgets b where user_id=$1 order by category`,[req.uid]))));
app.get('/api/goals',auth,wrap(async(req,res)=>res.json(await q(`select g.*,coalesce((select sum(amount) from contributions c where c.goal_id=g.id),0) as saved from goals g where user_id=$1 order by target_date`,[req.uid]))));
// contributions
app.get('/api/goals/:id/contributions',auth,wrap(async(req,res)=>res.json(await q('select * from contributions where goal_id=$1 and user_id=$2 order by date desc,id desc',[req.params.id,req.uid]))));
app.post('/api/goals/:id/contributions',auth,wrap(async(req,res)=>{const d=z.object({amount:amt,note:z.string().max(200).optional().default(''),date}).parse(req.body);
 const [r]=await q('insert into contributions(goal_id,user_id,amount,note,date) select id,$2,$3,$4,$5 from goals where id=$1 and user_id=$2 returning *',[req.params.id,req.uid,d.amount,d.note,d.date]);r?res.status(201).json(r):res.status(404).json({error:'Goal not found'})}));
app.delete('/api/contributions/:id',auth,wrap(async(req,res)=>{const r=await q('delete from contributions where id=$1 and user_id=$2 returning id',[req.params.id,req.uid]);r[0]?res.json({ok:true}):res.status(404).json({error:'Not found'})}));
// analytics
app.get('/api/analytics',auth,wrap(async(req,res)=>{const u=[req.uid],since="date>=date_trunc('month',current_date)-interval '5 months'";
 const [monthly,categories,[totals],[sv]]=await Promise.all([
  q(`select to_char(date,'YYYY-MM') m,coalesce(sum(amount) filter(where type='income'),0) income,coalesce(sum(amount) filter(where type='expense'),0) expense from transactions where user_id=$1 and ${since} group by 1 order by 1`,u),
  q(`select category,sum(amount) total from transactions where user_id=$1 and type='expense' and ${since} group by 1 order by 2 desc`,u),
  q(`select coalesce(sum(amount) filter(where type='income'),0) income,coalesce(sum(amount) filter(where type='expense'),0) expense from transactions where user_id=$1`,u),
  q('select coalesce(sum(amount),0) total from contributions where user_id=$1',u)]);
 res.json({monthly,categories,income:totals.income,expense:totals.expense,balance:new Decimal(totals.income).minus(totals.expense).toFixed(2),savings:sv.total})}));
app.use((e,req,res,next)=>{if(e.name==='ZodError')return res.status(400).json({error:e.issues.map(i=>i.message).join('; ')});
 if(e.code==='23505')return res.status(409).json({error:'That already exists'});if(e.code==='22P02')return res.status(400).json({error:'Invalid id'});console.error(e);res.status(500).json({error:'Server error'})});
app.listen(process.env.PORT||4000,()=>console.log('FinTrack API up'));
