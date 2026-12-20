/* ===== Habit Tracker · Project 80 ===== */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const KEY='habit80',uid=()=>Math.random().toString(36).slice(2,9);
const ICONS=['💧','📖','🏃','🧘','💤','🍎','✍️','🎸','💻','🧹'],COLORS=['#22d3ee','#8b5cf6','#34d399','#f59e0b','#f472b6','#fb7185'];

/* ---- dates (always local time) ---- */
const pad=n=>String(n).padStart(2,'0'),ymd=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),parse=s=>new Date(s+'T00:00:00');

/* ---- data: [{id,name,icon,color,created,log:{'2026-12-20':1}}] ---- */
function seed(){let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  const mk=(name,icon,color,p,streak)=>{const log={};for(let i=1;i<=110;i++)if(i<=streak||rnd()<p)log[ymd(add(new Date(),-i))]=1;return {id:uid(),name,icon,color,created:ymd(add(new Date(),-110)),log}};
  return [mk('Drink 2L water','💧','#22d3ee',.85,4),mk('Read 20 minutes','📖','#8b5cf6',.65,0),mk('Workout','🏃','#34d399',.5,2)]}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(d))return d}catch(e){}return seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(H))}catch(e){}}
let H=load(),editId=null,fIcon=ICONS[0],fColor=COLORS[0],trash=null,tT,day=ymd();

/* ---- logic ---- */
function streaks(hb){
  let cur=0,d=hb.log[ymd()]?new Date():add(new Date(),-1);          // today not done yet? the streak is still alive
  while(hb.log[ymd(d)]){cur++;d=add(d,-1)}
  let best=0,run=0,prev=null;
  Object.keys(hb.log).sort().forEach(s=>{run=prev&&ymd(add(prev,1))==s?run+1:1;prev=parse(s);best=Math.max(best,run)});
  return {cur,best};
}
function rate30(hb){let n=0,days=Math.min(30,Math.round((parse(ymd())-parse(hb.created))/864e5)+1);for(let i=0;i<30;i++)if(hb.log[ymd(add(new Date(),-i))])n++;return Math.min(100,Math.round(n/days*100))}
function toggle(hb,s){if(s>ymd())return;hb.log[s]?delete hb.log[s]:hb.log[s]=1;save();render()}
function cells(weeks){const t=new Date(),start=add(t,-((t.getDay()+6)%7)-(weeks-1)*7);return Array.from({length:weeks*7},(_,i)=>add(start,i))} // Monday-first columns

