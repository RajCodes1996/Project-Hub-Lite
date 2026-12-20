/* ===== 1. Markdown engine (no libraries) ===== */
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function inline(s){
  s=esc(s);
  s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
  s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  s=s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g,'$1<em>$2</em>');
  s=s.replace(/~~([^~]+)~~/g,'<del>$1</del>');
  return s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
}
const LI=/^\s*([-*]|\d+\.)\s+/;
function md(src){
  const L=src.replace(/\r/g,'').split('\n'),o=[];let i=0,m;
  while(i<L.length){
    const l=L[i];
    if(/^```/.test(l)){const c=[];i++;while(i<L.length&&!/^```/.test(L[i]))c.push(L[i++]);i++;o.push('<pre><code>'+esc(c.join('\n'))+'</code></pre>');continue}
    if(m=l.match(/^(#{1,6})\s+(.*)/)){const n=m[1].length;o.push('<h'+n+'>'+inline(m[2])+'</h'+n+'>');i++;continue}
    if(/^(-{3,}|\*{3,})\s*$/.test(l)){o.push('<hr>');i++;continue}
    if(/^>\s?/.test(l)){const c=[];while(i<L.length&&/^>\s?/.test(L[i]))c.push(L[i++].replace(/^>\s?/,''));o.push('<blockquote>'+inline(c.join(' '))+'</blockquote>');continue}
    if(LI.test(l)){
      const ord=/^\s*\d+\./.test(l),c=[];while(i<L.length&&LI.test(L[i]))c.push(L[i++].replace(LI,''));
      const items=c.map(x=>{const t=x.match(/^\[( |x)\]\s+(.*)/i);return t?'<li class="task"><input type="checkbox" disabled '+(t[1]!=' '?'checked':'')+'> '+inline(t[2])+'</li>':'<li>'+inline(x)+'</li>'}).join('');
      o.push(ord?'<ol>'+items+'</ol>':'<ul>'+items+'</ul>');continue}
    if(!l.trim()){i++;continue}
    const c=[];while(i<L.length&&L[i].trim()&&!/^(#{1,6}\s|```|>)/.test(L[i])&&!LI.test(L[i]))c.push(L[i++]);
    o.push('<p>'+inline(c.join(' '))+'</p>');
  }
  return o.join('');
}
// ---UI---
/* ===== 2. App ===== */
const KEY='notes78',$=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const WELCOME=['# Welcome 👋','','Write **Markdown** on the left and see it *live* on the right.','','## Try these','- [x] Headings, **bold**, *italic*, ~~strike~~','- [ ] Lists and tasks','- [ ] `inline code` and [links](https://developer.mozilla.org)','','> Notes save automatically in your browser.','','```js','console.log("Hello, Markdown!");','```'].join('\n');
const seed=()=>[
  {id:uid(),title:'Welcome to Markdown Notes',body:WELCOME,tags:['guide'],pin:true,updated:Date.now()},
  {id:uid(),title:'Project ideas',body:'# Ideas\n1. Portfolio site\n2. Weather app\n3. Quiz game',tags:['ideas'],pin:false,updated:Date.now()-864e5}];
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(d)&&d.length)return d}catch(e){}return seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(notes))}catch(e){}}
let notes=load(),cur=notes[0].id,tagF='',trash=null,tSave,tToast;
const note=()=>notes.find(n=>n.id==cur);
const fmt=t=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short'});
const snip=b=>b.replace(/[#*`>\[\]~-]/g,'').replace(/\s+/g,' ').trim().slice(0,60)||'Empty note';

function renderList(){
  const q=$('#sq').value.toLowerCase(),ul=$('#lst');ul.innerHTML='';
  const list=notes.filter(n=>(!tagF||n.tags.includes(tagF))&&(n.title+' '+n.body+' '+n.tags.join(' ')).toLowerCase().includes(q)).sort((a,b)=>b.pin-a.pin||b.updated-a.updated);
  if(!list.length)ul.append(h('li','empty','No notes found'));
  list.forEach(n=>{const li=h('li',n.id==cur?'on':'');li.tabIndex=0;
    li.append(h('b','',(n.pin?'📌 ':'')+(n.title||'Untitled')),h('small','',snip(n.body)),h('span','dt',fmt(n.updated)));
    li.onclick=()=>select(n.id);li.onkeydown=e=>{if(e.key=='Enter')select(n.id)};ul.append(li)});
  const f=$('#flt');f.innerHTML='';
  [...new Set(notes.flatMap(n=>n.tags))].sort().forEach(t=>{const b=h('button','tag'+(t==tagF?' on':''),'#'+t);b.onclick=()=>{tagF=tagF==t?'':t;renderList()};f.append(b)});
}
function renderPreview(){const b=note().body;$('#pv').innerHTML=b.trim()?md(b):'<p class="empty">Nothing to preview yet.</p>';
  const w=b.trim().split(/\s+/).filter(Boolean).length;$('#st').textContent=w+' words · '+b.length+' characters · '+Math.max(1,Math.ceil(w/200))+' min read'}
function select(id){cur=id;const n=note();$('#ti').value=n.title;$('#tg').value=n.tags.join(', ');$('#ed').value=n.body;
  $('#pin').style.opacity=n.pin?1:.5;renderList();renderPreview();setView('edit')}
function onEdit(){const n=note();n.title=$('#ti').value;n.body=$('#ed').value;
  n.tags=$('#tg').value.split(',').map(s=>s.trim().replace(/^#/,'').toLowerCase()).filter(Boolean);n.updated=Date.now();
  renderPreview();clearTimeout(tSave);tSave=setTimeout(()=>{save();renderList()},300)}
function newNote(){const n={id:uid(),title:'',body:'',tags:[],pin:false,updated:Date.now()};notes.unshift(n);save();select(n.id);$('#ti').focus()}
function del(){trash={n:note(),i:notes.indexOf(note())};notes=notes.filter(n=>n.id!=cur);if(!notes.length)notes=[{id:uid(),title:'',body:'',tags:[],pin:false,updated:Date.now()}];
  save();select(notes[0].id);toast('Note deleted')}
function toast(m){$('#tmsg').textContent=m;$('#toast').hidden=false;clearTimeout(tToast);tToast=setTimeout(()=>$('#toast').hidden=true,4500)}
$('#undo').onclick=()=>{if(trash){notes.splice(trash.i,0,trash.n);save();select(trash.n.id);trash=null}$('#toast').hidden=true};

/* toolbar */
function wrap(a,b,ph){const t=$('#ed'),s=t.selectionStart,e=t.selectionEnd;t.setRangeText(a+(t.value.slice(s,e)||ph)+b,s,e,'select');t.focus();onEdit()}
function pre(p){const t=$('#ed'),ls=t.value.lastIndexOf('\n',t.selectionStart-1)+1;t.setRangeText(p,ls,ls,'end');t.focus();onEdit()}
const ACT={b:()=>wrap('**','**','bold'),i:()=>wrap('*','*','italic'),h:()=>pre('## '),c:()=>wrap('`','`','code'),cb:()=>wrap('\n```\n','\n```\n','code'),l:()=>wrap('[','](https://)','link text'),ul:()=>pre('- '),ol:()=>pre('1. '),t:()=>pre('- [ ] '),q:()=>pre('> ')};
document.querySelectorAll('#tb button').forEach(b=>b.onclick=()=>ACT[b.dataset.a]());
$('#ed').onkeydown=e=>{if(!(e.ctrlKey||e.metaKey))return;const k={b:'b',i:'i',k:'l'}[e.key.toLowerCase()];if(k){e.preventDefault();ACT[k]()}};

/* actions */
$('#nw').onclick=newNote;$('#dl').onclick=del;$('#sq').oninput=renderList;
$('#ti').oninput=$('#tg').oninput=$('#ed').oninput=onEdit;
$('#pin').onclick=()=>{const n=note();n.pin=!n.pin;n.updated=Date.now();save();select(n.id)};
$('#ex').onclick=()=>{const n=note(),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([n.body],{type:'text/markdown'}));
  a.download=((n.title||'note').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'note')+'.md';a.click();URL.revokeObjectURL(a.href)};
$('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(note().body);toast('Markdown copied')}catch(e){toast('Copy not allowed here')}};
function setView(v){$('#app').dataset.view=v;document.querySelectorAll('#mt button').forEach(b=>b.classList.toggle('on',b.dataset.v==v))}
document.querySelectorAll('#mt button').forEach(b=>b.onclick=()=>setView(b.dataset.v));
select(cur);
