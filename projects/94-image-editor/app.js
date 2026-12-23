const $=s=>document.querySelector(s);
const view=$('#view'),ctx=view.getContext('2d',{willReadFrequently:true});
const MAX=1200; // large photos are scaled down so filters stay quick
// name: [min, max, default]
const FILTERS={brightness:[0,200,100],contrast:[0,200,100],saturation:[0,200,100],grayscale:[0,100,0],sepia:[0,100,0],invert:[0,100,0],blur:[0,12,0]};
let original,source,history=[],values={},cropping=false,sel=null,from=null,waiting=false;

const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const say=t=>$('#msg').textContent=t;
const defaults=()=>Object.fromEntries(Object.entries(FILTERS).map(([k,v])=>[k,v[2]]));

function load(img){
  const k=Math.min(1,MAX/Math.max(img.width,img.height));
  original=make(Math.max(1,Math.round(img.width*k)),Math.max(1,Math.round(img.height*k)));
  original.getContext('2d').drawImage(img,0,0,original.width,original.height);
  reset();
}
function reset(){stopCrop();source=original;history=[];values=defaults();syncSliders();render()}
function openFile(file){
  if(!file)return;
  if(!file.type.startsWith('image/'))return say('That file is not an image.');
  const reader=new FileReader();
  reader.onload=()=>{
    const img=new Image();
    img.onload=()=>load(img);
    img.onerror=()=>say('This browser could not read that image.');
    img.src=reader.result;
  };
  reader.readAsDataURL(file);
}

// Box blur: average neighbours along one direction, then the other
function blur(d,w,h,r){
  for(const [step,line,n,count] of [[4,w*4,w,h],[w*4,4,h,w]]){
    const copy=d.slice();
    for(let l=0;l<count;l++)for(let c=0;c<4;c++){
      const at=i=>copy[l*line+Math.min(n-1,Math.max(0,i))*step+c];
      let sum=0;
      for(let i=-r;i<=r;i++)sum+=at(i);
      for(let i=0;i<n;i++){
        d[l*line+i*step+c]=sum/(2*r+1);
        sum+=at(i+r+1)-at(i-r);
      }
    }
  }
}
function colours(d){
  const {brightness:b,contrast:c,saturation:s,grayscale:g,sepia:p,invert:v}=values;
  for(let i=0;i<d.length;i+=4){
    let px=[d[i],d[i+1],d[i+2]].map(x=>(x*b/100-128)*c/100+128);
    const light=.299*px[0]+.587*px[1]+.114*px[2];
    px=px.map(x=>light+(x-light)*s/100*(1-g/100));
    const [R,G,B]=px;
    const tone=[.393*R+.769*G+.189*B,.349*R+.686*G+.168*B,.272*R+.534*G+.131*B];
    for(let k=0;k<3;k++){
      const x=Math.min(255,Math.max(0,px[k]+(tone[k]-px[k])*p/100));
      d[i+k]=x+(255-2*x)*v/100;
    }
  }
}
function paint(){
  waiting=false;
  view.width=source.width;view.height=source.height;
  ctx.drawImage(source,0,0);
  const data=ctx.getImageData(0,0,view.width,view.height);
  if(values.blur)blur(data.data,view.width,view.height,values.blur);
  colours(data.data);
  ctx.putImageData(data,0,0);
  buttons();
}
// At most one repaint per frame while a slider moves
function render(){if(source&&!waiting){waiting=true;requestAnimationFrame(paint)}}
function buttons(){
  document.querySelectorAll('[data-need],#sliders input').forEach(b=>b.disabled=!source);
  $('#undo').disabled=!history.length;
  if(source)say(`${source.width} × ${source.height} px`+(cropping?' · drag on the image to select an area':''));
}

