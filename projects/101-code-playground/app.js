const $=s=>document.querySelector(s);
const KEY='playground101',IDS=['html','css','js'];
const SAMPLE={
  html:'<h1>Hello!</h1>\n<button id="btn">Click me</button>',
  css:'body { font-family: sans-serif; text-align: center; }\nbutton { padding: 8px 16px; }',
  js:'let clicks = 0;\nbtn.onclick = () => console.log("Clicks:", ++clicks);'
};
let timer,shared=false;

const read=()=>Object.fromEntries(IDS.map(id=>[id,$('#'+id).value]));
const fill=code=>IDS.forEach(id=>$('#'+id).value=String(code[id]??''));
const say=text=>$('#msg').textContent=text;

// Base64 that also handles emoji and other non-English text
const encode=code=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(code))));
const decode=text=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(text),c=>c.charCodeAt(0))));

// Send console output and errors from the preview back to this page
const BRIDGE=`<script>
const send=(t)=>parent.postMessage({playground:t},'*');
for(const n of ['log','warn','error','info'])console[n]=(...a)=>send(a.map(x=>{
  try{return typeof x==='object'?JSON.stringify(x):String(x)}catch{return String(x)}
}).join(' '));
onerror=(m)=>send('Error: '+m);
onunhandledrejection=(e)=>send('Error: '+e.reason);
<\/script>`;
function page({html,css,js},bridge=''){
  const safe=(code,tag)=>code.replace(new RegExp('</'+tag,'gi'),'<\\/'+tag);
  return `<!doctype html><html><head><meta charset="utf-8">${bridge}<style>${safe(css,'style')}</style></head><body>${html}<script>${safe(js,'script')}<\/script></body></html>`;
}
// The iframe is sandboxed without same-origin, so preview code cannot read this page or its storage
function run(){
  $('#console').textContent='';
  $('#preview').srcdoc=page(read(),BRIDGE);
}
addEventListener('message',e=>{
  if(e.source!==$('#preview').contentWindow||typeof e.data?.playground!=='string')return;
  const out=$('#console');
  out.textContent=(out.textContent+e.data.playground+'\n').slice(-4000);
  out.scrollTop=out.scrollHeight;
});

function changed(){
  try{localStorage.setItem(KEY,JSON.stringify(read()))}catch{}
  say('');$('#link').hidden=true;
  clearTimeout(timer);
  if($('#auto').checked)timer=setTimeout(run,600);
}
for(const id of IDS){
  const area=$('#'+id);
  area.oninput=changed;
  area.onkeydown=e=>{
    if(e.key==='Escape')return area.blur(); // Esc leaves the editor
    if(e.key==='Tab'&&!e.shiftKey){
      e.preventDefault();area.setRangeText('  ',area.selectionStart,area.selectionEnd,'end');changed();
    }
  };
}
$('#run').onclick=run;
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}});
$('#share').onclick=async()=>{
  const url=location.href.split('#')[0]+'#code='+encodeURIComponent(encode(read()));
  $('#link').value=url;$('#link').hidden=false;$('#link').select();
  try{await navigator.clipboard.writeText(url);say('Link copied.')}catch{say('Copy the link below.')}
};
$('#download').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([page(read())],{type:'text/html'}));
  a.download='playground.html';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
let armed;
$('#reset').onclick=e=>{ // click twice to confirm
  const b=e.currentTarget;
  if(!armed){b.textContent='Sure? Click again';armed=setTimeout(()=>{armed=0;b.textContent='Reset'},3000);return}
  clearTimeout(armed);armed=0;b.textContent='Reset';fill(SAMPLE);changed();run();
};

// Load a shared link, else saved work, else the sample
function start(){
  const match=location.hash.match(/^#code=(.+)$/);
  let code=SAMPLE;shared=false;
  try{
    if(match){code=decode(decodeURIComponent(match[1]));shared=true}
    else code=JSON.parse(localStorage.getItem(KEY))||SAMPLE;
  }catch{say('That link or saved data could not be read.')}
  fill(code);
  // Shared code waits for a click, so read it before running it
  if(shared){$('#preview').srcdoc='';say('Shared code loaded. Check it, then press Run. Editing replaces your saved work.')}
  else run();
}
addEventListener('hashchange',start);
start();
