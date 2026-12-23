const $=s=>document.querySelector(s);
const audio=$('#audio'),canvas=$('#viz'),g=canvas.getContext('2d');
let index=-1,shuffle=false,analyser,ctx;

// Build a short WAV tune from note numbers (semitones above A3 = 220 Hz)
function tune(notes,beat){
  const rate=22050,len=Math.floor(rate*beat),total=notes.length*len*4;
  const view=new DataView(new ArrayBuffer(44+total*2));
  const text=(at,s)=>[...s].forEach((c,i)=>view.setUint8(at+i,c.charCodeAt(0)));
  text(0,'RIFF');view.setUint32(4,36+total*2,true);text(8,'WAVEfmt ');
  view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
  view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);
  text(36,'data');view.setUint32(40,total*2,true);
  for(let i=0;i<total;i++){
    const n=Math.floor(i/len)%notes.length,t=(i%len)/rate,f=220*2**(notes[n]/12);
    const fade=Math.min(1,t*50)*(1-t/beat); // soft start and fade, so no clicks
    const wave=Math.sin(2*Math.PI*f*t)+.3*Math.sin(Math.PI*f*t);
    view.setInt16(44+i*2,wave*fade*9000,true);
  }
  return URL.createObjectURL(new Blob([view],{type:'audio/wav'}));
}
const tracks=[
  {title:'Morning Steps',url:tune([0,4,7,12,7,4,2,5,9,5],.28)},
  {title:'Night Drive',url:tune([0,0,3,7,10,7,3,-2],.36)},
  {title:'Pixel Jump',url:tune([12,16,19,24,19,16,14,17],.16)}
];

function drawList(){
  const list=$('#list');list.textContent='';
  tracks.forEach((t,i)=>{
    const li=document.createElement('li'),b=document.createElement('button');
    b.textContent=(i===index?'♪ ':'')+t.title;b.className=i===index?'on':'';
    b.onclick=()=>load(i);li.append(b);list.append(li);
  });
}
// The audio graph is created on the first play, because browsers require a click first
function connect(){
  if(!ctx&&window.AudioContext){
    ctx=new AudioContext();analyser=ctx.createAnalyser();analyser.fftSize=4096;
    ctx.createMediaElementSource(audio).connect(analyser);analyser.connect(ctx.destination);
  }
  ctx?.resume();
}
function play(){
  connect();
  audio.play().catch(e=>{if(e.name!=='AbortError')$('#msg').textContent='This file could not be played.'});
}
function load(i){
  index=(i+tracks.length)%tracks.length;
  audio.src=tracks[index].url;$('#title').textContent=tracks[index].title;
  $('#msg').textContent='';drawList();play();
}
function step(d){
  if(shuffle&&tracks.length>1){
    let n;do n=Math.floor(Math.random()*tracks.length);while(n===index);
    return load(n);
  }
  load(index<0?0:index+d);
}
const time=s=>isFinite(s)?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:'0:00';

function visualise(){
  g.clearRect(0,0,600,180);
  if(analyser){
    const data=new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    // 48 bars spaced like musical pitch, from 100 Hz to 8 kHz
    for(let i=0;i<48;i++){
      const bin=Math.round(100*80**(i/47)*analyser.fftSize/ctx.sampleRate),v=data[bin];
      g.fillStyle=`hsl(${260-i*1.6},85%,62%)`;
      g.fillRect(i*12.5+1,180-v*.7,10,v*.7);
    }
  }
  if(!audio.paused)requestAnimationFrame(visualise);
}
const playing=()=>{$('#play').textContent=audio.paused?'▶':'⏸';$('#play').setAttribute('aria-label',audio.paused?'Play':'Pause')};
audio.onplay=()=>{playing();visualise()};
audio.onpause=playing;
audio.ontimeupdate=audio.onloadedmetadata=()=>{
  $('#now').textContent=time(audio.currentTime);$('#total').textContent=time(audio.duration);
  $('#seek').value=audio.duration?audio.currentTime/audio.duration*1000:0;
};
audio.onended=()=>audio.loop||step(1);

$('#play').onclick=()=>index<0?load(0):audio.paused?play():audio.pause();
$('#prev').onclick=()=>step(-1);
$('#next').onclick=()=>step(1);
$('#seek').oninput=e=>{if(audio.duration)audio.currentTime=e.target.value/1000*audio.duration};
$('#volume').oninput=e=>audio.volume=+e.target.value;
audio.volume=.7;
function toggle(button,on){button.classList.toggle('on',on);button.setAttribute('aria-pressed',on)}
$('#shuffle').onclick=e=>{shuffle=!shuffle;toggle(e.currentTarget,shuffle)};
$('#repeat').onclick=e=>{audio.loop=!audio.loop;toggle(e.currentTarget,audio.loop)};
$('#files').onchange=e=>{
  for(const f of e.target.files)tracks.push({title:f.name.replace(/\.[^.]+$/,''),url:URL.createObjectURL(f)});
  e.target.value='';drawList();
};
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,button'))return; // controls keep their own keys
  if(e.code==='Space'){e.preventDefault();$('#play').click()}
  if(e.key==='ArrowRight')audio.currentTime+=3;
  if(e.key==='ArrowLeft')audio.currentTime-=3;
});
drawList();
