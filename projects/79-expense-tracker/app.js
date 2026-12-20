/* ===== Expense Tracker · Project 79 ===== */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const KEY='expense79',uid=()=>Math.random().toString(36).slice(2,9);
const CATS={Food:['🍔','#f59e0b'],Transport:['🚌','#22d3ee'],Shopping:['🛍️','#f472b6'],Bills:['💡','#8b5cf6'],Health:['💊','#34d399'],Fun:['🎬','#fb7185'],Other:['📦','#94a3b8']};
const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(n);
const compact=n=>new Intl.NumberFormat('en-IN',{notation:'compact',maximumFractionDigits:1}).format(n);
const pad=n=>String(n).padStart(2,'0'),ymd=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const sum=a=>a.reduce((s,t)=>s+t.amt,0);

/* ---- data ---- */
function seed(){
  const mk=(title,amt,cat,off,day)=>({id:uid(),title,amt,cat,date:ymd(new Date(new Date().getFullYear(),new Date().getMonth()-off,day))});
  return {budget:20000,tx:[mk('Groceries',2450,'Food',0,2),mk('Metro card',500,'Transport',0,3),mk('Electricity bill',1800,'Bills',0,4),mk('Movie night',700,'Fun',0,5),
   mk('Sneakers',3200,'Shopping',1,10),mk('Restaurant',1400,'Food',1,14),mk('Pharmacy',650,'Health',1,18),mk('Internet bill',999,'Bills',1,20),
   mk('Groceries',3100,'Food',2,6),mk('Cab rides',1200,'Transport',2,12),mk('Concert',2500,'Fun',3,22),mk('Groceries',2800,'Food',4,8),mk('Gift',1500,'Other',5,15)]};
}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.tx))return d}catch(e){}return seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let S=load(),ym=ymd().slice(0,7),editId=null,trash=null,tT,clT;
const monthTx=()=>S.tx.filter(t=>t.date.startsWith(ym));

/* ---- render ---- */
function render(){
  const [y,m]=ym.split('-').map(Number);
  $('#ml').textContent=new Date(y,m-1,1).toLocaleDateString(undefined,{month:'long',year:'numeric'});
  $('#nx').disabled=ym>=ymd().slice(0,7);
  summary();list();charts();
}
function summary(){
  const mt=monthTx(),sp=sum(mt),b=S.budget||0,pct=b?sp/b*100:0;
  $('#sp').textContent=money(sp);$('#bg').value=b||'';
  const bar=$('#bar i');bar.style.width=Math.min(100,pct)+'%';bar.style.background=pct>=100?'var(--bad)':pct>=75?'var(--warn)':'var(--ok)';
  $('#rm').textContent=b?(sp<=b?money(b-sp)+' left':money(sp-b)+' over budget'):'Set a monthly budget →';
  const [y,m]=ym.split('-').map(Number),days=ym==ymd().slice(0,7)?new Date().getDate():new Date(y,m,0).getDate();
  $('#av').textContent=money(sp/days);$('#ct').textContent=mt.length;
  const tot=totals(mt),top=Object.entries(tot).sort((a,b)=>b[1]-a[1])[0];
  $('#tc').textContent=top?CATS[top[0]][0]+' '+top[0]:'—';
}
function totals(a){const o={};a.forEach(t=>o[t.cat]=(o[t.cat]||0)+t.amt);return o}
function list(){
  const q=$('#fq').value.toLowerCase(),fc=$('#fc').value,ul=$('#ls');ul.innerHTML='';
  const rows=monthTx().filter(t=>(!fc||t.cat==fc)&&t.title.toLowerCase().includes(q)).sort((a,b)=>a.date<b.date?1:-1);
  if(!rows.length)ul.append(h('li','empty','No transactions found'));
  rows.forEach(t=>{
    const li=h('li'),ic=h('div','ic',CATS[t.cat][0]),info=h('div','info');ic.style.background=CATS[t.cat][1]+'33';
    info.append(h('b','',t.title),h('small','',t.cat+' · '+new Date(t.date+'T00:00').toLocaleDateString(undefined,{day:'numeric',month:'short'})));
    const ed=h('button','','✎'),de=h('button','','🗑');ed.title='Edit';de.title='Delete';ed.onclick=()=>edit(t);de.onclick=()=>remove(t);
    li.append(ic,info,h('span','amt',money(t.amt)),ed,de);ul.append(li)});
}

