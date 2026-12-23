/* ===== Admin Dashboard · Project 93 (all data is generated in the browser) ===== */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const KEY='admin93',css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const m0=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n),m2=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const compact=n=>new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n);

/* ---- 1. fake data (the same numbers every time, thanks to a seeded random generator) ---- */
const FIRST=['Aarav','Priya','Rohan','Ananya','Liam','Emma','Noah','Olivia','Mateo','Sofia','Yuki','Hana','Omar','Layla','Chen','Mei','Lucas','Mia','Arjun','Diya','Ethan','Zara','Kabir','Isha'];
const LAST=['Sharma','Patel','Singh','Mehta','Smith','Johnson','Garcia','Brown','Tanaka','Kim','Khan','Ali','Wang','Silva','Muller','Rossi','Nair','Gupta','Das','Reddy'];
const PRODUCTS=[['Wireless Earbuds','Electronics',59],['Smart Watch','Electronics',129],['Mechanical Keyboard','Electronics',99],['Phone Case','Accessories',12],['Backpack','Accessories',45],['Running Shoes','Fashion',80],['Denim Jacket','Fashion',65],['Desk Lamp','Home',30],['Coffee Maker','Home',75],['Yoga Mat','Sports',25],['Dumbbell Set','Sports',90],['Notebook Pack','Stationery',9]];
const CATS=['Electronics','Accessories','Fashion','Home','Sports','Stationery'],COUNTRIES=['India','USA','UK','Germany','Canada','Australia'],PAY=['Card','UPI','PayPal','Cash on delivery'];
const STATUS=['Completed','Pending','Refunded','Cancelled'],SCOL={Completed:'#34d399',Pending:'#fbbf24',Refunded:'#8b5cf6',Cancelled:'#f87171'},CCOL=['#8b5cf6','#22d3ee','#34d399','#fbbf24','#f472b6','#fb923c'];
function makeData(){
  let s=42;const R=()=>(s=s*16807%2147483647)/2147483647,pick=a=>a[Math.floor(R()*a.length)],now=new Date();
  const cust=Array.from({length:70},()=>{const f=pick(FIRST),l=pick(LAST);return {name:f+' '+l,email:(f+'.'+l).toLowerCase()+'@example.com'}});
  const out=[];
  for(let i=0;i<520;i++){
    const ago=Math.floor(180*Math.pow(R(),1.25)),p=pick(PRODUCTS),c=pick(cust),qty=1+Math.floor(R()*R()*3),r=R();      // more orders in recent days, so the business "grows"
    let status=r<.72?'Completed':r<.84?'Pending':r<.92?'Refunded':'Cancelled';if(ago>14&&status=='Pending')status='Completed';
    const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-ago,8+Math.floor(R()*13),Math.floor(R()*60));
    out.push({ago,ts:d.getTime(),customer:c.name,email:c.email,product:p[0],cat:p[1],qty,amount:Math.round(p[2]*qty*(.9+R()*.2)*100)/100,status,country:pick(COUNTRIES),pay:pick(PAY)});
  }
  out.sort((a,b)=>a.ts-b.ts).forEach((o,i)=>{o.n=1001+i;o.id='#'+o.n});return out;
}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY))||{};return {range:[7,30,90].includes(d.range)?d.range:30,size:[10,25,50].includes(d.size)?d.size:10,mini:!!d.mini,over:d.over||{}}}catch(e){return {range:30,size:10,mini:false,over:{}}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let S=load();const ORD=makeData();ORD.forEach(o=>{if(S.over[o.id])o.status=S.over[o.id]});          // status changes you made are re-applied after a refresh
const T={q:'',status:'',cat:'',k:'n',dir:-1,page:1};

/* ---- 2. numbers (KPIs) ---- */
const inCur=()=>ORD.filter(o=>o.ago<S.range),inPrev=()=>ORD.filter(o=>o.ago>=S.range&&o.ago<2*S.range);
function stats(list){const done=list.filter(o=>o.status=='Completed'),rev=done.reduce((s,o)=>s+o.amount,0);return {rev,orders:list.length,aov:done.length?rev/done.length:0,refund:list.length?list.filter(o=>o.status=='Refunded').length/list.length*100:0}}
function kpis(){
  const a=stats(inCur()),b=stats(inPrev()),box=$('#kp');box.innerHTML='';
  [['💰','Revenue',m0(a.rev),a.rev,b.rev,0,'#8b5cf6'],['🧾','Orders',a.orders,a.orders,b.orders,0,'#22d3ee'],['🛒','Average order',m2(a.aov),a.aov,b.aov,0,'#34d399'],['↩️','Refund rate',a.refund.toFixed(1)+'%',a.refund,b.refund,1,'#f472b6']].forEach(([ic,l,v,c,p,inv,col])=>{
    const k=h('div','k'),d=p?(inv?c-p:(c-p)/p*100):0,good=inv?d<=0:d>=0,dl=h('div','dl '+(good?'up':'dn'),(d>=0?'▲ ':'▼ ')+Math.abs(d).toFixed(1)+(inv?' pp':'%')+' vs previous');
    k.style.setProperty('--kc',col);k.append(h('div','ic',ic),h('small','',l),h('b','',v),dl);box.append(k)});
}

/* ---- 3. canvas charts (no libraries) ---- */
function fit(c){const r=devicePixelRatio||1,w=c.clientWidth,hh=c.clientHeight;if(!w)return null;c.width=w*r;c.height=hh*r;const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,hh);return [x,w,hh]}
const nice=m=>{const p=Math.pow(10,Math.floor(Math.log10(m))),n=m/p;return (n<=1?1:n<=2?2:n<=5?5:10)*p};
let LC=null;
function lineData(){
  const cur=Array(S.range).fill(0),prev=Array(S.range).fill(0),labels=[],now=new Date();
  ORD.forEach(o=>{if(o.status!='Completed')return;if(o.ago<S.range)cur[S.range-1-o.ago]+=o.amount;else if(o.ago<2*S.range)prev[2*S.range-1-o.ago]+=o.amount});
  for(let i=0;i<S.range;i++)labels.push(new Date(now.getFullYear(),now.getMonth(),now.getDate()-(S.range-1-i)));
  LC={cur,prev,labels,hover:-1};
}
function drawLine(){
  const f=fit($('#c1'));if(!f||!LC)return;const [x,w,hh]=f,{cur,prev,labels,hover}=LC,P={l:46,r:10,t:10,b:24},cw=w-P.l-P.r,ch=hh-P.t-P.b,mx=nice(Math.max(...cur,...prev,1)),n=cur.length;
  const X=i=>P.l+(n>1?i/(n-1):.5)*cw,Y=v=>P.t+ch-v/mx*ch,mu=css('--mu'),bd=css('--bd'),a2=css('--ac2');
  x.font='11.5px system-ui';x.fillStyle=mu;x.strokeStyle=bd;x.lineWidth=1;x.textAlign='right';
  for(let i=0;i<=4;i++){const v=mx*i/4,y=Y(v);x.beginPath();x.moveTo(P.l,y);x.lineTo(w-P.r,y);x.stroke();x.fillText('$'+compact(v),P.l-6,y+4)}
  const step=Math.ceil(n/7);labels.forEach((d,i)=>{if(i==n-1||(i%step==0&&n-1-i>step/2)){x.textAlign=i==n-1?'right':i==0?'left':'center';x.fillText(d.toLocaleDateString(undefined,{day:'numeric',month:'short'}),i==n-1?w-P.r:i==0?P.l:X(i),hh-6)}});x.textAlign='center';
  const path=a=>{x.beginPath();a.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)))};
  x.setLineDash([5,5]);x.strokeStyle=mu;x.globalAlpha=.55;x.lineWidth=1.5;path(prev);x.stroke();x.setLineDash([]);x.globalAlpha=1;
  const g=x.createLinearGradient(0,P.t,0,P.t+ch);g.addColorStop(0,a2+'66');g.addColorStop(1,a2+'00');
  path(cur);x.strokeStyle=a2;x.lineWidth=2.5;x.lineJoin='round';x.stroke();x.lineTo(X(n-1),P.t+ch);x.lineTo(X(0),P.t+ch);x.closePath();x.fillStyle=g;x.fill();
  const tip=$('#tip');
  if(hover>=0){const px=X(hover);x.strokeStyle=mu;x.setLineDash([4,4]);x.beginPath();x.moveTo(px,P.t);x.lineTo(px,P.t+ch);x.stroke();x.setLineDash([]);
    x.beginPath();x.arc(px,Y(cur[hover]),5,0,7);x.fillStyle=a2;x.fill();x.strokeStyle=css('--card');x.lineWidth=2;x.stroke();
    tip.hidden=false;tip.textContent=labels[hover].toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})+' · '+m0(cur[hover])+' (before: '+m0(prev[hover])+')';
    tip.style.left=Math.min(Math.max(px-tip.offsetWidth/2,0),w-tip.offsetWidth)+'px';tip.style.top='-4px'}else tip.hidden=true;
}
$('#c1').onpointermove=e=>{if(!LC)return;const r=e.target.getBoundingClientRect(),n=LC.cur.length,i=Math.round((e.clientX-r.left-46)/(r.width-56)*(n-1));LC.hover=Math.min(n-1,Math.max(0,i));drawLine()};
$('#c1').onpointerleave=()=>{if(LC){LC.hover=-1;drawLine()}};
function drawDonut(){
  const tot={};inCur().forEach(o=>{if(o.status=='Completed')tot[o.cat]=(tot[o.cat]||0)+o.amount});
  const ent=CATS.map((c,i)=>[c,tot[c]||0,CCOL[i]]).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]),all=ent.reduce((s,e)=>s+e[1],0),lg=$('#lg');lg.innerHTML='';
  ent.forEach(([c,v,col])=>{const li=h('li'),i=h('i');i.style.background=col;li.append(i,h('em','',c),h('span','',Math.round(v/all*100)+'%'));lg.append(li)});
  const f=fit($('#c2'));if(!f)return;const [x,w,hh]=f,cx=w/2,cy=hh/2,R=Math.min(w,hh)/2-4,r=R*.62;x.textAlign='center';
  if(!all){x.fillStyle=css('--mu');x.fillText('No sales in this period',cx,cy);return}
  let a=-Math.PI/2;ent.forEach(([,v,col])=>{const sl=v/all*Math.PI*2;x.beginPath();x.arc(cx,cy,R,a,a+sl);x.arc(cx,cy,r,a+sl,a,true);x.closePath();x.fillStyle=col;x.fill();x.strokeStyle=css('--card');x.lineWidth=2;x.stroke();a+=sl});
  x.fillStyle=css('--mu');x.font='12px system-ui';x.fillText('Revenue',cx,cy-6);x.fillStyle=css('--tx');x.font='bold 19px system-ui';x.fillText('$'+compact(all),cx,cy+17);
}

