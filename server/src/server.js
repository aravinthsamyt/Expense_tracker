import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const storePath = resolve(process.env.DATA_FILE || resolve(here, '../data/pennywise.json'));
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) throw new Error('JWT_SECRET is required. Copy .env.example to .env and set a private random value.');
const emptyStore = () => ({ users: [], transactions: [], categories: [], budgets: [], goals: [], recurring: [], notifications: [] });
function readStore() {
  if (!existsSync(storePath)) { mkdirSync(dirname(storePath), { recursive: true }); writeFileSync(storePath, JSON.stringify(emptyStore(), null, 2)); }
  return { ...emptyStore(), ...JSON.parse(readFileSync(storePath, 'utf8')) };
}
function writeStore(data) { mkdirSync(dirname(storePath), { recursive: true }); writeFileSync(storePath, JSON.stringify(data, null, 2)); }
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
const asyncRoute = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
const publicUser = user => ({ id:user.id, name:user.name, email:user.email, currency:user.currency || 'INR', dateFormat:user.dateFormat || 'DD/MM/YYYY' });
const auth = (req,res,next) => {
  const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
  if(!token)return res.status(401).json({message:'Sign in to continue'});
  try { const payload=jwt.verify(token,jwtSecret); const user=readStore().users.find(x=>x.id===payload.id); if(!user)return res.status(401).json({message:'Account no longer exists'}); req.user=user.id; next(); }
  catch { return res.status(401).json({message:'Session expired. Please sign in again.'}); }
};
app.get('/api/health',(req,res)=>res.json({status:'ok',storage:'local-file',database:'not-connected'}));
app.post('/api/auth/register',asyncRoute(async(req,res)=>{
  const {name,email,password}=req.body,normalized=(email||'').trim().toLowerCase();
  if(!name?.trim()||!/^\S+@\S+\.\S+$/.test(normalized)||(password||'').length<8)return res.status(400).json({message:'Enter a name, valid email, and password with at least 8 characters'});
  const db=readStore();if(db.users.some(x=>x.email===normalized))return res.status(409).json({message:'An account with this email already exists'});
  const user={id:randomUUID(),name:name.trim(),email:normalized,password:await bcrypt.hash(password,12),currency:'INR',dateFormat:'DD/MM/YYYY',createdAt:new Date().toISOString()};db.users.push(user);writeStore(db);
  res.status(201).json({token:jwt.sign({id:user.id},jwtSecret,{expiresIn:'7d'}),user:publicUser(user)});
}));
app.post('/api/auth/login',asyncRoute(async(req,res)=>{const db=readStore(),user=db.users.find(x=>x.email===(req.body.email||'').trim().toLowerCase());if(!user||!await bcrypt.compare(req.body.password||'',user.password))return res.status(401).json({message:'Email or password is incorrect'});res.json({token:jwt.sign({id:user.id},jwtSecret,{expiresIn:'7d'}),user:publicUser(user)});}));
app.get('/api/auth/me',auth,(req,res)=>res.json({user:publicUser(readStore().users.find(x=>x.id===req.user))}));
app.patch('/api/profile',auth,(req,res)=>{const db=readStore(),u=db.users.find(x=>x.id===req.user);for(const k of ['name','currency','dateFormat'])if(req.body[k]!==undefined)u[k]=req.body[k];writeStore(db);res.json({user:publicUser(u)});});
const resourceNames=['transactions','categories','budgets','goals','recurring','notifications'];
for(const path of resourceNames){
  app.get(`/api/${path}`,auth,(req,res)=>{const db=readStore();let rows=db[path].filter(x=>x.user===req.user);if(path==='transactions'){if(req.query.type)rows=rows.filter(x=>x.type===req.query.type);if(req.query.category)rows=rows.filter(x=>x.category===req.query.category);if(req.query.from)rows=rows.filter(x=>new Date(x.date)>=new Date(req.query.from));if(req.query.to)rows=rows.filter(x=>new Date(x.date)<=new Date(req.query.to));if(req.query.search)rows=rows.filter(x=>x.title?.toLowerCase().includes(String(req.query.search).toLowerCase()));rows.sort((a,b)=>new Date(b.date)-new Date(a.date));}else rows.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));res.json({data:rows.slice(0,500)});});
  app.post(`/api/${path}`,auth,(req,res)=>{const db=readStore(),body={...req.body};delete body.user;delete body.id;
    if(path==='transactions'&&(!body.title?.trim()||!Number.isFinite(Number(body.amount))||Number(body.amount)<=0||!['income','expense'].includes(body.type)||!body.category))return res.status(400).json({message:'Enter a title, positive amount, type, and category'});
    if(path==='budgets'&&(!body.name?.trim()||!Number.isFinite(Number(body.amount))||Number(body.amount)<=0))return res.status(400).json({message:'Enter a name and positive budget amount'});
    if(path==='goals'&&(!body.name?.trim()||!Number.isFinite(Number(body.target))||Number(body.target)<=0))return res.status(400).json({message:'Enter a name and positive target amount'});
    if(body.amount!==undefined)body.amount=Number(body.amount);if(body.target!==undefined)body.target=Number(body.target);if(body.saved!==undefined)body.saved=Number(body.saved);
    const id=randomUUID(),item={...body,id,_id:id,user:req.user,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};if(path==='transactions'&&!item.date)item.date=new Date().toISOString();if(path==='goals'&&!item.saved)item.saved=0;if(path==='categories'&&!item.color)item.color='#9c8af7';if(path==='recurring'&&item.active===undefined)item.active=true;db[path].push(item);writeStore(db);res.status(201).json({data:item});
  });
  app.patch(`/api/${path}/:id`,auth,(req,res)=>{const db=readStore(),item=db[path].find(x=>(x._id||x.id)===req.params.id&&x.user===req.user);if(!item)return res.status(404).json({message:'Record not found'});const body={...req.body};delete body.user;delete body.id;delete body._id;Object.assign(item,body,{updatedAt:new Date().toISOString()});writeStore(db);res.json({data:item});});
  app.delete(`/api/${path}/:id`,auth,(req,res)=>{const db=readStore(),i=db[path].findIndex(x=>(x._id||x.id)===req.params.id&&x.user===req.user);if(i<0)return res.status(404).json({message:'Record not found'});db[path].splice(i,1);writeStore(db);res.json({message:'Deleted'});});
}
app.get('/api/analytics',auth,(req,res)=>{const rows=readStore().transactions.filter(x=>x.user===req.user),income=rows.filter(x=>x.type==='income').reduce((a,x)=>a+Number(x.amount),0),expenses=rows.filter(x=>x.type==='expense').reduce((a,x)=>a+Number(x.amount),0),byCategory={};rows.filter(x=>x.type==='expense').forEach(x=>byCategory[x.category]=(byCategory[x.category]||0)+Number(x.amount));res.json({income,expenses,balance:income-expenses,savingsRate:income?Math.round((income-expenses)/income*100):0,byCategory,transactions:rows.length});});
app.use((req,res)=>res.status(404).json({message:'Endpoint not found'}));
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({message:'Something went wrong. Please try again.'})});
const port=process.env.PORT||5000;
app.listen(port,()=>console.log(`PennyWise API listening on ${port}; local file store: ${storePath}`));
