/* ===== 2048 · Project 88 ===== */
const $=s=>document.querySelector(s);
const KEY='game2048',TARGET={3:256,4:2048,5:2048,6:2048};
const VEC=[[-1,0],[0,1],[1,0],[0,-1]];                       // 0 up, 1 right, 2 down, 3 left  (row, column steps)
const KEYS={ArrowUp:0,w:0,W:0,ArrowRight:1,d:1,D:1,ArrowDown:2,s:2,S:2,ArrowLeft:3,a:3,A:3};
let S=load(),n=S.size,tiles=[],score=0,hist=[],won=false,keep=false,over=false,locked=false,queued=null,nextId=1;
const els=new Map();

/* ---- saving: one saved game per board size, plus the best scores ---- */
function load(){try{const d=JSON.parse(localStorage.getItem(KEY))||{};return {size:[3,4,5,6].includes(d.size)?d.size:4,best:d.best||{},games:d.games||{}}}catch(e){return {size:4,best:{},games:{}}}}
function save(){S.size=n;S.games[n]={tiles:tiles.filter(t=>!t.dead).map(t=>({v:t.v,r:t.r,c:t.c})),score,won,keep};try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

/* ---- game state ---- */
const mk=(v,r,c,fresh)=>({id:nextId++,v,disp:v,r,c,fresh:!!fresh});
const alive=()=>tiles.filter(t=>!t.dead);
function empties(){const f=new Set(alive().map(t=>t.r*n+t.c)),e=[];for(let i=0;i<n*n;i++)if(!f.has(i))e.push([Math.floor(i/n),i%n]);return e}
function spawn(){const e=empties();if(!e.length)return;const [r,c]=e[Math.floor(Math.random()*e.length)];tiles.push(mk(Math.random()<.9?2:4,r,c,true))}
function canMove(){
  if(empties().length)return true;const g={};alive().forEach(t=>g[t.r+','+t.c]=t.v);
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const v=g[r+','+c];if(v==g[r+','+(c+1)]||v==g[(r+1)+','+c])return true}return false;
}
function newGame(){tiles=[];score=0;hist=[];won=keep=over=false;locked=false;queued=null;spawn();spawn();renderAll();save()}
function restore(g){tiles=g.tiles.map(t=>mk(t.v,t.r,t.c));score=g.score||0;won=!!g.won;keep=!!g.keep;hist=[];over=false;locked=false;queued=null;renderAll();over=!canMove();ui()}

