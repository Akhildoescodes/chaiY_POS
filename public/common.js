const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=ts=>new Date(ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN'),chip=(t,c)=>`<span class="tag ${c}">${E(t)}</span>`,tag=s=>chip(s,s);
let S={},TAB,CFG,cart={},pay='Cash',msg='',cat='All',cartOpen=false,tm;
async function api(p,b){const r=await fetch('/api/'+p,{method:b?'POST':'GET',headers:{'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Error');return j}
async function pic(f,max,sq){const b=await createImageBitmap(f),c=document.createElement('canvas'),x=c.getContext('2d');
 if(sq){const m=Math.min(b.width,b.height),k=Math.min(1,max/m);c.width=c.height=m*k;x.drawImage(b,(b.width-m)/2,(b.height-m)/2,m,m,0,0,c.width,c.height)}
 else{const k=Math.min(1,max/Math.max(b.width,b.height));c.width=b.width*k;c.height=b.height*k;x.drawImage(b,0,0,c.width,c.height)}
 return c.toDataURL('image/jpeg',.75)}
async function boot(cfg){CFG=cfg;TAB=TAB||Object.keys(cfg.tabs)[0];try{S=await api('state');if(S.me.role!==cfg.role)throw 0;draw()}catch{loginForm()}}
function loginForm(){$('#app').innerHTML=`<div class="login"><div class="logo">☕ chai<i>Y</i></div><div class="c" style="text-align:left"><b>${CFG.title} login</b><input id="u" placeholder="Your name" autocapitalize="none" value="${CFG.role==='owner'?'owner':''}"><input id="p" type="password" placeholder="Password" onkeydown="event.key==='Enter'&&doLogin()"><button class="b p big" onclick="doLogin()">Login</button><div id="er" class="bad" style="margin-top:8px"></div></div></div>`}
async function doLogin(){try{await api('login',{role:CFG.role,name:$('#u').value,password:$('#p').value});boot(CFG)}catch(e){$('#er').textContent=e.message}}
async function logout(){await api('logout',{});location.reload()}
function pw(){const p=prompt('Choose a new password (4+ characters)');if(p)act('mypass',{password:p},'Password changed')}
async function act(p,b,m){try{await api(p,b);msg=m||'';S=await api('state')}catch(e){msg=e.message}draw()}
function go(k){TAB=k;msg='';cartOpen=false;draw();scrollTo(0,0)}
function draw(){
 const t=CFG.tabs[TAB];
 $('#app').innerHTML=`<header><div class="logo">☕ chai<i>Y</i></div><div class="hr"><span class="mu">${E(S.me.name)}</span><button class="ic" title="Change password" onclick="pw()">🔑</button><button class="ic" title="Logout" onclick="logout()">Logout</button></div></header>
 <main>${msg?`<div class="toast">${E(msg)}</div>`:''}<h2>${t[0]}</h2>${t[2]()}</main>${TAB==='pos'?cartUI():''}
 <nav>${Object.entries(CFG.tabs).map(([k,v])=>`<button class="${TAB===k?'on':''}" onclick="go('${k}')"><span>${v[1]}</span>${v[0]}</button>`).join('')}</nav>`;
 if(msg){clearTimeout(tm);tm=setTimeout(()=>{msg='';const e=$('.toast');e&&e.remove()},4000)}
}
const cats=()=>['All',...new Set(S.menu.map(m=>m.cat||'Other'))],setCat=i=>{cat=cats()[i];draw()};
const ks=()=>Object.keys(cart).filter(k=>cart[k]>0&&S.menu.some(m=>m.id===k)),mi=k=>S.menu.find(m=>m.id===k),tot=()=>ks().reduce((s,k)=>s+cart[k]*mi(k).price,0);
function pos(){
 if(!S.menu.length)return '<div class="c mu">No items yet. The owner can add items with photos in the Menu tab.</div>';
 const cs=cats();if(!cs.includes(cat))cat='All';
 return `<div class="chips">${cs.map((c,i)=>`<button class="chip ${cat===c?'on':''}" onclick="setCat(${i})">${E(c)}</button>`).join('')}</div>
 <div class="g">${S.menu.filter(m=>cat==='All'||(m.cat||'Other')===cat).map(m=>`<button class="card" onclick="addC('${m.id}',1)">${m.img?`<img src="/photos/${E(m.img)}" loading="lazy" alt="">`:`<div class="noimg">${E(m.em||'☕')}</div>`}<div class="cn">${E(m.name)}</div><div class="cp">${money(m.price)}</div>${cart[m.id]>0?`<span class="badge">${cart[m.id]}</span>`:''}</button>`).join('')}</div>`;
}
function cartUI(){
 const k=ks();if(!k.length)return '';
 const n=k.reduce((s,x)=>s+cart[x],0);
 let h=`<button class="cbar" onclick="cartOpen=true;draw()"><span>${n} item${n>1?'s':''}</span><b>${money(tot())}</b><span>Review &amp; pay ›</span></button>`;
 if(cartOpen)h+=`<div class="ov" onclick="if(event.target===this){cartOpen=false;draw()}"><div class="sheet"><div class="r"><h2 style="margin:0">Order</h2><button class="b" onclick="cartOpen=false;draw()">Close</button></div>
 ${k.map(x=>`<div class="r" style="padding:10px 0;border-bottom:1px solid var(--bd)"><span>${E(mi(x).name)}<br><span class="mu">${money(mi(x).price)} each</span></span><span class="q"><button onclick="addC('${x}',-1)">−</button><b>${cart[x]}</b><button onclick="addC('${x}',1)">+</button></span><b>${money(mi(x).price*cart[x])}</b></div>`).join('')}
 <div class="r" style="margin:14px 0"><span>Total</span><b style="font-size:28px;font-family:var(--hf)">${money(tot())}</b></div>
 <div class="r" style="margin-bottom:12px">${['Cash','UPI','Card'].map(x=>`<button class="b ${pay===x?'p':''}" style="flex:1;padding:14px" onclick="pay='${x}';draw()">${x}</button>`).join('')}</div>
 <button class="b p big" onclick="bill()">Complete sale · ${pay}</button></div></div>`;
 return h;
}
function addC(k,d){cart[k]=Math.max(0,(cart[k]||0)+d);draw()}
async function bill(){const items=ks().map(k=>({id:k,q:cart[k]}));cart={};cartOpen=false;await act('order',{items,pay},'Sale saved ✓')}
