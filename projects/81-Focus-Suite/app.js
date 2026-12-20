/* ===== Focus Suite · Project 81 ===== */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const KEY='focus81',uid=()=>Math.random().toString(36).slice(2,9);
const pad=n=>String(n).padStart(2,'0'),ymd=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const MODES={focus:'Focus',short:'Short break',long:'Long break'},DEF={focus:25,short:5,long:15,goal:8,sound:true,auto:false},C=2*Math.PI*90;

/* ---- data: {set, tasks:[{id,title,est,p,fin}], log:[{id,title,min,at}]} ---- */
function seed(){let s=11;const rnd=()=>(s=s*16807%2147483647)/2147483647,names=['Practice JavaScript','Finish project README','Review notes'],log=[];
  for(let d=6;d>=0;d--){const n=d?2+Math.floor(rnd()*6):2;for(let k=0;k<n;k++)log.push({id:uid(),title:names[Math.floor(rnd()*3)],min:25,at:add(new Date(),-d).setHours(9+k,15,0,0)-(d?0:864e5*0)})}
  return {set:{...DEF},tasks:names.map((t,i)=>({id:uid(),title:t,est:[3,4,2][i],p:[1,2,0][i],fin:false})),log:log.filter(x=>x.at<=Date.now())};
}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.tasks)&&Array.isArray(d.log))return {...d,set:{...DEF,...d.set}}}catch(e){}return seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}}
let D=load(),T={mode:'focus',left:D.set.focus*60,running:false,end:0,count:0},active=(D.tasks.find(t=>!t.fin)||{}).id||null,iv,tT;
const cur=()=>D.tasks.find(t=>t.id==active&&!t.fin);

/* ---- timer (uses real timestamps, so it stays accurate even if the tab is throttled) ---- */
const total=()=>D.set[T.mode]*60,mmss=s=>pad(Math.floor(s/60))+':'+pad(s%60);
function start(){if(T.running||T.left<=0)return;T.end=Date.now()+T.left*1000;T.running=true;iv=setInterval(tick,250);draw()}
function pause(){clearInterval(iv);T.running=false;draw()}
function tick(){T.left=Math.max(0,Math.round((T.end-Date.now())/1000));draw();if(!T.left)finish()}
function toggle(){T.running?pause():start()}
function setMode(m,auto){clearInterval(iv);T.mode=m;T.running=false;T.left=total();draw();if(auto)start()}
function finish(){
  clearInterval(iv);T.running=false;beep();
  if(T.mode=='focus'){const t=cur();D.log.push({id:uid(),title:t?t.title:'Free focus',min:D.set.focus,at:Date.now()});if(t)t.p++;T.count++;save();
    toast('Focus session complete! 🎉 Time for a break.');setMode(T.count%4==0?'long':'short',D.set.auto)}
  else{toast('Break over. Ready to focus?');setMode('focus',D.set.auto)}
  render();
}
function beep(){if(!D.set.sound)return;try{const a=new(window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.setValueAtTime(.25,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+1);o.start();o.stop(a.currentTime+1)}catch(e){}}
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tT);tT=setTimeout(()=>t.hidden=true,4000)}

/* ---- draw the timer ---- */
function draw(){
  $('#app').dataset.mode=T.mode;$('#tm').textContent=mmss(T.left);$('#ml').textContent=MODES[T.mode];
  $('#pg').style.strokeDashoffset=C*(1-T.left/total());
  $('#go').textContent=T.running?'Pause':T.left<total()?'Resume':'Start';
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.m==T.mode));
  $('#sn').textContent=T.count%4+1;const t=cur();$('#wt').textContent=t?t.title:'Free focus';
  document.title=(T.running||T.left<total()?mmss(T.left)+' · ':'')+MODES[T.mode]+' · Focus Suite';
}

/* ---- tasks ---- */
function renderTasks(){
  const ul=$('#tl');ul.innerHTML='';if(!D.tasks.length)ul.append(h('li','empty','Add a task, then tap it to focus on it.'));
  [...D.tasks].sort((a,b)=>a.fin-b.fin).forEach(t=>{
    const li=h('li',(t.id==active&&!t.fin?'act ':'')+(t.fin?'dn':'')),cb=h('input');cb.type='checkbox';cb.checked=t.fin;cb.title='Mark done';
    cb.onclick=e=>e.stopPropagation();cb.onchange=()=>{t.fin=cb.checked;if(t.fin&&active==t.id)active=null;save();render()};
    const b=h('div','tb');b.append(h('b','',t.title),h('small','','🍅 '+t.p+' / '+t.est));
    const de=h('button','','🗑');de.title='Delete';de.onclick=e=>{e.stopPropagation();D.tasks=D.tasks.filter(x=>x!=t);if(active==t.id)active=null;save();render()};
    li.onclick=()=>{if(!t.fin){active=t.id;renderTasks();draw()}};li.append(cb,b,de);ul.append(li)});
}
$('#tf').onsubmit=e=>{e.preventDefault();const title=$('#ti').value.trim();if(!title)return;const t={id:uid(),title,est:+$('#te').value,p:0,fin:false};D.tasks.push(t);if(!active)active=t.id;$('#ti').value='';save();render()};
for(let i=1;i<=8;i++)$('#te').append(new Option('🍅 '+i,i));$('#te').value=2;

