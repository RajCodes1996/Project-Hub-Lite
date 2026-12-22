/* ===== Quiz Platform · Project 91 (questions are in questions.js) ===== */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const KEY='quiz91',LETTERS=['1','2','3','4'];
const NAMES={mix:['🎲','Mix of all'],...CATEGORIES};

/* ---- saved data: settings, leaderboard, best score per topic ---- */
function load(){try{const d=JSON.parse(localStorage.getItem(KEY))||{};return {name:d.name||'',n:d.n||10,t:d.t==null?20:d.t,board:d.board||[],best:d.best||{}}}catch(e){return {name:'',n:10,t:20,board:[],best:{}}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let S=load(),cat='mix',Q=[],i=0,score=0,streak=0,bestStreak=0,log=[],locked=true,used50=false,tm=null,t0=0,deadline=0,total=0,lastAt=0;
const shuffle=a=>{a=a.slice();for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};

/* ---- views ---- */
function view(v){['home','quiz','result','board'].forEach(x=>$('#'+x).hidden=x!=v);document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v==(v=='board'?'board':'home')))}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{stop();b.dataset.v=='board'?(drawBoard(),view('board')):(drawHome(),view('home'))});
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,2200)}

/* ---- home: settings and topics ---- */
function opts(box,items,cur,on){box.innerHTML='';items.forEach(([v,l])=>{const b=h('button',v==cur?'on':'',l);b.onclick=()=>{on(v);save();drawHome()};box.append(b)})}
function drawHome(){
  $('#nm').value=S.name;opts($('#gn'),[[5,'5'],[10,'10'],[15,'15']],S.n,v=>S.n=v);opts($('#gt'),[[10,'10s'],[20,'20s'],[30,'30s'],[0,'Off']],S.t,v=>S.t=v);
  const box=$('#cats');box.innerHTML='';
  Object.keys(NAMES).forEach(k=>{const c=QUESTIONS.filter(q=>k=='mix'||q.c==k).length,b=h('button','cat'),bs=S.best[k+'|'+S.n];
    b.append(h('span','e',NAMES[k][0]),h('b','',NAMES[k][1]),h('small','',c+' questions'),h('small','bs',bs?'Best: '+bs+' points':'Not played yet'));b.onclick=()=>start(k);box.append(b)});
}
$('#nm').oninput=()=>{S.name=$('#nm').value.trim();save()};

/* ---- start a quiz: pick random questions and shuffle the answers ---- */
function start(k){
  cat=k;const pool=QUESTIONS.filter(q=>k=='mix'||q.c==k);
  Q=shuffle(pool).slice(0,S.n).map(q=>({...q,o:shuffle(q.o.map((t,x)=>({t,ok:x==q.a})))}));      // each option remembers if it is the right one
  i=0;score=streak=bestStreak=0;log=[];used50=false;view('quiz');ask();
}
function stop(){clearInterval(tm);locked=true}
function ask(){
  const q=Q[i];locked=false;q.half=false;$('#qn').textContent='Question '+(i+1)+' of '+Q.length;$('#qs').textContent=score+' pts'+(streak>1?' · 🔥 '+streak:'');
  $('#pg').style.width=i/Q.length*100+'%';$('#qt').textContent=q.q;
  const op=$('#op');op.innerHTML='';q.o.forEach((o,x)=>{const b=h('button','opt');b.append(h('kbd','',LETTERS[x]),h('span','',o.t));b.onclick=()=>answer(x);op.append(b)});
  $('#fb').hidden=true;$('#nx').hidden=true;$('#ff').disabled=used50;timer();
}

/* ---- timer: based on real time, and paused while the tab is hidden ---- */
function timer(){
  clearInterval(tm);t0=performance.now();total=S.t*1000;deadline=t0+total;const bar=$('#tbar');bar.hidden=!S.t;if(!S.t)return;tick();tm=setInterval(tick,100);
}
function tick(){
  const left=Math.max(0,deadline-performance.now());$('#tf').style.width=left/total*100+'%';$('#tt').textContent=Math.ceil(left/1000)+'s';$('#tbar').classList.toggle('low',left<total*.3);
  if(left<=0)answer(-1);
}
let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=performance.now();else if(hid&&!locked&&S.t){const d=performance.now()-hid;deadline+=d;t0+=d}hid=0});