/* ---- the move: slide every row or column toward one edge and merge equal neighbours once ---- */
function cellAt(dir,i,pos){return dir==0?[pos,i]:dir==2?[n-1-pos,i]:dir==3?[i,pos]:[i,n-1-pos]}
function move(dir){
  if(over)return;if(locked){queued=dir;return}
  const snap={tiles:alive().map(t=>({v:t.v,r:t.r,c:t.c})),score};let moved=false,gain=0;
  for(let i=0;i<n;i++){
    const line=alive().filter(t=>dir%2==0?t.c==i:t.r==i).sort((a,b)=>dir==0?a.r-b.r:dir==2?b.r-a.r:dir==3?a.c-b.c:b.c-a.c);   // nearest to the target edge first
    let pos=0,last=null;
    for(const t of line){
      if(last&&last.v==t.v&&!last.merged){t.r=last.r;t.c=last.c;t.dead=true;last.v*=2;last.merged=true;gain+=last.v;moved=true}   // t slides into last, and they become one tile
      else{const [r,c]=cellAt(dir,i,pos++);if(t.r!=r||t.c!=c)moved=true;t.r=r;t.c=c;last=t}
    }
  }
  if(!moved)return;
  hist.push(snap);if(hist.length>30)hist.shift();score+=gain;spawn();locked=true;render();ui();
  setTimeout(finish,125);                                    // wait for the slide animation, then clean up
}
function finish(){
  tiles=tiles.filter(t=>{if(t.dead){const e=els.get(t.id);if(e)e.remove();els.delete(t.id);return false}return true});
  tiles.forEach(t=>{if(t.merged){t.merged=false;t.disp=t.v;const e=els.get(t.id);if(e){e.querySelector('.in').textContent=t.v;style(e,t);e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}});
  const t=TARGET[n];if(!won&&!keep&&tiles.some(x=>x.v>=t)){won=true}
  over=!canMove();locked=false;save();ui();
  if(queued!=null){const q=queued;queued=null;move(q)}
}
function undo(){
  if(!hist.length||locked)return;const s=hist.pop();tiles=s.tiles.map(t=>mk(t.v,t.r,t.c));score=s.score;over=false;won=false;renderAll();save();ui();
}

/* ---- drawing: every tile is a DOM element, so CSS transitions animate the sliding ---- */
function style(e,t){const k=Math.log2(t.disp);e.querySelector('.in').style.background='linear-gradient(145deg,hsl('+(205+k*22)%360+' 70% '+Math.max(30,52-k*1.6)+'%),hsl('+(225+k*22)%360+' 70% '+Math.max(22,40-k*1.4)+'%))';e.className='tile d'+String(t.disp).length+(t.fresh?' new':'')}
function place(e,t){e.style.setProperty('--r',t.r);e.style.setProperty('--c',t.c)}
function render(){
  const layer=$('#tl');tiles.forEach(t=>{let e=els.get(t.id);
    if(!e){e=document.createElement('div');e.innerHTML='<div class="in"></div>';e.querySelector('.in').textContent=t.disp;place(e,t);style(e,t);layer.append(e);els.set(t.id,e)}
    else{place(e,t)}t.fresh=false});
}
function renderAll(){$('#tl').innerHTML='';els.clear();document.querySelector('#bd').style.setProperty('--n',n);
  const cl=$('#cl');cl.innerHTML='';for(let i=0;i<n*n;i++)cl.append(document.createElement('i'));render()}

/* ---- score, buttons, overlays ---- */
function ui(){
  if(score>(S.best[n]||0)){S.best[n]=score}$('#sc').textContent=score;$('#bs').textContent=S.best[n]||0;$('#tg').textContent=TARGET[n];$('#un').disabled=!hist.length;$('#un').textContent='↶ Undo'+(hist.length?' ('+hist.length+')':'');
  const o=$('#ov'),t=$('#ot'),p=$('#op'),b1=$('#b1'),b2=$('#b2');
  if(over){o.hidden=false;t.textContent='Game over';p.textContent='Final score: '+score+(score>=S.best[n]&&score>0?' · New best! 🏆':'');b1.textContent='Try again';b1.onclick=newGame;b2.hidden=!hist.length;b2.textContent='↶ Undo';b2.onclick=undo}
  else if(won&&!keep){o.hidden=false;t.textContent='You win! 🎉';p.textContent='You made '+TARGET[n]+'. Keep going for a higher score?';b1.textContent='Keep going';b1.onclick=()=>{keep=true;save();ui();$('#bd').focus()};b2.hidden=false;b2.textContent='New game';b2.onclick=newGame}
  else o.hidden=true;
}

/* ---- input: keyboard and swipe ---- */
addEventListener('keydown',e=>{
  if(e.key in KEYS){e.preventDefault();if(!$('#ov').hidden)return;move(KEYS[e.key])}
  else if(e.key=='z'||e.key=='Z')undo();else if(e.key=='n'||e.key=='N')newGame();
});
let t0=null;const bd=$('#bd');
bd.addEventListener('touchstart',e=>{t0=e.touches[0]},{passive:true});
bd.addEventListener('touchend',e=>{if(!t0||!$('#ov').hidden)return;const t=e.changedTouches[0],dx=t.clientX-t0.clientX,dy=t.clientY-t0.clientY;t0=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0))});
$('#nw').onclick=newGame;$('#un').onclick=undo;
$('#sz').onchange=()=>{save();n=+$('#sz').value;const g=S.games[n];if(g&&g.tiles&&g.tiles.length){restore(g);save()}else newGame();ui()};

/* ---- start ---- */
$('#sz').value=n;const g0=S.games[n];g0&&g0.tiles&&g0.tiles.length?restore(g0):newGame();ui();bd.focus();
