import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),path=resolve(process.env.DATA_FILE||resolve(here,'../data/pennywise.json'));
mkdirSync(dirname(path),{recursive:true});const db=existsSync(path)?JSON.parse(readFileSync(path,'utf8')):{users:[],transactions:[],categories:[],budgets:[],goals:[],recurring:[],notifications:[]};
for(const key of ['users','transactions','categories','budgets','goals','recurring','notifications'])db[key]??=[];
let user=db.users.find(x=>x.email==='demo@pennywise.app');if(!user){user={id:randomUUID(),name:'Alex Morgan',email:'demo@pennywise.app',password:await bcrypt.hash('Pennywise123!',12),currency:'INR',dateFormat:'DD/MM/YYYY',createdAt:new Date().toISOString()};db.users.push(user)}
if(!db.transactions.some(x=>x.user===user.id)){const now=new Date(),day=d=>new Date(now.getFullYear(),now.getMonth(),d).toISOString();for(const t of [{title:'Monthly salary',amount:85000,type:'income',category:'Salary',date:day(1),paymentMethod:'Bank transfer'},{title:'Apartment rent',amount:22000,type:'expense',category:'Rent',date:day(2),paymentMethod:'Bank transfer'},{title:'Weekly groceries',amount:3850,type:'expense',category:'Food',date:day(5),paymentMethod:'UPI'},{title:'Freelance project',amount:12500,type:'income',category:'Freelancing',date:day(8),paymentMethod:'Bank transfer'},{title:'Metro card top-up',amount:1200,type:'expense',category:'Transportation',date:day(9),paymentMethod:'UPI'},{title:'Dinner with friends',amount:2450,type:'expense',category:'Food',date:day(10),paymentMethod:'Credit card'}]){const id=randomUUID();db.transactions.push({...t,id,_id:id,user:user.id,createdAt:new Date().toISOString()})}}
writeFileSync(path,JSON.stringify(db,null,2));console.log(`Local sample data written to ${path}. Demo login: demo@pennywise.app / Pennywise123!`);