/* ---- answering and scoring ---- */
function answer(x){
  if(locked)return;locked=true;clearInterval(tm);
  const q=Q[i],ok=x>=0&&q.o[x].ok,left=S.t?Math.max(0,deadline-performance.now()):0,ms=Math.round(S.t?Math.min(performance.now()-t0,total):performance.now()-t0);
  let base=0,speed=0,bonus=0;
  if(ok){streak++;bestStreak=Math.max(bestStreak,streak);base=q.half?50:100;speed=S.t?Math.round(50*left/total):0;bonus=Math.min(50,(streak-1)*10)}else streak=0;
  const pts=base+speed+bonus;score+=pts;log.push({q,x,ok,pts,ms,timeout:x<0});
  [...$('#op').children].forEach((b,k)=>{b.classList.remove('off');b.classList.add(q.o[k].ok?'ok':k==x?'bad':'dim')});
  const f=$('#fb');f.className=ok?'ok':'bad';f.innerHTML='';
  f.append(h('b','',ok?'✓ Correct!  +'+pts+' points':x<0?'⏰ Time is up!':'✗ Not quite'));
  if(ok)f.append(h('small','','Base '+base+(speed?' · speed +'+speed:'')+(bonus?' · streak +'+bonus:'')));
  f.append(h('small','',q.e));f.hidden=false;$('#qs').textContent=score+' pts'+(streak>1?' · 🔥 '+streak:'');
  const nx=$('#nx');nx.hidden=false;nx.textContent=i+1<Q.length?'Next →':'See results';nx.focus();$('#ff').disabled=true;
}
$('#nx').onclick=()=>{i+1<Q.length?(i++,ask()):finish()};
$('#ff').onclick=()=>{   /* lifeline: remove two wrong answers, but this question is worth half the base points */
  if(locked||used50)return;used50=true;Q[i].half=true;$('#ff').disabled=true;
  shuffle(Q[i].o.map((o,k)=>[o,k]).filter(([o])=>!o.ok)).slice(0,2).forEach(([,k])=>$('#op').children[k].classList.add('off'));
};
let sure=0;$('#qq').onclick=()=>{if(sure){sure=0;stop();$('#qq').textContent='Quit';drawHome();view('home');return}sure=1;$('#qq').textContent='Sure? Click again';setTimeout(()=>{sure=0;$('#qq').textContent='Quit'},2500)};
document.addEventListener('keydown',e=>{
  if($('#quiz').hidden)return;
  if(!locked&&LETTERS.includes(e.key)){const b=$('#op').children[+e.key-1];if(b&&!b.classList.contains('off'))answer(+e.key-1)}
  else if(locked&&!$('#nx').hidden&&(e.key=='Enter'||e.key==' ')){e.preventDefault();$('#nx').click()}
});

/* ---- results, review, leaderboard ---- */
function finish(){
  $('#pg').style.width='100%';const n=Q.length,ok=log.filter(l=>l.ok).length,pct=Math.round(ok/n*100),avg=(log.reduce((s,l)=>s+l.ms,0)/n/1000).toFixed(1);
  const key=cat+'|'+S.n,nb=score>0&&score>(S.best[key]||0);if(nb)S.best[key]=score;
  lastAt=Date.now();if(score>0)S.board.push({name:S.name||'Player',score,ok,n,cat,at:lastAt});S.board.sort((a,b)=>b.score-a.score);S.board=S.board.slice(0,50);save();
  $('#rc').textContent=NAMES[cat][1]+' · '+n+' questions';$('#rs').textContent=score;$('#nb').hidden=!nb;
  $('#rg').textContent=pct>=90?'🥇 Outstanding':pct>=70?'🥈 Great job':pct>=50?'🥉 Good effort':'📘 Keep practising';
  const t=$('#rt');t.innerHTML='';[['Correct',ok+' / '+n],['Accuracy',pct+'%'],['Best streak','🔥 '+bestStreak],['Avg time',avg+'s']].forEach(([k,v])=>{const d=h('div');d.append(h('small','',k),h('b','',v));t.append(d)});
  $('#wo').checked=false;review();view('result');
}
function review(){
  const box=$('#rv');box.innerHTML='';log.filter(l=>!$('#wo').checked||!l.ok).forEach(l=>{
    const d=h('div','rw'+(l.ok?'':' x')),right=l.q.o.find(o=>o.ok).t;d.append(h('b','',(l.ok?'✓ ':l.timeout?'⏰ ':'✗ ')+l.q.q));
    if(!l.ok)d.append(h('small','w',l.timeout?'No answer (time ran out)':'Your answer: '+l.q.o[l.x].t));d.append(h('small','a','Correct answer: '+right),h('small','',l.q.e));box.append(d)});
  if(!box.children.length)box.append(h('div','empty','Nothing to show. You got every question right! 🎉'));
}
$('#wo').onchange=review;$('#pa').onclick=()=>start(cat);$('#ch').onclick=()=>{drawHome();view('home')};$('#lb').onclick=()=>{drawBoard();view('board')};
$('#sh').onclick=async()=>{const ok=log.filter(l=>l.ok).length,txt='I scored '+score+' points in the '+NAMES[cat][1]+' quiz ('+ok+'/'+Q.length+' correct) on Quiz Platform!';try{await navigator.clipboard.writeText(txt);toast('Result copied')}catch(e){toast('Copy is not allowed here')}};
function drawBoard(){
  const f=$('#bf');if(!f.children.length)Object.keys(NAMES).forEach(k=>f.append(new Option(k=='mix'?'All topics':NAMES[k][1],k)));
  const sel=f.value||'mix',list=S.board.filter(r=>sel=='mix'||r.cat==sel).slice(0,10),box=$('#bl');box.innerHTML='';
  if(!list.length)box.append(h('div','empty','No scores yet. Play a quiz to get on the board!'));
  list.forEach((r,k)=>{const d=h('div','row'+(r.at==lastAt?' me':'')),m=h('div','n',['🥇','🥈','🥉'][k]||k+1),w=h('div');w.append(h('b','',r.name),h('small','',NAMES[r.cat][1]+' · '+r.ok+'/'+r.n+' correct · '+new Date(r.at).toLocaleDateString(undefined,{day:'numeric',month:'short'})));
    const sc=h('b','',r.score);d.append(m,w,sc);box.append(d)});
}
$('#bf').onchange=drawBoard;
let sb=0;$('#bc').onclick=()=>{if(sb){S.board=[];S.best={};save();drawBoard();$('#bc').textContent='Clear leaderboard';sb=0;return}sb=1;$('#bc').textContent='Sure? Click again';setTimeout(()=>{sb=0;$('#bc').textContent='Clear leaderboard'},3000)};
drawHome();view('home');
