/* ===== Snake Pro · Project 87 ===== */
const $=s=>document.querySelector(s);
const N=20,KEY='snake87',cv=$('#cv'),ctx=cv.getContext('2d');
const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},rnd=n=>Math.floor(Math.random()*n);

/* ---- saved settings and high scores ---- */
function load(){try{const d=JSON.parse(localStorage.getItem(KEY))||{};return {mode:d.mode||'classic',sound:d.sound!==false,hi:{classic:0,wrap:0,...(d.hi||{})}}}catch(e){return {mode:'classic',sound:true,hi:{classic:0,wrap:0}}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let S=load(),G;

/* ---- game state ---- */
function reset(){
  G={snake:[{x:10,y:10},{x:9,y:10},{x:8,y:10}],dir:[1,0],q:[],food:null,bonus:null,walls:[],score:0,eaten:0,level:1,state:'ready',acc:0,fx:[]};
  G.food=spawn();hud();
}
const free=(x,y)=>!G.snake.some(s=>s.x==x&&s.y==y)&&!G.walls.some(w=>w.x==x&&w.y==y)&&!(G.food&&G.food.x==x&&G.food.y==y)&&!(G.bonus&&G.bonus.x==x&&G.bonus.y==y);
function spawn(){for(let i=0;i<600;i++){const x=rnd(N),y=rnd(N);if(free(x,y))return {x,y}}return null}
const interval=()=>Math.max(60,150-(G.level-1)*10);   // ms per step: faster each level

/* ---- one game tick ---- */
function step(){
  if(G.q.length)G.dir=G.q.shift();
  const hd=G.snake[0];let x=hd.x+G.dir[0],y=hd.y+G.dir[1];
  if(S.mode=='wrap'){x=(x+N)%N;y=(y+N)%N}else if(x<0||y<0||x>=N||y>=N)return over('You hit the wall!');
  if(G.walls.some(w=>w.x==x&&w.y==y))return over('You hit an obstacle!');
  const eatF=G.food&&x==G.food.x&&y==G.food.y,eatB=G.bonus&&x==G.bonus.x&&y==G.bonus.y,grow=eatF||eatB;
  if(G.snake.slice(0,grow?G.snake.length:-1).some(s=>s.x==x&&s.y==y))return over('You bit yourself!');   // the tail moves away, so it is safe to step on it
  G.snake.unshift({x,y});if(!grow)G.snake.pop();
  if(G.bonus){G.bonus.ttl--;if(G.bonus.ttl<=0)G.bonus=null}
  if(eatB){G.score+=50;G.bonus=null;burst(x,y,'#fbbf24');beep(900,.15)}
  if(eatF){
    G.score+=10;G.eaten++;burst(x,y,'#f472b6');beep(520,.08);G.food=spawn();
    if(!G.food)return over('Board full. Perfect game!');
    if(G.eaten%7==0&&!G.bonus){const p=spawn();if(p)G.bonus={...p,ttl:45}}        // golden bonus every 7 foods
    const lv=Math.min(10,1+Math.floor(G.eaten/5));if(lv>G.level){G.level=lv;addWalls(2);toast('Level '+lv+'!');beep(760,.2,'triangle')}
  }
  hud();
}
function addWalls(n){
  const hd=G.snake[0];let tries=0;
  while(n>0&&G.walls.length<16&&tries++<300){const x=rnd(N),y=rnd(N);if(free(x,y)&&Math.abs(x-hd.x)+Math.abs(y-hd.y)>=5){G.walls.push({x,y});n--}}
}

/* ---- input: keys, swipe, on-screen pad ---- */
function turn(d){
  if(G.state=='over')return;if(G.state=='ready')begin();if(G.state=='pause')resume();
  const last=G.q.length?G.q[G.q.length-1]:G.dir;
  if(d[0]==-last[0]&&d[1]==-last[1]||d[0]==last[0]&&d[1]==last[1])return;      // no U-turns, ignore repeats
  if(G.q.length<2)G.q.push(d);                                                   // small buffer so quick double turns are not lost
}
const KEYS={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};
addEventListener('keydown',e=>{
  if(KEYS[e.key]){e.preventDefault();turn(DIR[KEYS[e.key]])}
  else if(e.key==' '||e.key=='p'||e.key=='P'){e.preventDefault();toggle()}
  else if(e.key=='r'||e.key=='R'){reset();begin()}
  else if(e.key=='Enter'&&G.state!='play'){e.preventDefault();G.state=='over'?(reset(),begin()):G.state=='pause'?resume():begin()}
});
let t0=null;
cv.addEventListener('touchstart',e=>{t0=e.touches[0]},{passive:true});
cv.addEventListener('touchend',e=>{if(!t0)return;const t=e.changedTouches[0],dx=t.clientX-t0.clientX,dy=t.clientY-t0.clientY;t0=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;turn(Math.abs(dx)>Math.abs(dy)?(dx>0?DIR.right:DIR.left):(dy>0?DIR.down:DIR.up))});
document.querySelectorAll('.pad button').forEach(b=>b.onclick=()=>b.dataset.d=='p'?toggle():turn(DIR[b.dataset.d]));

/* ---- states and overlay ---- */
function begin(){if(G.state=='ready'||G.state=='over'){if(G.state=='over')reset();G.state='play';G.acc=0}ov()}
function pause(){if(G.state=='play'){G.state='pause';ov()}}
function resume(){if(G.state=='pause'){G.state='play';G.acc=0;ov()}}
function toggle(){G.state=='play'?pause():G.state=='pause'?resume():begin()}
function ov(){
  const o=$('#ov'),s=G.state;o.hidden=s=='play';if(s=='play')return;
  const T={ready:['Snake Pro','Eat food, grow longer, avoid walls and yourself.','Start',S.mode=='wrap'?'Wrap-around: you can pass through the edges.':'Classic: touching a wall ends the game.'],
           pause:['Paused','Take a breath.','Resume','Press Space to continue'],over:['Game over',G.msg||'','Play again','Press Enter to restart']}[s];
  $('#ot').textContent=T[0];$('#op').textContent=T[1];$('#pb').textContent=T[2];$('#oh').textContent=T[3];$('#pb').focus();
}
$('#pb').onclick=()=>{G.state=='over'?(reset(),begin()):G.state=='pause'?resume():begin()};
function over(msg){
  G.state='over';beep(140,.5,'sawtooth');const m=S.mode,nb=G.score>S.hi[m];if(nb){S.hi[m]=G.score;save()}
  G.msg=msg+' Score: '+G.score+(nb&&G.score>0?' · New best! 🏆':'');hud();ov();
}
function hud(){$('#sc').textContent=G.score;$('#hi').textContent=Math.max(S.hi[S.mode],G.score);$('#lv').textContent=G.level;$('#ln').textContent=G.snake.length}
function toast(m){const t=$('#toast');t.hidden=true;void t.offsetWidth;t.textContent=m;t.hidden=false}

/* ---- sound (Web Audio, no files) ---- */
let ac;function beep(f,d=.1,type='square'){
  if(!S.sound)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;o.connect(g);g.connect(ac.destination);
  g.gain.setValueAtTime(.07,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)}catch(e){}
}

/* ---- drawing ---- */
function fit(){const W=cv.clientWidth,r=devicePixelRatio||1;cv.width=cv.height=Math.round(W*r);ctx.setTransform(r,0,0,r,0,0)}
const burst=(x,y,c)=>G.fx.push({x,y,c,t:performance.now()});
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}
function draw(t){
  const W=cv.clientWidth,c=W/N;ctx.fillStyle='#0b1127';ctx.fillRect(0,0,W,W);
  ctx.fillStyle='rgba(255,255,255,.025)';for(let i=0;i<N;i++)for(let j=0;j<N;j++)if((i+j)%2)ctx.fillRect(i*c,j*c,c,c);
  G.walls.forEach(w=>{ctx.fillStyle='#475569';rr(w.x*c+1,w.y*c+1,c-2,c-2,4);ctx.fill();ctx.fillStyle='#64748b';rr(w.x*c+3,w.y*c+3,c-6,c/2-3,3);ctx.fill()});
  if(G.food){const r=c*(.32+.05*Math.sin(t/180));ctx.shadowColor='#f472b6';ctx.shadowBlur=14;ctx.fillStyle='#f472b6';ctx.beginPath();ctx.arc((G.food.x+.5)*c,(G.food.y+.5)*c,r,0,7);ctx.fill();ctx.shadowBlur=0}
  if(G.bonus){const b=G.bonus,cx=(b.x+.5)*c,cy=(b.y+.5)*c;ctx.shadowColor='#fbbf24';ctx.shadowBlur=16;ctx.fillStyle='#fbbf24';ctx.beginPath();ctx.arc(cx,cy,c*.36,0,7);ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,c*.46,-Math.PI/2,-Math.PI/2+b.ttl/45*Math.PI*2);ctx.stroke();ctx.fillStyle='#78350f';ctx.font='bold '+c*.5+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★',cx,cy+1)}
  const L=G.snake.length;
  for(let i=L-1;i>=0;i--){const s=G.snake[i],k=L>1?i/(L-1):0,pad=i?1.5:.5;ctx.fillStyle='hsl('+(185+80*k)+',85%,'+(i?58-12*k:66)+'%)';rr(s.x*c+pad,s.y*c+pad,c-pad*2,c-pad*2,c*.28);ctx.fill()}
  const hd=G.snake[0],ex=G.dir[0],ey=G.dir[1];ctx.fillStyle='#0b1127';
  [[-1,-1],[1,1]].forEach(([sx,sy])=>{const px=(hd.x+.5)*c+(ey?sx*c*.2:ex*c*.15),py=(hd.y+.5)*c+(ex?sy*c*.2:ey*c*.15);ctx.beginPath();ctx.arc(px,py,c*.09,0,7);ctx.fill()});
  const now=performance.now();G.fx=G.fx.filter(f=>now-f.t<420);G.fx.forEach(f=>{const k=(now-f.t)/420;ctx.strokeStyle=f.c;ctx.globalAlpha=1-k;ctx.lineWidth=3;ctx.beginPath();ctx.arc((f.x+.5)*c,(f.y+.5)*c,c*(.4+k*1.1),0,7);ctx.stroke();ctx.globalAlpha=1});
}

/* ---- main loop: requestAnimationFrame + a time accumulator keeps the speed steady on any screen ---- */
let last=0;
function loop(t){
  requestAnimationFrame(loop);const dt=Math.min(100,t-last);last=t;
  if(G.state=='play'){G.acc+=dt;let n=0;while(G.acc>=interval()&&n++<3){G.acc-=interval();step();if(G.state!='play')break}}
  draw(t);
}

/* ---- settings and start ---- */
$('#md').onchange=()=>{S.mode=$('#md').value;save();reset();ov()};
$('#sn').onclick=()=>{S.sound=!S.sound;save();$('#sn').textContent=S.sound?'🔊':'🔇';$('#sn').setAttribute('aria-pressed',S.sound)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});addEventListener('blur',pause);addEventListener('resize',fit);
$('#md').value=S.mode;$('#sn').textContent=S.sound?'🔊':'🔇';$('#sn').setAttribute('aria-pressed',S.sound);
fit();reset();ov();requestAnimationFrame(loop);
