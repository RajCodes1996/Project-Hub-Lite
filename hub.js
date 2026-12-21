const LEVELS=['Productivity Apps','API & Data Apps','Games','Advanced UI Tools','Capstones'];
const LD=['Local storage, DOM and state','fetch(), JSON and async code','Game loops, logic and canvas','Canvas, layouts and data tables','Full apps: PWA, audio, real-time UI'];
const DIFF=['Beginner','Beginner+','Intermediate','Intermediate','Advanced'];
// [no, icon, title, description, level(0-4), tags, ready, folder]  -> set ready=true when a project ships
const P=[
[77,'📋','Kanban Board','Drag-and-drop task board with priorities, search and saved data.',0,['DOM','Drag&Drop','localStorage'],true,'77-kanban-board'],
[78,'📝','Markdown Notes','Split-pane notes app with live preview, tags and export.',0,['Parser','Regex','localStorage'],true,'78-markdown-notes'],
[79,'💰','Expense Tracker','Track spending, see canvas charts, export to CSV.',0,['Canvas','Forms','CSV'],true,'79-expense-tracker'],
[80,'🔥','Habit Tracker','Daily check-ins, streaks and a GitHub-style heatmap.',0,['Dates','Grid','Streaks'],true,'80-habit-tracker'],
[81,'🍅','Focus Suite','Pomodoro timer linked to tasks, with weekly stats.',0,['Timers','State','Charts'],true,'81-focus-suite'],
[82,'⛅','Weather Dashboard','Search any city: current weather and a 7-day forecast.',1,['fetch','Open-Meteo','Async'],true,'82-weather-dashboard'],
[83,'🪙','Crypto Tracker','Live prices, sortable table, sparklines, watchlist.',1,['API','Canvas','Sorting'],true,'83-crypto-tracker'],
[84,'📚','Book Finder','Search millions of books with debounce and favourites.',1,['API','Debounce','Modal'],true,'84-book-finder'],
[85,'🐙','GitHub Analyzer','Profile stats, language chart, compare two users.',1,['API','Charts','Compare'],true,'85-github-analyzer'],
[86,'🌍','Country Explorer','Filter countries by region and population, compare them.',1,['JSON data','Filters','Routing'],true,'86-country-explorer'],
[87,'🐍','Snake Pro','Levels, speed, high score and touch controls.',2,['Canvas','Game loop','Touch'],false,'87-snake-pro'],
[88,'🔢','2048','Slide and merge tiles with animation and undo.',2,['Arrays','Animation','Undo'],false,'88-game-2048'],
[89,'💣','Minesweeper','Flood-fill reveal, flags, timer and difficulty levels.',2,['Recursion','Grid','Timer'],false,'89-minesweeper'],
[90,'⌨️','Typing Master','WPM and accuracy engine with result charts.',2,['Events','Maths','Charts'],false,'90-typing-master'],
[91,'🧠','Quiz Platform','Categories, timer, scoring and a leaderboard.',2,['JSON','Timers','Storage'],false,'91-quiz-platform'],
[92,'🎨','Portfolio Template','Responsive, animated, dark-mode portfolio site.',3,['CSS Grid','Observer','Validation'],false,'92-portfolio-template'],
[93,'📊','Admin Dashboard','KPI cards, charts and a sortable, paginated table.',3,['Tables','Charts','CSV'],false,'93-admin-dashboard'],
[94,'🖼️','Image Editor','Upload, filter, crop, rotate and download images.',3,['Canvas','Pixels','Files'],false,'94-image-editor'],
[95,'✏️','Whiteboard','Draw with tools and colours, undo/redo, export PNG.',3,['Pointer','Canvas','History'],false,'95-whiteboard'],
[96,'📄','Resume Builder','Fill a form, see a live preview, print to PDF.',3,['Forms','Templates','Print'],false,'96-resume-builder'],
[97,'🛒','E-commerce Store','Products, filters, cart and checkout validation.',4,['State','Cart','Forms'],false,'97-ecommerce-store'],
[98,'🎵','Music Player','Playlist, controls and a live audio visualizer.',4,['Audio API','Canvas','Events'],false,'98-music-player'],
[99,'💬','Chat App UI','Messages, typing indicator and multi-tab sync.',4,['Broadcast','State','UI'],false,'99-chat-app-ui'],
[100,'📲','Offline PWA Tasks','Installable task manager that works offline.',4,['PWA','Service Worker','Cache'],false,'100-offline-pwa-tasks'],
[101,'💻','Mini Code Playground','HTML, CSS and JS editors with live preview.',4,['iframe','Editors','Share'],false,'101-code-playground']
];
const FILES=['index.html','style.css','app.js','README.md'];
const $=i=>document.getElementById(i);let lvl=-1,cur=null,mode='l';
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const ready=P.filter(p=>p[6]);
$('sl').textContent=ready.length;$('pg').style.width=ready.length/25*100+'%';$('pt').textContent=ready.length+' of 25 projects live · more added one by one';
function chips(){const c=$('chips');c.innerHTML='';['All',...LEVELS].forEach((n,i)=>{const b=h('button','chip'+(lvl==i-1?' on':''),n);b.onclick=()=>{lvl=i-1;chips();draw()};c.append(b)})}
function draw(){
  const q=$('q').value.toLowerCase(),m=$('main');m.innerHTML='';let any=0;
  LEVELS.forEach((L,li)=>{
    if(lvl>=0&&lvl!=li)return;
    const ps=P.filter(p=>p[4]==li&&(p[2]+' '+p[3]+' '+p[5].join(' ')).toLowerCase().includes(q));if(!ps.length)return;any=1;
    m.append(h('h2','','Level '+(li+1)+' · '+L),h('p','ld',LD[li]+' · '+DIFF[li]));
    const g=h('div','grid');
    ps.forEach(p=>{
      const c=h('div','card '+(p[6]?'rd':'cs'));
      c.append(h('span','n','#'+p[0]),h('div','ic',p[1]),h('h3','',p[2]),h('p','',p[3]));
      const t=h('div','tags');p[5].forEach(x=>t.append(h('span','',x)));
      c.append(t,h('span','sb '+(p[6]?'l':'c'),p[6]?'● LIVE':'Coming soon'));
      const b=h('div','btns'),go=h('button','go',p[6]?'▶ Run live':'Locked'),sr=h('button','','</> Code');
      go.disabled=sr.disabled=!p[6];if(p[6]){go.onclick=()=>openP(p);sr.onclick=()=>{openP(p);setMode('s')}}
      b.append(go,sr);c.append(b);g.append(c)});
    m.append(g)});
  if(!any)m.append(h('div','none','No projects match your search.'));
}
function base(){return 'projects/'+cur[7]+'/'}
function openP(p,hash){cur=p;mode='l';$('m').classList.add('o');$('t').textContent='#'+p[0]+' '+p[2];$('bt').href=base()+'index.html';
  $('f').src=base()+'index.html';if(!hash)location.hash='p'+p[0];setMode('l')}