/* ---- 4. overview page ---- */
function overview(){
  kpis();lineData();drawLine();drawDonut();const cur=inCur();
  const prod={};cur.forEach(o=>{if(o.status=='Completed')prod[o.product]=(prod[o.product]||0)+o.amount});
  const top=Object.entries(prod).sort((a,b)=>b[1]-a[1]).slice(0,5),mx=top.length?top[0][1]:1,tp=$('#tp');tp.innerHTML='';
  top.forEach(([n,v])=>{const d=h('div','bt'),r=h('div'),tr=h('div','tr2'),i=h('i');r.append(h('span','',n),h('b','',m0(v)));i.style.width=v/mx*100+'%';tr.append(i);d.append(r,tr);tp.append(d)});
  if(!top.length)tp.append(h('small','','No completed sales in this period.'));
  const cnt={};STATUS.forEach(s=>cnt[s]=0);cur.forEach(o=>cnt[o.status]++);const sb=$('#sbar'),sl=$('#sl');sb.innerHTML='';sl.innerHTML='';
  STATUS.forEach(s=>{const i=h('i');i.style.cssText='width:'+(cur.length?cnt[s]/cur.length*100:0)+'%;background:'+SCOL[s];i.title=s+': '+cnt[s];sb.append(i);
    const li=h('li'),d=h('i');d.style.background=SCOL[s];li.append(d,h('em','',s),h('span','',cnt[s]));sl.append(li)});
  const rc=$('#rc');rc.innerHTML='';cur.slice().sort((a,b)=>b.ts-a.ts).slice(0,6).forEach(o=>{
    const r=h('div','rcr'),l=h('div'),rt=h('div');l.append(h('b','',o.customer),h('small','',o.product+' · '+new Date(o.ts).toLocaleDateString(undefined,{day:'numeric',month:'short'})));
    rt.style.textAlign='right';rt.append(h('b','',m2(o.amount)),h('br'),h('span','bd s-'+o.status,o.status));r.append(l,rt);r.onclick=()=>openOrder(o);rc.append(r)});
}

