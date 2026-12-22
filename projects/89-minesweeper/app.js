// Minesweeper: the board is one flat array; index = row * width + column
const LEVELS={Easy:[9,9,10],Medium:[16,16,40],Hard:[30,16,99]};
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const KEY='minesweeper';
let best={};try{best=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(best))}catch{}};

let level='Easy',W,H,M,cells,opened,flags,started,over,start,used,tick,focus,flagMode=false,press,skip=false,touch=false;

function neighbours(i){
  const x=i%W,y=i/W|0,out=[];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const nx=x+dx,ny=y+dy;
    if((dx||dy)&&nx>=0&&nx<W&&ny>=0&&ny<H)out.push(ny*W+nx);
  }
  return out;
}
// Mines are placed after the first click, so that cell and its neighbours stay safe
function placeMines(first){
  const safe=new Set([first,...neighbours(first)]);
  const pool=cells.map((_,i)=>i).filter(i=>!safe.has(i));
  for(let k=0;k<M;k++){
    const j=k+Math.floor(Math.random()*(pool.length-k));
    [pool[k],pool[j]]=[pool[j],pool[k]];
    cells[pool[k]].mine=true;
  }
  cells.forEach((c,i)=>c.n=neighbours(i).filter(j=>cells[j].mine).length);
  started=true;start=Date.now();tick=setInterval(showTime,250);
}
const seconds=()=>Math.floor((used+(started&&!over&&start?Date.now()-start:0))/1000);
const showTime=()=>$('#time').textContent=seconds();

// Iterative flood fill: a stack instead of recursion
function flood(i){
  const stack=[i];
  while(stack.length){
    const j=stack.pop(),c=cells[j];
    if(c.open||c.flag)continue;
    c.open=true;opened++;paint(j);
    if(!c.n)stack.push(...neighbours(j));
  }
}
function open(i){
  if(over||cells[i].flag)return;
  if(!started)placeMines(i);
  const c=cells[i];
  let list=[i];
  if(c.open){ // chord: flags match the number, so open the other neighbours
    const near=neighbours(i);
    if(!c.n||near.filter(j=>cells[j].flag).length!==c.n)return;
    list=near.filter(j=>!cells[j].flag&&!cells[j].open);
  }
  const hit=list.find(j=>cells[j].mine);
  if(hit!==undefined)return end(false,hit);
  list.forEach(flood);
  if(opened===W*H-M)end(true);
}
function toggleFlag(i){
  const c=cells[i];
  if(over||c.open)return;
  c.flag=!c.flag;flags+=c.flag?1:-1;paint(i);
  $('#left').textContent=M-flags;
}
function end(win,hit){
  used+=start?Date.now()-start:0;over=true;clearInterval(tick);showTime();
  cells.forEach((c,i)=>{
    if(win&&c.mine)c.flag=true;
    paint(i);
    const b=c.el;
    if(!win&&c.mine&&!c.flag)b.textContent='💣';
    if(!win&&!c.mine&&c.flag){b.textContent='✕';b.classList.add('bad')}
  });
  if(!win)cells[hit].el.classList.add('boom');
  let text='Boom! You hit a mine. Press New to try again.';
  if(win){
    const t=Math.max(1,seconds()),record=!best[level]||t<best[level];
    if(record){best[level]=t;save();showBest()}
    $('#left').textContent=0;
    text=`You cleared it in ${t}s${record?'. New best!':''}`;
  }
  $('#msg').textContent=text;$('#new').textContent=(win?'😎':'😵')+' New';
}
function paint(i){
  const c=cells[i],b=c.el;
  b.className='cell'+(c.open?' open n'+c.n:'');
  b.textContent=c.open?(c.n||''):c.flag?'🚩':'';
  b.setAttribute('aria-label',`Row ${(i/W|0)+1}, column ${i%W+1}, ${c.open?(c.n+' mines nearby'):c.flag?'flagged':'closed'}`);
}
function moveFocus(i){cells[focus].el.tabIndex=-1;focus=i;cells[i].el.tabIndex=0;cells[i].el.focus()}

function newGame(){
  [W,H,M]=LEVELS[level];clearInterval(tick);
  opened=flags=used=start=focus=0;started=over=false;
  const board=$('#board');board.textContent='';
  board.style.gridTemplateColumns=`repeat(${W},var(--s))`;
  cells=[];let row;
  for(let i=0;i<W*H;i++){
    if(i%W===0){row=h('div','row');row.setAttribute('role','row');board.append(row)}
    const el=h('button','cell');el.dataset.i=i;el.tabIndex=i?-1:0;el.setAttribute('role','gridcell');
    cells.push({el,mine:false,open:false,flag:false,n:0});row.append(el);paint(i);
  }
  $('#left').textContent=M;$('#time').textContent=0;$('#msg').textContent='';$('#new').textContent='🙂 New';
  showBest();
}
const showBest=()=>$('#best').textContent=best[level]?best[level]+'s':'–';

// One set of listeners on the board (event delegation)
const board=$('#board'),index=e=>{const b=e.target.closest('.cell');return b?+b.dataset.i:null};
const cancel=()=>clearTimeout(press);
board.addEventListener('pointerdown',e=>{
  skip=false;touch=e.pointerType!=='mouse';cancel();
  const i=index(e);
  if(touch&&i!==null)press=setTimeout(()=>{skip=true;toggleFlag(i)},450);
});
['pointerup','pointercancel','pointerleave'].forEach(n=>board.addEventListener(n,cancel));
board.addEventListener('click',e=>{
  const i=index(e);
  if(i===null)return;
  if(skip){skip=false;return}
  moveFocus(i);
  flagMode&&!cells[i].open?toggleFlag(i):open(i);
});
board.addEventListener('contextmenu',e=>{
  e.preventDefault();
  const i=index(e);
  if(i!==null&&!touch)toggleFlag(i); // touch uses the long-press timer
});
board.addEventListener('keydown',e=>{
  touch=false;
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-W,ArrowDown:W}[e.key];
  if(step){e.preventDefault();const n=focus+step;if(n>=0&&n<W*H)moveFocus(n)}
  if(e.key.toLowerCase()==='f')toggleFlag(focus);
});
document.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'&&!e.ctrlKey&&!e.metaKey)newGame()});
document.addEventListener('visibilitychange',()=>{ // pause the clock in a hidden tab
  if(!started||over)return;
  if(document.hidden){used+=Date.now()-start;start=0;clearInterval(tick)}
  else{start=Date.now();tick=setInterval(showTime,250)}
});
$('#new').onclick=newGame;
$('#flag').onclick=e=>{
  flagMode=!flagMode;const b=e.currentTarget;
  b.textContent='🚩 Flag mode: '+(flagMode?'on':'off');b.classList.toggle('on',flagMode);b.setAttribute('aria-pressed',flagMode);
};
let armed;
$('#reset').onclick=e=>{ // two-step confirm
  const b=e.currentTarget;
  if(!armed){b.textContent='Sure? Click again';armed=setTimeout(()=>{armed=0;b.textContent='Reset best'},3000);return}
  clearTimeout(armed);armed=0;b.textContent='Reset best';delete best[level];save();showBest();
};
Object.keys(LEVELS).forEach(name=>{
  const b=h('button',name===level?'on':'',name);
  b.onclick=()=>{level=name;[...$('#levels').children].forEach(c=>c.classList.toggle('on',c===b));newGame()};
  $('#levels').append(b);
});
newGame();