// Rotate, flip and crop build a new source canvas; the old one is kept for undo
function change(next){
  history.push(source);
  if(history.length>10)history.shift();
  source=next;stopCrop();render();
}
function transform(turn,sx,sy){
  const {width:w,height:h}=source,out=turn?make(h,w):make(w,h),c=out.getContext('2d');
  c.translate(out.width/2,out.height/2);c.rotate(turn*Math.PI/2);c.scale(sx,sy);
  c.drawImage(source,-w/2,-h/2);
  change(out);
}
function stopCrop(){
  cropping=false;sel=from=null;
  $('#box').hidden=$('#apply').hidden=true;
  $('#wrap').classList.remove('cropping');
}
function point(e){
  const r=view.getBoundingClientRect(),clamp=x=>Math.min(1,Math.max(0,x));
  return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)];
}
const wrap=$('#wrap');
wrap.onpointerdown=e=>{if(cropping){from=point(e);wrap.setPointerCapture(e.pointerId)}};
wrap.onpointermove=e=>{
  if(!from)return;
  const p=point(e);
  sel={x:Math.min(p[0],from[0]),y:Math.min(p[1],from[1]),w:Math.abs(p[0]-from[0]),h:Math.abs(p[1]-from[1])};
  Object.assign($('#box').style,{left:sel.x*100+'%',top:sel.y*100+'%',width:sel.w*100+'%',height:sel.h*100+'%'});
  $('#box').hidden=$('#apply').hidden=false;
};
wrap.onpointerup=wrap.onpointercancel=()=>from=null;
$('#crop').onclick=()=>{
  const on=!cropping;stopCrop();cropping=on;
  wrap.classList.toggle('cropping',on);buttons();
};
$('#apply').onclick=()=>{
  const w=Math.round(sel.w*source.width),h=Math.round(sel.h*source.height);
  if(w<5||h<5)return say('Select a larger area.');
  const out=make(w,h);
  out.getContext('2d').drawImage(source,Math.round(sel.x*source.width),Math.round(sel.y*source.height),w,h,0,0,w,h);
  change(out);
};
$('#left').onclick=()=>transform(-1,1,1);
$('#right').onclick=()=>transform(1,1,1);
$('#fh').onclick=()=>transform(0,-1,1);
$('#fv').onclick=()=>transform(0,1,-1);
$('#undo').onclick=()=>{source=history.pop();stopCrop();render()};
$('#reset').onclick=reset;
$('#download').onclick=()=>{
  paint();
  view.toBlob(blob=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download='edited.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });
};
$('#file').onchange=e=>{openFile(e.target.files[0]);e.target.value=''};
const stage=$('#stage');
stage.ondragover=e=>{e.preventDefault();stage.classList.add('drag')};
stage.ondragleave=()=>stage.classList.remove('drag');
stage.ondrop=e=>{e.preventDefault();stage.classList.remove('drag');openFile(e.dataTransfer.files[0])};
$('#sample').onclick=()=>{
  const c=make(640,420),x=c.getContext('2d'),sky=x.createLinearGradient(0,0,0,420);
  sky.addColorStop(0,'#312e81');sky.addColorStop(1,'#fb923c');
  x.fillStyle=sky;x.fillRect(0,0,640,420);
  x.fillStyle='#fde047';x.beginPath();x.arc(460,190,60,0,7);x.fill();
  x.fillStyle='#14532d';x.beginPath();x.moveTo(0,420);x.lineTo(210,200);x.lineTo(380,340);x.lineTo(500,270);x.lineTo(640,420);x.fill();
  load(c);
};
for(const [name,[min,max,value]] of Object.entries(FILTERS)){
  const label=document.createElement('label');
  label.innerHTML=`${name[0].toUpperCase()+name.slice(1)}<output>${value}</output><input type="range" min="${min}" max="${max}" value="${value}" name="${name}">`;
  $('#sliders').append(label);
}
function syncSliders(){
  document.querySelectorAll('#sliders input').forEach(i=>{i.value=values[i.name];i.previousElementSibling.value=values[i.name]});
}
$('#sliders').oninput=e=>{
  values[e.target.name]=+e.target.value;
  e.target.previousElementSibling.value=e.target.value;
  render();
};
buttons();