/* ---- stats ---- */
const dayMin=k=>D.log.filter(s=>ymd(new Date(s.at))==k).reduce((a,s)=>a+s.min,0);
const fmtMin=m=>m>=60?Math.floor(m/60)+'h '+m%60+'m':m+'m';
function renderStats(){
  const t=ymd(),tm=dayMin(t),ts=D.log.filter(s=>ymd(new Date(s.at))==t),week=[];
  for(let i=6;i>=0;i--){const d=add(new Date(),-i);week.push([d.toLocaleDateString(undefined,{weekday:'short'}),dayMin(ymd(d)),!i])}
  let streak=0,d=tm?new Date():add(new Date(),-1);while(dayMin(ymd(d))){streak++;d=add(d,-1)}
  $('#k1').textContent=fmtMin(tm);$('#k2').textContent=ts.length;$('#k3').textContent=fmtMin(week.reduce((a,w)=>a+w[1],0));$('#k4').textContent=streak+' 🔥';
  $('#gt').textContent='Daily goal: '+ts.length+' / '+D.set.goal+' sessions';$('#gb i').style.width=Math.min(100,ts.length/D.set.goal*100)+'%';
  chart(week);const lg=$('#lg');lg.innerHTML='';
  if(!ts.length)lg.append(h('li','',"No sessions yet. Start your first focus round!"));
  ts.slice().reverse().slice(0,8).forEach(s=>{const li=h('li'),tm=h('time','',new Date(s.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));li.append(tm,h('span','',s.title),h('small','',s.min+' min'));lg.append(li)});
}
function chart(data){ /* bar chart on canvas, dashed line = daily goal */
  const c=$('#ch'),r=devicePixelRatio||1,w=c.clientWidth,hh=c.clientHeight;c.width=w*r;c.height=hh*r;const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,hh);
  const goal=D.set.goal*D.set.focus,max=Math.max(goal,...data.map(d=>d[1]),1),base=hh-22,bw=w/7;x.textAlign='center';x.font='12px system-ui';
  const gy=base-(base-22)*goal/max;x.strokeStyle='rgba(244,114,182,.7)';x.setLineDash([5,5]);x.beginPath();x.moveTo(0,gy);x.lineTo(w,gy);x.stroke();x.setLineDash([]);
  data.forEach(([l,v,on],i)=>{const bh=Math.max(v?3:0,(base-22)*v/max),bx=i*bw+bw*.2,ww=bw*.6,by=base-bh,g=x.createLinearGradient(0,by,0,base);
    g.addColorStop(0,on?'#22d3ee':'#8b5cf6');g.addColorStop(1,on?'#8b5cf6':'#4c3a99');x.fillStyle=g;x.beginPath();x.roundRect?x.roundRect(bx,by,ww,bh,6):x.rect(bx,by,ww,bh);x.fill();
    x.fillStyle=on?'#e8eeff':'#8b98b8';x.fillText(l,bx+ww/2,hh-5);if(v)x.fillText(v,bx+ww/2,by-5)});
}

/* ---- settings + controls ---- */
function syncSettings(){const s=D.set;$('#sf').value=s.focus;$('#ss').value=s.short;$('#sl').value=s.long;$('#sg').value=s.goal;$('#sd').checked=s.sound;$('#sa').checked=s.auto}
function readSettings(){const n=(id,a,b,d)=>Math.min(b,Math.max(a,parseInt($(id).value)||d));
  D.set={focus:n('#sf',1,90,25),short:n('#ss',1,30,5),long:n('#sl',1,60,15),goal:n('#sg',1,20,8),sound:$('#sd').checked,auto:$('#sa').checked};save();syncSettings();
  if(!T.running&&T.left==total()||T.left>total())T.left=total();draw();renderStats()}
['#sf','#ss','#sl','#sg','#sd','#sa'].forEach(id=>$(id).onchange=readSettings);
$('#go').onclick=toggle;$('#rt').onclick=()=>{pause();T.left=total();draw()};
$('#sk').onclick=()=>{clearInterval(iv);if(T.mode=='focus'){T.count++;setMode(T.count%4==0?'long':'short')}else setMode('focus')};
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
$('#rs').onclick=()=>{pause();D=seed();active=D.tasks[0].id;T={mode:'focus',left:D.set.focus*60,running:false,end:0,count:0};save();syncSettings();render()};
document.addEventListener('keydown',e=>{if(e.code=='Space'&&!/INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY/.test(e.target.tagName)){e.preventDefault();toggle()}});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(renderStats,120)});
function render(){renderTasks();renderStats();draw()}
syncSettings();render();
