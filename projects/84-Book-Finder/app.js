/* ===== Book Finder · Project 84 (Open Library API, no key) ===== */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const API='https://openlibrary.org/search.json',LIMIT=20,MAXP=50;
const FIELDS='key,title,author_name,first_publish_year,cover_i,edition_count,number_of_pages_median,subject,ratings_average,ratings_count';
const IDEAS=['Atomic Habits','Harry Potter','Python programming','Haruki Murakami','Artificial intelligence','Mahatma Gandhi','Science fiction'];
function load(){try{return {fav:[],q:'',type:'all',sort:'',...JSON.parse(localStorage.getItem('books84'))}}catch(e){return {fav:[],q:'',type:'all',sort:''}}}
function save(){try{localStorage.setItem('books84',JSON.stringify(S))}catch(e){}}
let S=load(),page=1,total=0,books=[],ctl=null,timer,favView=false;const cache=new Map();

/* ---- helpers ---- */
const isFav=b=>S.fav.some(f=>f.key==b.key);
const cover=(id,sz)=>Number.isInteger(id)?'https://covers.openlibrary.org/b/id/'+id+'-'+sz+'.jpg':null;
const authors=b=>b.authors.length?b.authors.slice(0,2).join(', ')+(b.authors.length>2?' +'+(b.authors.length-2):''):'Unknown author';
function mapBook(d){return {key:d.key,title:d.title||'Untitled',authors:d.author_name||[],year:d.first_publish_year,cover:d.cover_i,editions:d.edition_count,pages:d.number_of_pages_median,subjects:(d.subject||[]).slice(0,8),rating:d.ratings_average,rc:d.ratings_count}}
function ph(title,cls){const d=h('div',cls||'ph',title);let n=0;for(const c of title)n=(n*31+c.charCodeAt(0))%360;d.style.background='linear-gradient(160deg,hsl('+n+',55%,38%),hsl('+(n+50)%360+',55%,24%))';return d}
function img(b,sz,cls){const u=cover(b.cover,sz);if(!u)return ph(b.title,cls=='cv'?'ph':'ph');const i=h('img',cls);i.src=u;i.alt='Cover of '+b.title;i.loading='lazy';i.onerror=()=>i.replaceWith(ph(b.title));return i}

/* ---- search (debounce + abort old requests + cache) ---- */
function url(){const p=new URLSearchParams();p.set(S.type=='all'?'q':S.type,$('#q').value.trim());p.set('page',page);p.set('limit',LIMIT);p.set('fields',FIELDS);if(S.sort)p.set('sort',S.sort);return API+'?'+p}
async function run(reset){
  const q=$('#q').value.trim();favView=false;syncFav();if(q.length<2)return home();if(reset)page=1;
  S.q=q;save();const u=url();if(ctl)ctl.abort();const my=ctl=new AbortController();let timedOut=false;const to=setTimeout(()=>{timedOut=true;my.abort()},15000);
  loading();
  try{
    let d=cache.get(u);if(!d){const r=await fetch(u,{signal:my.signal});if(!r.ok)throw new Error('HTTP '+r.status);d=await r.json();cache.set(u,d)}
    books=(d.docs||[]).map(mapBook);total=d.numFound||0;show();
  }catch(e){if(e.name=='AbortError'&&!timedOut)return;fail()}
  finally{clearTimeout(to)}
}
function loading(){$('#info').textContent='Searching…';$('#pg').hidden=true;const g=$('#grid');g.innerHTML='';for(let i=0;i<10;i++)g.append(h('div','sk'))}
function fail(){$('#info').textContent='';$('#pg').hidden=true;const g=$('#grid');g.innerHTML='';const e=h('div','empty','Could not load books. Check your internet connection.');const b=h('button','','Try again');b.onclick=()=>run();e.append(h('br'),b);g.append(e)}
function home(){$('#info').textContent='';$('#pg').hidden=true;const g=$('#grid');g.innerHTML='';const e=h('div','empty','Search by title, author or subject. Try:');e.append(h('br'));
  IDEAS.forEach(t=>{const b=h('button','',t);b.onclick=()=>{$('#q').value=t;S.type='all';$('#ty').value='all';run(true)};e.append(b)});g.append(e)}

