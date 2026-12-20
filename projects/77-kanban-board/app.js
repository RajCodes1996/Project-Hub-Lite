const KEY='kanban77',$=s=>document.querySelector(s);
const COLS=[['todo','To Do'],['doing','In Progress'],['done','Done']];
const uid=()=>Math.random().toString(36).slice(2,9),today=()=>new Date().toISOString().slice(0,10);
const seed=()=>[
 ['todo','Plan project scope','List the features for version 1','high'],
 ['todo','Design the logo','Try 3 colour options','low'],
 ['doing','Build login page','Form validation with JS','med'],
 ['done','Set up GitHub repo','Add README and .gitignore','low']
].map(([col,title,desc,pri])=>({id:uid(),col,title,desc,pri,due:''}));
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(d))return d}catch(e){}return seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(cards))}catch(e){}}
let cards=load(),editing=null,newCol='todo',dragEl=null,trash=null,tt;
function h(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}

function render(){
  const q=$('#q').value.toLowerCase(),p=$('#p').value,b=$('#board');b.innerHTML='';
  COLS.forEach(([id,name],ci)=>{
    const all=cards.filter(c=>c.col==id),sec=h('section','col'),head=h('div','col-h'),list=h('div','list');
    head.append(h('h2','',name),h('span','count',all.length));list.dataset.col=id;
    all.filter(c=>(!p||c.pri==p)&&(c.title+' '+c.desc).toLowerCase().includes(q)).forEach(c=>list.append(card(c,ci)));
    list.ondragover=e=>{e.preventDefault();if(!dragEl)return;const a=after(list,e.clientY);a?list.insertBefore(dragEl,a):list.append(dragEl)};
    const add=h('button','add','+ Add card');add.onclick=()=>openDlg(null,id);
    sec.append(head,list,add);b.append(sec);
  });
}
function card(c,ci){
  const el=h('article','card pri-'+c.pri);el.draggable=true;el.dataset.id=c.id;
  el.append(h('h3','',c.title));if(c.desc)el.append(h('p','',c.desc));
  const m=h('div','meta');m.append(h('span','tag '+c.pri,c.pri));
  if(c.due)m.append(h('span',c.due<today()&&c.col!='done'?'late':'','📅 '+c.due));
  const act=h('div','act');
  [['◀',-1],['▶',1]].forEach(([s,d])=>{const b=h('button','',s);b.title='Move';b.disabled=!COLS[ci+d];b.onclick=()=>{c.col=COLS[ci+d][0];save();render()};act.append(b)});
  const ed=h('button','','✎'),de=h('button','','🗑');ed.title='Edit';de.title='Delete';
  ed.onclick=()=>openDlg(c);de.onclick=()=>remove(c);act.append(ed,de);m.append(act);el.append(m);
  el.ondragstart=e=>{dragEl=el;el.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',c.id)};
  el.ondragend=()=>{el.classList.remove('drag');drop(el);dragEl=null;save();render()};
  return el;
}
function after(list,y){return [...list.querySelectorAll('.card:not(.drag)')].reduce((r,e)=>{const b=e.getBoundingClientRect(),o=y-b.top-b.height/2;return o<0&&o>r.o?{o,e}:r},{o:-1e9}).e}
function drop(el){
  const list=el.parentNode;if(!list||!list.dataset.col)return;
  const c=cards.find(x=>x.id==el.dataset.id);c.col=list.dataset.col;cards=cards.filter(x=>x!=c);
  const n=el.nextElementSibling,i=n?cards.findIndex(x=>x.id==n.dataset.id):-1;
  i<0?cards.push(c):cards.splice(i,0,c);
}
function remove(c){trash={c,i:cards.indexOf(c)};cards=cards.filter(x=>x!=c);save();render();toast('Card deleted')}
function toast(msg){$('#tmsg').textContent=msg;$('#toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('#toast').hidden=true,4000)}
$('#undo').onclick=()=>{if(trash){cards.splice(trash.i,0,trash.c);trash=null;save();render()}$('#toast').hidden=true};
function openDlg(c,col){
  editing=c;newCol=col||'todo';$('#dt').textContent=c?'Edit card':'New card';
  $('#f-title').value=c?c.title:'';$('#f-desc').value=c?c.desc:'';$('#f-pri').value=c?c.pri:'med';$('#f-due').value=c?c.due:'';
  $('#dlg').showModal();$('#f-title').focus();
}
$('#form').onsubmit=e=>{e.preventDefault();
  const d={title:$('#f-title').value.trim(),desc:$('#f-desc').value.trim(),pri:$('#f-pri').value,due:$('#f-due').value};
  if(!d.title)return;editing?Object.assign(editing,d):cards.push({id:uid(),col:newCol,...d});
  $('#dlg').close();save();render();
};
$('#cancel').onclick=()=>$('#dlg').close();
$('#q').oninput=$('#p').onchange=render;
$('#reset').onclick=()=>{cards=seed();save();render()};
render();
