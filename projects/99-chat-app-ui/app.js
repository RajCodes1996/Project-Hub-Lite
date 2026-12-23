const $=s=>document.querySelector(s);
const KEY='chat99',me=Math.random().toString(36).slice(2,8); // id of this tab
const channel='BroadcastChannel' in window?new BroadcastChannel(KEY):null;
const peers=new Map(),typers=new Map(); // id -> {name, room, seen}
let lastTyping=0,botTimer,mine=new Set(); // keys of messages sent from this tab

const read=(store,key)=>{try{return store.getItem(key)}catch{return null}};
const write=(store,key,value)=>{try{store.setItem(key,value)}catch{}};
try{mine=new Set(JSON.parse(sessionStorage.getItem(KEY+'mine')))}catch{}
let messages=[];
try{const saved=JSON.parse(read(localStorage,KEY));if(Array.isArray(saved))messages=saved}catch{}
$('#name').value=read(sessionStorage,KEY+'name')||'User-'+me.slice(0,3);

const room=()=>$('#room').value;
const myName=()=>$('#name').value.trim()||'Anonymous';
const post=(type,extra)=>channel?.postMessage({type,id:me,name:myName(),room:room(),...extra});

// Merge with stored messages first, so two tabs do not overwrite each other
function save(){
  let stored=[];
  try{stored=JSON.parse(read(localStorage,KEY))||[]}catch{}
  const all=new Map([...stored,...messages].map(m=>[m.key,m]));
  messages=[...all.values()].sort((a,b)=>a.time-b.time).slice(-200);
  write(localStorage,KEY,JSON.stringify(messages));
}
function addMessage(m){
  if(!messages.some(x=>x.key===m.key))messages.push(m);
  save();draw();
}
function newMessage(from,name,text,where){
  return {key:from+Date.now()+Math.random(),from,name,text,room:where,time:Date.now()};
}
// textContent shows messages as plain text, never as HTML
function draw(){
  const list=$('#messages');list.textContent='';
  for(const m of messages.filter(m=>m.room===room())){
    const li=document.createElement('li'),info=document.createElement('small');
    li.className=mine.has(m.key)?'me':'';
    info.textContent=`${m.name} · ${new Date(m.time).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}`;
    li.append(info,m.text);list.append(li);
  }
  list.scrollTop=list.scrollHeight;
}
function status(){
  const now=Date.now();
  for(const [id,p] of peers)if(now-p.seen>5000)peers.delete(id);
  for(const [id,t] of typers)if(now-t.seen>2000)typers.delete(id);
  const here=[...peers.values()].filter(p=>p.room===room()).map(p=>p.name);
  $('#online').textContent=here.length?`Online with you: ${here.join(', ')}`:'No other tab is in this room.';
  const typing=[...typers.values()].filter(t=>t.room===room()).map(t=>t.name);
  $('#typing').textContent=typing.length?`${typing.join(', ')} ${typing.length>1?'are':'is'} typing…`:'';
}

if(channel)channel.onmessage=({data})=>{
  const person={name:data.name,room:data.room,seen:Date.now()};
  if(data.type==='bye'){peers.delete(data.id);typers.delete(data.id)}
  else peers.set(data.id,person);
  if(data.type==='hello')post('here');
  if(data.type==='typing')typers.set(data.id,person);
  if(data.type==='message'){typers.delete(data.id);addMessage(data.message)}
  if(data.type==='clear'){messages=messages.filter(m=>m.room!==data.room);draw()}
  status();
};

const REPLIES=['Interesting! Tell me more.','Nice. What are you building next?','Got it 👍','Open a second tab to chat with yourself!'];
function botReply(where){
  if([...peers.values()].some(p=>p.room===where))return;
  typers.set('bot',{name:'Bot',room:where,seen:Date.now()});status();
  clearTimeout(botTimer);
  botTimer=setTimeout(()=>{
    typers.delete('bot');
    addMessage(newMessage('bot','Bot 🤖',REPLIES[Math.floor(Math.random()*REPLIES.length)],where));status();
  },1200);
}
$('form').onsubmit=e=>{
  e.preventDefault();
  const text=$('#text').value.trim();
  if(!text)return;
  const message=newMessage(me,myName(),text,room());
  mine.add(message.key);write(sessionStorage,KEY+'mine',JSON.stringify([...mine]));
  addMessage(message);post('message',{message});
  $('#text').value='';lastTyping=0;
  botReply(message.room);
};
$('#text').oninput=()=>{
  if(Date.now()-lastTyping>1000){lastTyping=Date.now();post('typing')}
};
$('#name').onchange=()=>{write(sessionStorage,KEY+'name',myName());post('here')};
$('#room').onchange=()=>{post('here');draw();status()};
let armed;
$('#clear').onclick=e=>{ // click twice to confirm
  const b=e.currentTarget;
  if(!armed){b.textContent='Sure? Click again';armed=setTimeout(()=>{armed=0;b.textContent='Clear room'},3000);return}
  clearTimeout(armed);armed=0;b.textContent='Clear room';
  clearTimeout(botTimer);typers.delete('bot');
  messages=messages.filter(m=>m.room!==room());
  write(localStorage,KEY,JSON.stringify(messages));post('clear');draw();status();
};
addEventListener('pagehide',()=>post('bye'));
setInterval(()=>{post('here');status()},1000);
draw();status();post('hello');