/* ---- render results ---- */
function show(){
  const g=$('#grid');g.innerHTML='';const pages=Math.min(Math.ceil(total/LIMIT),MAXP);
  $('#info').textContent=total?total.toLocaleString()+' results for “'+$('#q').value.trim()+'”':'';
  if(!books.length){g.append(h('div','empty','No books found. Try different words or another search type.'));$('#pg').hidden=true;return}
  books.forEach(b=>g.append(card(b)));
  $('#pg').hidden=pages<2;$('#pn').textContent='Page '+page+' of '+pages;$('#pv').disabled=page<=1;$('#nx').disabled=page>=pages;
}
function card(b){
  const c=h('article','card'),i=img(b,'M','cv'),info=h('div','ci');c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label',b.title+' by '+authors(b));
  info.append(h('b','',b.title),h('small','',authors(b)),h('small','',b.year||'—'));
  const f=h('button','hb'+(isFav(b)?' on':''),isFav(b)?'♥':'♡');f.title='Favourite';f.setAttribute('aria-label','Toggle favourite');f.onclick=e=>{e.stopPropagation();toggleFav(b);f.className='hb'+(isFav(b)?' on':'');f.textContent=isFav(b)?'♥':'♡'};
  c.append(i,info,f);c.onclick=()=>openBook(b);c.onkeydown=e=>{if(e.key=='Enter')openBook(b)};return c}

/* ---- favourites ---- */
function toggleFav(b){const i=S.fav.findIndex(f=>f.key==b.key);i<0?S.fav.unshift(b):S.fav.splice(i,1);save();syncFav();if(favView)showFavs();if($('#dlg').open)modalFav(b)}
function syncFav(){$('#fc').textContent=S.fav.length;$('#fv').setAttribute('aria-pressed',favView)}
function showFavs(){favView=true;syncFav();const g=$('#grid');g.innerHTML='';$('#pg').hidden=true;$('#info').textContent=S.fav.length?S.fav.length+' saved book'+(S.fav.length>1?'s':''):'';
  if(!S.fav.length)g.append(h('div','empty','No favourites yet. Tap ♡ on a book to save it.'));S.fav.forEach(b=>g.append(card(b)))}
$('#fv').onclick=()=>favView?run():showFavs();

/* ---- detail dialog (fetches the long description on demand) ---- */
let openId=0;
function modalFav(b){$('#df').textContent=isFav(b)?'♥ In favourites':'♡ Add to favourites'}
async function openBook(b){
  const id=++openId;$('#dc').innerHTML='';$('#dc').append(img(b,'L','')); $('#dt').textContent=b.title;$('#da').textContent='by '+authors(b);
  const m=$('#dm');m.innerHTML='';[b.year&&'First published '+b.year,b.pages&&b.pages+' pages',b.editions&&b.editions+' editions',b.rating&&'★ '+b.rating.toFixed(1)+(b.rc?' ('+b.rc.toLocaleString()+')':'')].filter(Boolean).forEach(t=>m.append(h('span','',t)));
  const ch=$('#ds');ch.innerHTML='';b.subjects.forEach(s=>{const x=h('button','',s);x.onclick=()=>{$('#dlg').close();$('#q').value=s;S.type='subject';$('#ty').value='subject';run(true)};ch.append(x)});
  modalFav(b);$('#df').onclick=()=>toggleFav(b);
  const ok=/^\/works\/OL\w+$/.test(b.key||'');$('#dl').hidden=!ok;if(ok)$('#dl').href='https://openlibrary.org'+b.key;
  $('#dd').textContent=ok?'Loading description…':'No description available.';$('#dlg').showModal();
  if(!ok)return;
  try{const r=await fetch('https://openlibrary.org'+b.key+'.json');if(!r.ok)throw 0;const w=await r.json();if(id!=openId)return;
    let t=w.description;if(t&&typeof t=='object')t=t.value;t=(t||'').split(/\r?\n-{3,}/)[0].trim();$('#dd').textContent=t?(t.length>900?t.slice(0,900)+'…':t):'No description available for this book.'}
  catch(e){if(id==openId)$('#dd').textContent='Could not load the description.'}
}
$('#dx').onclick=()=>$('#dlg').close();$('#dlg').onclick=e=>{if(e.target==$('#dlg'))$('#dlg').close()};

/* ---- controls ---- */
$('#q').oninput=()=>{clearTimeout(timer);if($('#q').value.trim().length<2)return;timer=setTimeout(()=>run(true),400)};
$('#sf').onsubmit=e=>{e.preventDefault();clearTimeout(timer);run(true)};
$('#ty').onchange=()=>{S.type=$('#ty').value;save();run(true)};$('#so').onchange=()=>{S.sort=$('#so').value;save();run(true)};
const go=n=>{page+=n;run();scrollTo({top:0,behavior:'smooth'})};$('#pv').onclick=()=>go(-1);$('#nx').onclick=()=>go(1);
$('#q').value=S.q;$('#ty').value=S.type;$('#so').value=S.sort;syncFav();S.q.length>=2?run(true):home();
