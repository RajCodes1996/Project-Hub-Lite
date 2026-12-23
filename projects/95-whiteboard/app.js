// Every drawing action is stored as an object; the board is redrawn from that list
const $=s=>document.querySelector(s);
const board=$('#board'),ctx=board.getContext('2d');
const TOOLS={pen:['✏️ Pen','p'],eraser:['🧽 Eraser','e'],line:['／ Line','l'],rect:['▭ Rectangle','r'],ellipse:['◯ Ellipse','o']};
const COLORS={Black:'#111827',Red:'#ef4444',Orange:'#f97316',Green:'#16a34a',Blue:'#2563eb',Purple:'#7c3aed'};
const KEY='whiteboard95';
let actions=[],redoList=[],current=null,tool='pen';
try{const saved=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(saved))actions=saved}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(actions))}catch{}};

function draw(a){
  if(a.tool==='clear')return ctx.clearRect(0,0,board.width,board.height);
  const [x1,y1]=a.points[0],[x2,y2]=a.points[a.points.length-1];
  ctx.globalCompositeOperation=a.tool==='eraser'?'destination-out':'source-over';
  ctx.strokeStyle=a.color;ctx.lineWidth=a.size;ctx.lineCap=ctx.lineJoin='round';
  ctx.beginPath();
  if(a.tool==='rect')ctx.rect(x1,y1,x2-x1,y2-y1);
  else if(a.tool==='ellipse')ctx.ellipse((x1+x2)/2,(y1+y2)/2,Math.abs(x2-x1)/2,Math.abs(y2-y1)/2,0,0,Math.PI*2);
  else{
    ctx.moveTo(x1,y1);
    if(a.tool==='line')ctx.lineTo(x2,y2);
    else a.points.forEach(p=>ctx.lineTo(...p));
  }
  ctx.stroke();
  ctx.globalCompositeOperation='source-over';
}
function redraw(){
  ctx.clearRect(0,0,board.width,board.height);
  actions.forEach(draw);
  if(current)draw(current);
  $('#undo').disabled=!actions.length;
  $('#redo').disabled=!redoList.length;
}
function add(a){actions.push(a);redoList=[];save();redraw()}
function undo(){if(!current&&actions.length){redoList.push(actions.pop());save();redraw()}}
function redo(){if(!current&&redoList.length){actions.push(redoList.pop());save();redraw()}}

// Convert screen position to canvas pixels, so drawing is right at any display size
function point(e){
  const r=board.getBoundingClientRect();
  return [Math.round((e.clientX-r.left)*board.width/r.width),Math.round((e.clientY-r.top)*board.height/r.height)];
}
board.onpointerdown=e=>{
  if(e.button!==0||current)return;
  board.setPointerCapture(e.pointerId);
  current={id:e.pointerId,tool,color:$('#color').value,size:+$('#size').value,points:[point(e)]};
  current.points.push(current.points[0]);redraw();
};
board.onpointermove=e=>{
  if(current?.id!==e.pointerId)return;
  current.points.push(point(e));
  if(current.tool!=='pen'&&current.tool!=='eraser')current.points=[current.points[0],current.points.at(-1)];
  redraw();
};
board.onpointerup=board.onpointercancel=e=>{
  if(current?.id!==e.pointerId)return;
  const done=current;current=null;delete done.id;add(done);
};

function pick(name){
  tool=name;
  document.querySelectorAll('#tools button').forEach(b=>{
    b.classList.toggle('on',b.dataset.tool===name);b.setAttribute('aria-pressed',b.dataset.tool===name);
  });
}
function button(parent,cls,text,onclick){
  const b=document.createElement('button');b.className=cls;b.textContent=text;b.onclick=onclick;
  $(parent).append(b);return b;
}
for(const [name,[text]] of Object.entries(TOOLS))button('#tools','',text,()=>pick(name)).dataset.tool=name;
for(const [name,value] of Object.entries(COLORS)){
  const b=button('#colors','dot','',()=>{
    $('#color').value=value;
    document.querySelectorAll('.dot').forEach(d=>d.classList.toggle('on',d===b));
    if(tool==='eraser')pick('pen');
  });
  b.style.background=value;b.setAttribute('aria-label',name);
  if(name==='Black')b.classList.add('on');
}
$('#color').oninput=()=>document.querySelectorAll('.dot').forEach(d=>d.classList.remove('on'));
$('#undo').onclick=undo;
$('#redo').onclick=redo;
$('#clear').onclick=()=>{if(actions.length&&actions.at(-1).tool!=='clear')add({tool:'clear'})}; // can be undone
$('#export').onclick=()=>{
  const out=document.createElement('canvas'),c=out.getContext('2d');
  out.width=board.width;out.height=board.height;
  c.fillStyle='#fff';c.fillRect(0,0,out.width,out.height);c.drawImage(board,0,0);
  out.toBlob(blob=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download='whiteboard.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });
};
document.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(e.ctrlKey||e.metaKey){
    if(k==='z'){e.preventDefault();e.shiftKey?redo():undo()}
    if(k==='y'){e.preventDefault();redo()}
    return;
  }
  const found=Object.keys(TOOLS).find(n=>TOOLS[n][1]===k);
  if(found)pick(found);
});
pick(tool);redraw();
