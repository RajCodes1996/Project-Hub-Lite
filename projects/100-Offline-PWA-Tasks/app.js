const $=s=>document.querySelector(s);
const h=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e};
const KEY='tasks100';
let tasks=[],filter='All',removed=[];
try{const saved=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(saved))tasks=saved}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(tasks))}catch{}draw()};
const today=()=>new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time

function draw(){
  const list=$('#list');list.textContent='';
  const shown=tasks.filter(t=>filter==='All'||(filter==='Done')===t.done);
  for(const t of shown){
    const li=h('li'),box=h('input'),label=h('span',t.text),del=h('button','🗑');
    box.type='checkbox';box.checked=t.done;box.setAttribute('aria-label','Done: '+t.text);
    box.onchange=()=>{t.done=box.checked;save()};
    const late=t.due&&t.due<today()&&!t.done;
    li.className=(t.done?'done':'')+(late?' late':'');
    if(t.due)label.append(h('small',(late?'Overdue: ':'Due: ')+t.due));
    del.setAttribute('aria-label','Delete: '+t.text);
    del.onclick=()=>remove(x=>x===t);
    li.append(box,label,del);list.append(li);
  }
  if(!shown.length)list.append(h('li','Nothing here yet.'));
  $('#left').textContent=`${tasks.filter(t=>!t.done).length} left to do`;
  document.querySelectorAll('#filters button').forEach(b=>{b.className=b.textContent===filter?'on':''});
}
function remove(match){
  const gone=tasks.filter(match);
  if(!gone.length)return;
  removed=gone;tasks=tasks.filter(t=>!match(t));
  $('#undo').hidden=false;save();
}
$('form').onsubmit=e=>{
  e.preventDefault();
  const text=$('#text').value.trim();
  if(!text)return;
  tasks.unshift({id:Date.now(),text,due:$('#due').value,done:false});
  e.target.reset();save();
};
$('#clear').onclick=()=>remove(t=>t.done);
$('#undo').onclick=()=>{tasks=[...removed,...tasks];removed=[];$('#undo').hidden=true;save()};
for(const name of ['All','Active','Done']){
  const b=h('button',name);b.onclick=()=>{filter=name;draw()};$('#filters').append(b);
}

// Offline support needs http://localhost or https, not a double-clicked file
let ready=false;
function status(){
  $('#status').textContent=(navigator.onLine?'🟢 Online':'🔴 Offline')+(ready?' · ready to work offline':'');
}
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
  navigator.serviceWorker.ready.then(()=>{ready=true;status()});
}
addEventListener('online',status);addEventListener('offline',status);

// Chrome and Edge fire this when the app can be installed
let prompt_;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e;$('#install').hidden=false});
$('#install').onclick=async()=>{await prompt_.prompt();$('#install').hidden=true};

status();draw();
