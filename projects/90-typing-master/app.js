/* ===== Typing Master · Project 90 ===== */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const KEY='typing90',rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];

/* ---- text banks (bundled, no internet needed) ---- */
const EASY='the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us'.split(' ');
const MED='about above across action address against always another answer around average balance because before between birthday brother capital careful century certain change chapter charge circle clever college company contain control correct country courage create culture current daughter decide describe develop different distance double dream during early energy enough escape evening example explain famous favorite feather finger forest forward friend garden general giant happen history holiday honest imagine important include island journey kitchen language learning letter library machine measure message mirror modern morning mountain neighbor network number object ocean opinion package pattern perform picture planet popular power quality question quiet reason record remember result school science season simple special student summer teacher together travel village weather window winter wonder'.split(' ');
const CODE=['const','let','var','function','return','if(x)','else{','=>','{}','[]','()','&&','||','!==','===','<=','>=','i++','x+=1',"'text'",'"id"','${a}','/*note*/','arr[0]','obj.key','async','await','null','true','false','0x1F','#fff','2026','3.14','42%','a_b','a-b','<div>','</p>','console.log()','JSON.parse()','.map(x=>x)','$(".btn")','@media','--gap','!important','width:100%;','user@mail.com'];
const QUOTES=['Every expert was once a beginner who refused to quit, so keep writing code every single day.','A good programmer reads the error message slowly, because the answer is usually written right there.','Small steps repeated daily will always beat big plans that never begin.','First make it work, then make it clean, and only after that make it fast.','The best way to learn to code is to build something you actually want to use.','Debugging is like being a detective in a story where you are also the thief.','Practice does not make perfect, but careful practice makes progress that you can see.','Write code that your future self will thank you for when you open it again next month.','Typing without looking at the keys frees your mind to think about the problem instead.','A project finished with simple tools is worth more than a perfect idea that stays in your head.'];
const gen=(mode,diff,count)=>{
  if(mode=='quote')return pick(QUOTES);
  const out=[];for(let i=0;i<count;i++){
    if(diff=='easy')out.push(pick(EASY));
    else if(diff=='medium'){let w=pick(MED);if(i==0||rnd(8)==0)w=w[0].toUpperCase()+w.slice(1);out.push(w)}
    else{const r=rnd(10);let w;                                   // hard: code symbols, capitals, punctuation, quotes, brackets, numbers
      if(r<5)w=pick(CODE);
      else{w=pick(MED);if(r<7)w=w[0].toUpperCase()+w.slice(1)+pick([',','.',';','!','?']);else if(r==7){const q=pick(['"',"'"]);w=q+w+q}else if(r==8)w='('+w+')';else w=w+rnd(100)}
      out.push(w);continue}
  }return out.join(' ');
};