/* ---- 5. orders table: filter, sort, paginate ---- */
const COLS=[['n','Order'],['customer','Customer'],['product','Product'],['cat','Category'],['amount','Amount','n'],['status','Status'],['ts','Date']];
function filtered(){
  const q=T.q.toLowerCase(),list=ORD.filter(o=>o.ago<S.range&&(!T.status||o.status==T.status)&&(!T.cat||o.cat==T.cat)&&(!q||(o.id+' '+o.customer+' '+o.product).toLowerCase().includes(q)));
  return list.sort((a,b)=>{const x=a[T.k],y=b[T.k];return (typeof x=='string'?x.localeCompare(y):x-y)*T.dir});
}
function drawTable(){
  const list=filtered(),pages=Math.max(1,Math.ceil(list.length/S.size));T.page=Math.min(T.page,pages);
  const hd=$('#th2');hd.innerHTML='';const tr=h('tr');COLS.forEach(([k,l,c])=>{const th=h('th',(c||'')+(T.k==k?' on'+(T.dir<0?' desc':''):''),l);th.onclick=()=>{T.dir=T.k==k?-T.dir:(k=='customer'||k=='product'||k=='cat'?1:-1);T.k=k;T.page=1;drawTable()};th.setAttribute('aria-sort',T.k==k?(T.dir>0?'ascending':'descending'):'none');tr.append(th)});hd.append(tr);
  const tb=$('#tbd');tb.innerHTML='';const from=(T.page-1)*S.size,rows=list.slice(from,from+S.size);
  rows.forEach(o=>{const r=h('tr');r.tabIndex=0;r.append(h('td','',o.id),h('td','',o.customer),h('td','',o.product),h('td','',o.cat),h('td','n',m2(o.amount)));
    const st=h('td'),b=h('span','bd s-'+o.status,o.status);st.append(b);r.append(st,h('td','',new Date(o.ts).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})));
    r.onclick=()=>openOrder(o);r.onkeydown=e=>{if(e.key=='Enter')openOrder(o)};tb.append(r)});
  $('#em').hidden=list.length>0;$('#pi').textContent=list.length?'Showing '+(from+1)+'–'+(from+rows.length)+' of '+list.length+' orders':'0 orders';
  const pn=$('#pn');pn.innerHTML='';const btn=(l,p,dis,on)=>{const b=h('button',on?'on':'',l);b.disabled=dis;b.onclick=()=>{T.page=p;drawTable()};if(on)b.setAttribute('aria-current','page');pn.append(b)};
  btn('◀',T.page-1,T.page==1);let last=0;
  for(let p=1;p<=pages;p++)if(p==1||p==pages||Math.abs(p-T.page)<=1){if(p-last>1)pn.append(h('span','','…'));btn(p,p,false,p==T.page);last=p}
  btn('▶',T.page+1,T.page==pages);
}
(function setupFilters(){
  const c=$('#cat');c.append(new Option('All categories',''));CATS.forEach(x=>c.append(new Option(x,x)));
  const st=$('#st');[['','All'],...STATUS.map(s=>[s,s])].forEach(([v,l])=>{const b=h('button',v==''?'on':'',l);b.onclick=()=>{T.status=v;T.page=1;[...st.children].forEach(x=>x.classList.toggle('on',x==b));drawTable()};st.append(b)});
  c.onchange=()=>{T.cat=c.value;T.page=1;drawTable()};let t;$('#q').oninput=()=>{clearTimeout(t);t=setTimeout(()=>{T.q=$('#q').value.trim();T.page=1;drawTable()},200)};
  $('#ps').value=S.size;$('#ps').onchange=()=>{S.size=+$('#ps').value;T.page=1;save();drawTable()};
})();

