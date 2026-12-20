process.env.TZ=process.env.TZ||'Asia/Kolkata';
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const DIR=process.env.DATA_DIR||path.join(__dirname,'data'),PORT=process.env.PORT||3000,PUB=path.join(__dirname,'public');
fs.mkdirSync(DIR+'/photos',{recursive:true});
const F=DIR+'/db.json';
const db=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{users:[],menu:[],orders:[],att:[],leaves:[]};
const save=()=>fs.writeFileSync(F,JSON.stringify(db));
const hash=(p,s)=>crypto.scryptSync(String(p),s,32).toString('hex');
const mk=(name,role,pw)=>{const salt=crypto.randomBytes(8).toString('hex');return{id:crypto.randomUUID(),name,role,salt,h:hash(pw,salt)}};
if(!db.users.some(u=>u.role==='owner')){db.users.push(mk('owner','owner',process.env.OWNER_PASSWORD||'ChaiY@Owner26'));save()}
if(!db.seeded){[['Rohini',7000,'Chai@Rohini7'],['Sonali',14000,'Chai@Sonali14'],['Sarthak',7500,'Chai@Sarthak75']].forEach(([n,sal,p])=>{const u=mk(n,'staff',p);u.salary=sal;db.users.push(u)});db.seeded=1;save()}
if(!db.menuSeeded){if(!db.menu.length)[
['Teas','☕','Special Tea (Reg)',15],['Teas','☕','Special Tea (Large)',22],['Teas','☕','Jaggery Tea (Reg)',20],['Teas','☕','Jaggery Tea (Large)',25],['Teas','☕','Kulhad Masala Tea (Reg)',25],['Teas','☕','Kulhad Masala Tea (Large)',30],['Teas','🍫','Chocolate Tea',30],['Teas','☕','Black Tea',20],['Teas','🍵','Green Tea',25],
['Hot Coffee & Drinks','☕','Filter Coffee',30],['Hot Coffee & Drinks','☕','Black Coffee',25],['Hot Coffee & Drinks','🥛','Turmeric Latte',40],['Hot Coffee & Drinks','🍫','Hot Chocolate',35],
['Cold Coffee & Shakes','🥤','Cold Coffee',50],['Cold Coffee & Shakes','🥤','Jaggery Cold Coffee',60],['Cold Coffee & Shakes','🍫','Chocolate Shake',50],['Cold Coffee & Shakes','🍓','London Strawberry Chocolate',179],
['Iced Teas & Coolers','🍹','Mojito',69],['Iced Teas & Coolers','🧋','Ice Tea (Peach)',59],['Iced Teas & Coolers','🍋','Ice Tea (Lemon)',59],
['Quick Bites','🥜','Masala Bhadang',25],['Quick Bites','🍞','Special Bun Maska',49],
['Breads & Toasts','🍞','Bread Butter',45],['Breads & Toasts','🍞','Bread Butter Jam',55],['Breads & Toasts','🥜','Bread Peanut Butter',49],['Breads & Toasts','🍞','Chatani Toast',49],['Breads & Toasts','🍞','Rock Toast',49],
['Sandwiches & Burgers','🥪','Chocolate Sandwich',89],['Sandwiches & Burgers','🥪','Cheesy Chilli Sandwich',89],['Sandwiches & Burgers','🥪','Cheesy Triple Grilled Sandwich',99],['Sandwiches & Burgers','🥪','Tandoori Paneer Sandwich (Grilled)',109],['Sandwiches & Burgers','🍔','Tandoori Veggie Burger',89],
['Pizza & Pasta','🍕','Cheesy Veggie Pizza',109],['Pizza & Pasta','🍕','Cheesy Tandoori Paneer Pizza',119],['Pizza & Pasta','🍝','Pasta White/Red Sauce',129]
].forEach(([cat,em,name,price])=>db.menu.push({id:crypto.randomUUID(),name,cat,em,price,img:''}));db.menuSeeded=1;save()}
const sess=new Map(),uid=()=>crypto.randomUUID();
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const body=req=>new Promise((ok,no)=>{let b='',n=0;req.on('data',c=>{n+=c.length;if(n>8e6){no(new Error('Too large'));req.destroy()}else b+=c});req.on('end',()=>{try{ok(b?JSON.parse(b):{})}catch(e){no(e)}})});
const sid=req=>((req.headers.cookie||'').split('; ').find(c=>c.startsWith('sid='))||'').slice(4);
const pages={'/':'index.html','/owner':'owner.html','/staff':'staff.html'},types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.webmanifest':'application/manifest+json'};
const bad=m=>{throw new Error(m)};
const savePhoto=d=>{const m=/^data:image\/jpeg;base64,(.+)$/.exec(d||'');if(!m)return '';const f=uid()+'.jpg';fs.writeFileSync(DIR+'/photos/'+f,Buffer.from(m[1],'base64'));return f};
const rmPhoto=f=>{if(f)try{fs.unlinkSync(DIR+'/photos/'+path.basename(f))}catch{}};
http.createServer(async(req,res)=>{
 const p=new URL(req.url,'http://x').pathname,send=(c,o)=>{res.writeHead(c,{'Content-Type':'application/json'});res.end(JSON.stringify(o))};
 try{
  const me=db.users.find(x=>x.id===sess.get(sid(req)));
  if(p.startsWith('/api/')){
   const r=p.slice(5),b=req.method==='POST'?await body(req):{};
   if(r==='login'){
    const x=db.users.find(x=>x.role===b.role&&x.name.toLowerCase()===String(b.name||'').trim().toLowerCase());
    if(!x||hash(b.password||'',x.salt)!==x.h)return send(401,{error:'Wrong name or password'});
    const t=crypto.randomBytes(24).toString('hex');sess.set(t,x.id);
    res.setHeader('Set-Cookie',`sid=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`);return send(200,{ok:1});
   }
   if(r==='logout'){sess.delete(sid(req));return send(200,{ok:1})}
   if(!me)return send(401,{error:'Login required'});
   const own=me.role==='owner',needOwner=()=>own||bad('Owner only');
   if(r==='state'){
    const o={me:{name:me.name,role:me.role},menu:db.menu,day:today()};
    if(own){o.users=db.users.filter(x=>x.role==='staff').map(x=>({id:x.id,name:x.name,salary:x.salary||0}));o.att=db.att;o.leaves=db.leaves;o.orders=db.orders}
    else{o.att=db.att.filter(a=>a.uid===me.id);o.leaves=db.leaves.filter(a=>a.uid===me.id)}
    return send(200,o);
   }
   if(r==='order'){
    const items=(b.items||[]).map(i=>{const m=db.menu.find(x=>x.id===i.id);return m&&i.q>0?{n:m.name,p:m.price,q:Math.floor(i.q)}:null}).filter(Boolean);
    if(!items.length)bad('Order is empty');if(!['Cash','UPI','Card'].includes(b.pay))bad('Choose payment mode');
    db.orders.push({id:uid(),ts:Date.now(),day:today(),items,total:items.reduce((s,i)=>s+i.p*i.q,0),pay:b.pay,by:me.name});save();return send(200,{ok:1});
   }
   if(r==='checkin'){
    if(own)bad('Staff only');if(db.att.some(a=>a.uid===me.id&&a.day===today()))bad('Already checked in today');
    const m=/^data:image\/jpeg;base64,(.+)$/.exec(b.photo||'');if(!m)bad('Photo required');
    const f=uid()+'.jpg';fs.writeFileSync(DIR+'/photos/'+f,Buffer.from(m[1],'base64'));
    db.att.push({id:uid(),uid:me.id,name:me.name,day:today(),ts:Date.now(),photo:f,status:'pending'});save();return send(200,{ok:1});
   }
   if(r==='leave'){
    if(own)bad('Staff only');if(!/^\d{4}-\d\d-\d\d$/.test(b.day||''))bad('Pick a date');
    const half=b.kind==='half';if(half&&(!b.from||!b.to))bad('Enter half-day timings');
    db.leaves.push({id:uid(),uid:me.id,name:me.name,day:b.day,kind:half?'half':'full',from:half?b.from:'',to:half?b.to:'',reason:String(b.reason||'').slice(0,200),ts:Date.now(),status:'pending'});save();return send(200,{ok:1});
   }
   if(r==='mypass'){if(String(b.password||'').length<4)bad('Password needs 4+ characters');me.salt=crypto.randomBytes(8).toString('hex');me.h=hash(b.password,me.salt);save();return send(200,{ok:1})}
   needOwner();
   if(r==='menu'){if(!b.name||!(b.price>0))bad('Name and price needed');db.menu.push({id:uid(),name:String(b.name).slice(0,60),cat:String(b.cat||'').slice(0,30),price:+b.price,img:savePhoto(b.photo)});}
   else if(r==='menu/photo'){const m=db.menu.find(m=>m.id===b.id),f=savePhoto(b.photo);if(m&&f){rmPhoto(m.img);m.img=f}}
   else if(r==='menu/del'){const m=db.menu.find(m=>m.id===b.id);if(m)rmPhoto(m.img);db.menu=db.menu.filter(m=>m.id!==b.id)}
   else if(r==='menu/price'){const m=db.menu.find(m=>m.id===b.id);if(m&&b.price>0)m.price=+b.price}
   else if(r==='staff'){
    const n=String(b.name||'').trim();if(!n||String(b.password||'').length<4)bad('Name and password (4+ characters) needed');
    if(db.users.some(u=>u.name.toLowerCase()===n.toLowerCase()))bad('That name exists');{const u=mk(n,'staff',b.password);u.salary=+b.salary||0;db.users.push(u)}
   }
   else if(r==='staff/pass'){const u=db.users.find(u=>u.id===b.id&&u.role==='staff');if(!u||String(b.password||'').length<4)bad('Password needs 4+ characters');u.salt=crypto.randomBytes(8).toString('hex');u.h=hash(b.password,u.salt)}
   else if(r==='staff/salary'){const u=db.users.find(u=>u.id===b.id);if(u)u.salary=+b.salary||0}
   else if(r==='staff/del')db.users=db.users.filter(u=>u.id!==b.id||u.role==='owner');
   else if(r==='review'){const x=(b.type==='leave'?db.leaves:db.att).find(a=>a.id===b.id);if(x)x.status=b.ok?'approved':'rejected'}
   else return send(404,{error:'Not found'});
   save();return send(200,{ok:1});
  }
  if(p.startsWith('/photos/')){
   if(!me)return send(401,{error:'Login required'});
   const f=path.join(DIR,'photos',path.basename(p));
   if(!fs.existsSync(f))return send(404,{});res.writeHead(200,{'Content-Type':'image/jpeg'});return fs.createReadStream(f).pipe(res);
  }
  const f=path.join(PUB,pages[p]||path.basename(p));
  if(!fs.existsSync(f))return send(404,{error:'Not found'});
  res.writeHead(200,{'Content-Type':types[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(res);
 }catch(e){send(400,{error:e.message})}
}).listen(PORT,()=>console.log('Cafe website running on port '+PORT));