/* ---- render ---- */
function render(){
  day=ymd();const t=day;$('#dt').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const n=H.length,dn=H.filter(x=>x.log[t]).length,p=n?Math.round(dn/n*100):0;
  $('#ring').style.setProperty('--p',p);$('#rp').textContent=p+'%';$('#rt').textContent=dn+' of '+n+' done';
  $('#rm').textContent=!n?'Add your first habit':dn==n?'Perfect day! 🎉':(n-dn)+' to go';
  $('#s1').textContent=Math.max(0,...H.map(x=>streaks(x).cur))+' 🔥';
  $('#s2').textContent=H.reduce((s,x)=>s+Object.keys(x.log).length,0);
  $('#s3').textContent=n?Math.round(H.reduce((s,x)=>s+rate30(x),0)/n)+'%':'—';
  overall();const g=$('#grid');g.innerHTML='';
  if(!n)g.append(h('div','empty','No habits yet. Click “+ New habit” to start your first streak.'));
  H.forEach(hb=>g.append(habitCard(hb)));
}
function overall(){
  const hm=$('#hma');hm.innerHTML='';hm.style.setProperty('--c','#22d3ee');
  cells(26).forEach(d=>{const s=ymd(d),i=h('i');
    if(s>day)i.className='fut';else{const act=H.filter(x=>x.created<=s),f=act.length?act.filter(x=>x.log[s]).length/act.length:0;
      if(f){i.className='on';i.style.opacity=.3+.7*f}i.title=d.toLocaleDateString(undefined,{day:'numeric',month:'short'})+' · '+Math.round(f*100)+'% done'}
    hm.append(i)});
}
function habitCard(hb){
  const c=h('article','card hc'),st=streaks(hb),t=ymd();c.style.setProperty('--c',hb.color);
  const hh=h('div','hh'),ic=h('div','ic',hb.icon),ed=h('button','sm','✎'),de=h('button','sm','🗑');ed.title='Edit';de.title='Delete';ed.onclick=()=>openDlg(hb);de.onclick=()=>remove(hb);
  hh.append(ic,h('strong','',hb.name),ed,de);
  const wk=h('div','wk');
  for(let i=6;i>=0;i--){const d=add(new Date(),-i),s=ymd(d),b=h('button',(hb.log[s]?'on ':'')+(i?'':'td'));b.setAttribute('aria-pressed',!!hb.log[s]);
    b.title=d.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'short'});b.append(h('span','',d.toLocaleDateString(undefined,{weekday:'narrow'})),h('b','',d.getDate()));b.onclick=()=>toggle(hb,s);wk.append(b)}
  const stats=h('div','stats');[['Current',st.cur+(st.cur>=3?' 🔥':'')],['Best',st.best],['30 days',rate30(hb)+'%']].forEach(([l,v])=>{const d=h('div');d.append(h('b','',v),h('small','',l));stats.append(d)});
  const hm=h('div','hm ed');cells(20).forEach(d=>{const s=ymd(d),i=h('i',s>t?'fut':hb.log[s]?'on':'');i.title=d.toLocaleDateString(undefined,{day:'numeric',month:'short'})+(hb.log[s]?' · done':'');if(s<=t)i.onclick=()=>toggle(hb,s);hm.append(i)});
  const done=h('button','done'+(hb.log[t]?' on':''),hb.log[t]?'✓ Done today':'Mark done today');done.onclick=()=>toggle(hb,t);
  c.append(hh,wk,stats,hm,done);return c;
}

/* ---- dialog (add / edit) ---- */
function picker(box,list,get,set,render_){box.innerHTML='';list.forEach(v=>{const b=h('button',get()==v?'sel':'',render_?'':v);if(render_)b.style.background=v;b.type='button';b.onclick=()=>{set(v);picker(box,list,get,set,render_)};box.append(b)})}
function openDlg(hb){editId=hb?hb.id:null;fIcon=hb?hb.icon:ICONS[0];fColor=hb?hb.color:COLORS[0];$('#nm').value=hb?hb.name:'';$('#dh').textContent=hb?'Edit habit':'New habit';
  picker($('#ip'),ICONS,()=>fIcon,v=>fIcon=v);picker($('#cp'),COLORS,()=>fColor,v=>fColor=v,1);$('#dlg').showModal();$('#nm').focus()}
$('#nw').onclick=()=>openDlg();$('#cn').onclick=()=>$('#dlg').close();
$('#form').onsubmit=e=>{e.preventDefault();const name=$('#nm').value.trim();if(!name)return;
  if(editId)Object.assign(H.find(x=>x.id==editId),{name,icon:fIcon,color:fColor});else H.push({id:uid(),name,icon:fIcon,color:fColor,created:ymd(),log:{}});
  $('#dlg').close();save();render()};

/* ---- delete / undo / reset ---- */
function remove(hb){trash={hb,i:H.indexOf(hb)};H=H.filter(x=>x!=hb);save();render();toast('Habit deleted')}
function toast(m){$('#tmsg').textContent=m;$('#toast').hidden=false;clearTimeout(tT);tT=setTimeout(()=>$('#toast').hidden=true,4500)}
$('#undo').onclick=()=>{if(trash){H.splice(trash.i,0,trash.hb);trash=null;save();render()}$('#toast').hidden=true};
$('#rs').onclick=()=>{H=seed();save();render()};

/* a new day starts at midnight: refresh when the tab is visible again or the date changes */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ymd()!=day)render()});setInterval(()=>{if(ymd()!=day)render()},6e4);
render();