/* ---- 6. CSV export (all filtered rows, not only the current page) ---- */
$('#ex').onclick=()=>{
  const q=v=>'"'+String(v).replace(/"/g,'""')+'"',safe=s=>/^[=+\-@]/.test(s)?"'"+s:s;       // a leading = + - @ could run as a spreadsheet formula, so it gets a ' in front
  const rows=filtered().map(o=>[o.id,new Date(o.ts).toISOString().slice(0,10),safe(o.customer),o.email,safe(o.product),o.cat,o.qty,o.amount.toFixed(2),o.status,o.country,o.pay].map(q).join(','));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeffOrder,Date,Customer,Email,Product,Category,Quantity,Amount,Status,Country,Payment\n'+rows.join('\n')],{type:'text/csv'}));
  a.download='orders-'+new Date().toISOString().slice(0,10)+'.csv';a.click();URL.revokeObjectURL(a.href);
};

/* ---- 7. order details drawer (you can change the status) ---- */
let cur=null;
function openOrder(o){
  cur=o;$('#dt').textContent='Order '+o.id;const b=$('#db');b.innerHTML='';const dl=h('dl','dl2');
  [['Customer',o.customer],['Email',o.email],['Product',o.product],['Category',o.cat],['Quantity',o.qty],['Amount',m2(o.amount)],['Date',new Date(o.ts).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})],['Country',o.country],['Payment',o.pay]].forEach(([k,v])=>{dl.append(h('dt','',k),h('dd','',v))});
  const sp=h('span','bd s-'+o.status,o.status);dl.append(h('dt','','Status'));const dd=h('dd');dd.append(sp);dl.append(dd);b.append(dl);
  const row=h('div','dst'),sel=h('select');sel.setAttribute('aria-label','Change status');STATUS.forEach(s=>sel.append(new Option(s,s)));sel.value=o.status;
  const sv=h('button','pri','Save status');sv.onclick=()=>{o.status=sel.value;S.over[o.id]=o.status;save();sp.className='bd s-'+o.status;sp.textContent=o.status;refresh()};row.append(sel,sv);b.append(row);
  $('#dr').hidden=$('#dov').hidden=false;sel.focus();
}
function closeOrder(){$('#dr').hidden=$('#dov').hidden=true;cur=null}
$('#dx').onclick=$('#dov').onclick=closeOrder;addEventListener('keydown',e=>{if(e.key=='Escape'){closeOrder();document.body.classList.remove('open');$('#ov').hidden=true}});