/* ---- canvas charts (no libraries) ---- */
function fit(c){const r=devicePixelRatio||1,w=c.clientWidth,hh=c.clientHeight;c.width=w*r;c.height=hh*r;const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,hh);return [x,w,hh]}
function charts(){doughnut();bars()}
function doughnut(){
  const [x,w,hh]=fit($('#dn')),lg=$('#lg');lg.innerHTML='';
  const ent=Object.entries(totals(monthTx())).sort((a,b)=>b[1]-a[1]),all=ent.reduce((s,e)=>s+e[1],0),cx=w/2,cy=hh/2,R=Math.min(w,hh)/2-6,r=R*.62;
  x.textAlign='center';x.fillStyle='#8b98b8';
  if(!all){x.font='14px system-ui';x.fillText('No expenses this month',cx,cy);return}
  let a=-Math.PI/2;
  ent.forEach(([c,v])=>{const s=v/all*Math.PI*2;x.beginPath();x.arc(cx,cy,R,a,a+s);x.arc(cx,cy,r,a+s,a,true);x.closePath();x.fillStyle=CATS[c][1];x.fill();x.strokeStyle='#0e1530';x.lineWidth=2;x.stroke();a+=s;
    const li=h('li'),dot=h('i');dot.style.background=CATS[c][1];li.append(dot,h('em','',c),h('span','',Math.round(v/all*100)+'%'));lg.append(li)});
  x.fillStyle='#8b98b8';x.font='12px system-ui';x.fillText('Total',cx,cy-8);x.fillStyle='#e8eeff';x.font='bold 18px system-ui';x.fillText(compact(all),cx,cy+14);
}
function bars(){
  const [x,w,hh]=fit($('#br')),[y,m]=ym.split('-').map(Number),data=[];
  for(let i=5;i>=0;i--){const d=new Date(y,m-1-i,1),k=d.getFullYear()+'-'+pad(d.getMonth()+1);data.push([d.toLocaleDateString(undefined,{month:'short'}),sum(S.tx.filter(t=>t.date.startsWith(k))),k==ym])}
  const max=Math.max(...data.map(d=>d[1]),1),bw=w/6,base=hh-24;x.textAlign='center';
  data.forEach(([l,v,on],i)=>{
    const bh=Math.max(v?3:0,(base-26)*v/max),bx=i*bw+bw*.2,ww=bw*.6,by=base-bh;
    const g=x.createLinearGradient(0,by,0,base);g.addColorStop(0,on?'#22d3ee':'#8b5cf6');g.addColorStop(1,on?'#8b5cf6':'#4c3a99');
    x.fillStyle=g;x.beginPath();x.roundRect?x.roundRect(bx,by,ww,bh,6):x.rect(bx,by,ww,bh);x.fill();
    x.fillStyle=on?'#e8eeff':'#8b98b8';x.font='12px system-ui';x.fillText(l,bx+ww/2,hh-6);if(v)x.fillText(compact(v),bx+ww/2,by-6)});
}

/* ---- form ---- */
Object.keys(CATS).forEach(c=>{$('#c').append(new Option(CATS[c][0]+' '+c,c));$('#fc').append(new Option(CATS[c][0]+' '+c,c))});
$('#fc').prepend(new Option('All categories',''));$('#fc').value='';$('#d').value=ymd();
$('#f').onsubmit=e=>{e.preventDefault();
  const t=$('#t').value.trim(),a=parseFloat($('#a').value),d=$('#d').value;
  if(!t)return err('Please enter a title.');if(!isFinite(a)||a<=0)return err('Amount must be greater than 0.');if(!d)return err('Pick a date.');
  err('');const rec={title:t,amt:Math.round(a*100)/100,cat:$('#c').value,date:d};
  if(editId)Object.assign(S.tx.find(x=>x.id==editId),rec);else S.tx.push({id:uid(),...rec});
  ym=d.slice(0,7);resetForm();save();render();
};
function err(m){$('#er').textContent=m}
function resetForm(){editId=null;$('#f').reset();$('#d').value=ymd();$('#fh').textContent='Add expense';$('#sb').textContent='Add';$('#cn').hidden=true}
function edit(t){editId=t.id;$('#t').value=t.title;$('#a').value=t.amt;$('#c').value=t.cat;$('#d').value=t.date;
  $('#fh').textContent='Edit expense';$('#sb').textContent='Update';$('#cn').hidden=false;$('#t').focus();scrollTo({top:0,behavior:'smooth'})}
$('#cn').onclick=resetForm;
function remove(t){trash={t,i:S.tx.indexOf(t)};S.tx=S.tx.filter(x=>x!=t);if(editId==t.id)resetForm();save();render();toast('Expense deleted')}
function toast(m){$('#tmsg').textContent=m;$('#toast').hidden=false;clearTimeout(tT);tT=setTimeout(()=>$('#toast').hidden=true,4500)}
$('#undo').onclick=()=>{if(trash){S.tx.splice(trash.i,0,trash.t);trash=null;save();render()}$('#toast').hidden=true};

/* ---- controls ---- */
$('#pv').onclick=()=>shift(-1);$('#nx').onclick=()=>shift(1);
function shift(n){const [y,m]=ym.split('-').map(Number),d=new Date(y,m-1+n,1);ym=d.getFullYear()+'-'+pad(d.getMonth()+1);render()}
$('#bg').onchange=()=>{S.budget=Math.max(0,parseFloat($('#bg').value)||0);save();summary()};
$('#fc').onchange=$('#fq').oninput=list;
$('#cl').onclick=()=>{const b=$('#cl');if(b.dataset.s){S.tx=[];save();render();b.textContent='Clear all';delete b.dataset.s;clearTimeout(clT);return}
  b.dataset.s=1;b.textContent='Sure? Click again';clT=setTimeout(()=>{b.textContent='Clear all';delete b.dataset.s},3000)};
$('#ex').onclick=()=>{
  const q=v=>'"'+String(v).replace(/"/g,'""')+'"',safe=s=>/^[=+\-@]/.test(s)?"'"+s:s;
  const rows=S.tx.slice().sort((a,b)=>a.date<b.date?1:-1).map(t=>[t.date,safe(t.title),t.cat,t.amt].map(q).join(','));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeffDate,Title,Category,Amount\n'+rows.join('\n')],{type:'text/csv'}));
  a.download='expenses-'+ymd()+'.csv';a.click();URL.revokeObjectURL(a.href)};
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(charts,120)});
render();