function setMode(x){mode=x;$('bl').className=x=='l'?'a':'';$('bs').className=x=='s'?'a':'';
  $('f').hidden=x!='l';$('pr').hidden=x!='s';$('fs').hidden=x!='s';$('bd1').hidden=x!='l';
  if(x=='s'){const f=$('fs');f.innerHTML='';FILES.forEach((n,i)=>{const b=h('button',i?'':'a',n);b.onclick=()=>{[...f.children].forEach(c=>c.className='');b.className='a';src(n)};f.append(b)});src(FILES[0])}}
function src(n){$('pr').textContent='Loading…';fetch(base()+n).then(r=>r.ok?r.text():Promise.reject()).then(t=>$('pr').textContent=t).catch(()=>$('pr').textContent='Could not load '+n+'. Serve the site over http (for example: python -m http.server).')}
function close_(){$('m').classList.remove('o');$('f').src='about:blank';if(location.hash)history.replaceState(null,'',location.pathname+location.search)}
function step(d){const i=(ready.indexOf(cur)+d+ready.length)%ready.length;openP(ready[i])}
$('bl').onclick=()=>setMode('l');$('bs').onclick=()=>setMode('s');$('bd1').onclick=()=>$('f').classList.toggle('mob');
$('bf').onclick=()=>{const e=mode=='l'?$('f'):$('pr');e.requestFullscreen&&e.requestFullscreen()};
$('bp').onclick=()=>step(-1);$('bn').onclick=()=>step(1);$('bx').onclick=close_;
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&$('m').classList.contains('o'))close_()});
function route(){const n=+(location.hash.match(/^#p(\d+)$/)||[])[1],p=ready.find(x=>x[0]==n);if(p&&cur!=p)openP(p,1)}
addEventListener('hashchange',route);$('q').oninput=draw;chips();draw();route();