/* ---- 8. routing, sidebar, theme, period ---- */
function refresh(){route()}
function route(){
  const r=location.hash=='#orders'?'orders':'overview';
  $('#v-overview').hidden=r!='overview';$('#v-orders').hidden=r!='orders';$('#ttl').textContent=r=='orders'?'Orders':'Overview';document.title=(r=='orders'?'Orders':'Overview')+' · Admin Dashboard';
  document.querySelectorAll('#nv a').forEach(a=>a.classList.toggle('on',a.dataset.r==r));
  if(r=='overview')overview();else drawTable();
  document.body.classList.remove('open');$('#ov').hidden=true;
}
addEventListener('hashchange',()=>{T.page=1;route()});
$('#rg').value=S.range;$('#rg').onchange=()=>{S.range=+$('#rg').value;T.page=1;save();route()};
document.body.classList.toggle('mini',S.mini);$('#cl').onclick=()=>{S.mini=!S.mini;document.body.classList.toggle('mini',S.mini);save();setTimeout(redraw,300)};
$('#mb').onclick=()=>{document.body.classList.add('open');$('#ov').hidden=false};$('#ov').onclick=()=>{document.body.classList.remove('open');$('#ov').hidden=true};
const root=document.documentElement;function theme(t){root.dataset.theme=t;$('#th span').textContent=t=='dark'?'🌙':'☀️';try{localStorage.setItem('theme93',t)}catch(e){}redraw()}
$('#th').onclick=()=>theme(root.dataset.theme=='dark'?'light':'dark');
function redraw(){if(!$('#v-overview').hidden){drawLine();drawDonut()}}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(redraw,120)});
$('#th span').textContent=root.dataset.theme=='dark'?'🌙':'☀️';route();