/* ---- saved settings, history and best scores ---- */
function load(){try{const d=JSON.parse(localStorage.getItem(KEY))||{};return {mode:d.mode||'time',time:d.time||30,words:d.words||25,diff:d.diff||'easy',hist:d.hist||[],best:d.best||{}}}catch(e){return {mode:'time',time:30,words:25,diff:'easy',hist:[],best:{}}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let S=load(),target='',spans=[],typed='',state='idle',startTs=0,timer=null,errs=0,total=0,miss={},timeline=[];
const dur=()=>S.time*1000,count=()=>S.mode=='time'?300:S.words;
const cfgLabel=()=>S.mode=='time'?'Time '+S.time+'s · '+cap(S.diff):S.mode=='words'?S.words+' words · '+cap(S.diff):'Quote';
const cfgKey=()=>S.mode+'|'+(S.mode=='time'?S.time:S.mode=='words'?S.words:'q')+'|'+(S.mode=='quote'?'q':S.diff);
const cap=s=>s[0].toUpperCase()+s.slice(1);

/* ---- option buttons ---- */
function chips(box,items,cur,on){box.innerHTML='';items.forEach(([v,l])=>{const b=h('button',v==cur?'on':'',l);b.onclick=()=>{on(v);save();opts();restart()};box.append(b)})}
function opts(){
  chips($('#gm'),[['time','⏱ Time'],['words','Words'],['quote','Quote']],S.mode,v=>S.mode=v);
  const sub=S.mode=='time'?[[15,'15s'],[30,'30s'],[60,'60s']]:S.mode=='words'?[[25,'25'],[50,'50']]:[];
  chips($('#gs'),sub,S.mode=='time'?S.time:S.words,v=>S.mode=='time'?S.time=v:S.words=v);$('#gs').hidden=!sub.length;
  chips($('#gd'),[['easy','Easy'],['medium','Medium'],['hard','Hard']],S.diff,v=>S.diff=v);$('#gd').hidden=S.mode=='quote';
  const seps=document.querySelectorAll('.sep');seps[0].hidden=!sub.length;seps[1].hidden=S.mode=='quote';
}

/* ---- build / restart ---- */
function restart(){
  clearInterval(timer);state='idle';typed='';errs=total=0;miss={};timeline=[];
  target=gen(S.mode,S.diff,count());const t=$('#txt');t.innerHTML='';t.style.transform='';
  spans=[...target].map(c=>{const s=h('span','',c);t.append(s);return s});
  const i=$('#in');i.value='';i.maxLength=target.length;paint(0,0);liveStats();
  $('#stage').hidden=false;$('#res').hidden=true;$('#hist').hidden=!histOpen;$('#hb').setAttribute('aria-pressed',histOpen);
  if(histOpen)drawHist();i.focus();
}

/* ---- painting only the letters that changed (fast even for 1800 letters) ---- */
function paint(from,to){
  const lo=Math.max(0,Math.min(from,to)-1),hi=Math.min(spans.length-1,Math.max(from,to)+1);
  for(let k=lo;k<=hi;k++){const s=spans[k];s.className=k<typed.length?(typed[k]==target[k]?'ok':'bad'):k==typed.length?'cur':''}
  const c=spans[Math.min(typed.length,spans.length-1)],lh=parseFloat(getComputedStyle($('#txt')).lineHeight)||30;
  $('#txt').style.transform='translateY('+(-Math.max(0,Math.round((c.offsetTop-lh)/lh)*lh))+'px)';   // keep the current line in the middle row
}

/* ---- the typing engine ---- */
$('#in').addEventListener('input',()=>{
  const inp=$('#in');if(state=='done'){inp.value=typed;return}
  const v=inp.value,old=typed.length;if(state=='idle'&&v.length)begin();
  for(let k=old;k<v.length;k++){total++;if(v[k]!=target[k]){errs++;miss[target[k]]=(miss[target[k]]||0)+1}}   // errors are counted when the key is pressed, even if fixed later
  typed=v;paint(old,v.length);liveStats();
  if(typed.length>=target.length)finish();
});
$('#in').addEventListener('paste',e=>e.preventDefault());
$('#in').addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')||e.key=='Home'||e.key=='End')e.preventDefault()});
function begin(){state='run';startTs=performance.now();timer=setInterval(tick,100)}
const correct=()=>{let c=0;for(let k=0;k<typed.length;k++)if(typed[k]==target[k])c++;return c};
const wpmAt=ms=>correct()/5/(Math.max(ms,1000)/60000);
function tick(){
  const el=performance.now()-startTs;
  if(S.mode=='time'&&el>=dur())return finish();
  if(Math.floor(el/1000)>timeline.length)timeline.push(wpmAt(el));       // one sample per second for the chart
  liveStats();
}
function liveStats(){
  const el=state=='idle'?0:Math.min(performance.now()-startTs,S.mode=='time'?dur():1e9);
  $('#wpm').textContent=state=='idle'?0:Math.round(wpmAt(el));$('#acc').textContent=(total?Math.round((total-errs)/total*100):100)+'%';
  $('#tl').textContent=S.mode=='time'?'Time left':'Time';$('#tm').textContent=S.mode=='time'?Math.max(0,Math.ceil((dur()-el)/1000)):Math.floor(el/1000);
}
function finish(){
  if(state!='run')return;clearInterval(timer);
  const ms=S.mode=='time'?Math.min(performance.now()-startTs,dur()):performance.now()-startTs,min=Math.max(ms,1000)/60000,ok=correct();
  const r={at:Date.now(),label:cfgLabel(),wpm:Math.round(ok/5/min),raw:Math.round(typed.length/5/min),acc:total?Math.round((total-errs)/total*100):100,ok,bad:typed.length-ok,sec:Math.round(ms/1000)};
  state='done';$('#in').blur();
  const k=cfgKey(),nb=r.wpm>0&&r.wpm>(S.best[k]||0);if(nb)S.best[k]=r.wpm;
  S.hist.push({at:r.at,label:r.label,wpm:r.wpm,acc:r.acc});S.hist=S.hist.slice(-30);save();showResult(r,nb);
}

/* ---- result screen ---- */
const rank=w=>w>=80?'🚀 Expert':w>=60?'🔥 Pro':w>=40?'💪 Advanced':w>=20?'👍 Intermediate':'🌱 Beginner';
function showResult(r,nb){
  $('#stage').hidden=true;$('#res').hidden=false;$('#rw').textContent=r.wpm;$('#rk').textContent=rank(r.wpm);$('#nb').hidden=!nb;
  const t=$('#rt');t.innerHTML='';[['Accuracy',r.acc+'%'],['Raw WPM',r.raw],['Characters',r.ok+' / '+r.bad],['Time',r.sec+'s'],['Mode',r.label]].forEach(([k,v])=>{const d=h('div');d.append(h('small','',k),h('b','',v));t.append(d)});
  const ms=$('#ms');ms.innerHTML='';const top=Object.entries(miss).sort((a,b)=>b[1]-a[1]).slice(0,6);
  if(!top.length)ms.append(h('span','','Perfect! No mistakes 🎉'));top.forEach(([c,n])=>{const s=h('span','',c==' '?'␣':c);s.append(h('em','',' ×'+n));ms.append(s)});
  draw=()=>line($('#rc'),timeline.concat([r.wpm]));draw();$('#again').focus();
}
let draw=()=>{};

/* ---- canvas charts ---- */
function fit(c){const r=devicePixelRatio||1,w=c.clientWidth,hh=c.clientHeight;c.width=w*r;c.height=hh*r;const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,hh);return [x,w,hh]}
function line(c,vals){
  const [x,w,hh]=fit(c);x.textAlign='center';x.font='12px system-ui';
  if(vals.length<2){x.fillStyle='#8b98b8';x.fillText('Not enough data. Try a longer test.',w/2,hh/2);return}
  const max=Math.max(10,...vals)*1.15,P={l:34,r:10,t:10,b:22},cw=w-P.l-P.r,ch=hh-P.t-P.b,X=i=>P.l+i/(vals.length-1)*cw,Y=v=>P.t+ch-v/max*ch;
  x.strokeStyle='rgba(148,163,255,.14)';x.fillStyle='#8b98b8';x.textAlign='right';for(let i=0;i<=3;i++){const v=max*i/3,y=Y(v);x.beginPath();x.moveTo(P.l,y);x.lineTo(w-P.r,y);x.stroke();x.fillText(Math.round(v),P.l-6,y+4)}
  x.textAlign='center';vals.forEach((v,i)=>{if(i%Math.ceil(vals.length/8)==0||i==vals.length-1)x.fillText(i+1+'s',X(i),hh-6)});
  const g=x.createLinearGradient(0,P.t,0,P.t+ch);g.addColorStop(0,'#22d3ee55');g.addColorStop(1,'#22d3ee00');
  x.beginPath();vals.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.strokeStyle='#22d3ee';x.lineWidth=2.5;x.lineJoin='round';x.stroke();x.lineTo(X(vals.length-1),P.t+ch);x.lineTo(X(0),P.t+ch);x.fillStyle=g;x.fill();
}
function bars(c,vals){
  const [x,w,hh]=fit(c);x.textAlign='center';x.font='11px system-ui';
  if(!vals.length){x.fillStyle='#8b98b8';x.fillText('No tests yet. Finish one to see your progress.',w/2,hh/2);return}
  const max=Math.max(10,...vals.map(v=>v.wpm))*1.15,bw=w/Math.max(vals.length,8),base=hh-4;
  vals.forEach((v,i)=>{const bh=Math.max(3,(base-20)*v.wpm/max),bx=i*bw+bw*.15,ww=bw*.7,g=x.createLinearGradient(0,base-bh,0,base);g.addColorStop(0,'#22d3ee');g.addColorStop(1,'#8b5cf6');
    x.fillStyle=g;x.beginPath();x.roundRect?x.roundRect(bx,base-bh,ww,bh,4):x.rect(bx,base-bh,ww,bh);x.fill();x.fillStyle='#8b98b8';if(bw>20)x.fillText(v.wpm,bx+ww/2,base-bh-4)});
}
let histOpen=false;
function drawHist(){
  bars($('#hcv'),S.hist.slice(-20));const l=$('#hl');l.innerHTML='';
  S.hist.slice(-8).reverse().forEach(r=>{const d=h('div','row'),b=h('b','',r.wpm+' WPM');d.append(h('span','',r.label+' · '+new Date(r.at).toLocaleDateString(undefined,{day:'numeric',month:'short'})),b,h('span','',r.acc+'%'));l.append(d)});
  const best=Object.values(S.best).length?Math.max(...Object.values(S.best)):0;if(best)l.prepend(h('p','','Best speed so far: '+best+' WPM'));
}

/* ---- buttons and keys ---- */
$('#hb').onclick=()=>{histOpen=!histOpen;$('#hist').hidden=!histOpen;$('#hb').setAttribute('aria-pressed',histOpen);if(histOpen)drawHist()};
let sure=0;$('#hc').onclick=()=>{if(sure){S.hist=[];S.best={};save();drawHist();$('#hc').textContent='Clear history';sure=0;return}sure=1;$('#hc').textContent='Sure? Click again';setTimeout(()=>{sure=0;$('#hc').textContent='Clear history'},3000)};
$('#again').onclick=restart;$('#nw').onclick=restart;
$('#box').onclick=()=>$('#in').focus();$('#in').onfocus=()=>$('#box').classList.add('foc');$('#in').onblur=()=>$('#box').classList.remove('foc');
addEventListener('keydown',e=>{
  if(e.key=='Tab'||e.key=='Escape'){e.preventDefault();restart();return}
  if(state=='done'&&e.key=='Enter'){restart();return}
  if(state!='done'&&document.activeElement!=$('#in')&&e.key.length==1&&!e.ctrlKey&&!e.metaKey)$('#in').focus();      // typing anywhere starts the test
});
addEventListener('resize',()=>{if(!$('#res').hidden)draw();if(histOpen)drawHist()});
opts();restart();
