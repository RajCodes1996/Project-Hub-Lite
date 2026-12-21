/* ===== Crypto Tracker · Project 83 (CoinGecko public API) ===== */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const KEY='crypto83',REFRESH=60,API='https://api.coingecko.com/api/v3/coins/markets';
const url=cur=>API+'?vs_currency='+cur+'&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=24h,7d';
function load(){try{return {cur:'usd',watch:[],only:false,cache:null,...JSON.parse(localStorage.getItem(KEY))}}catch(e){return {cur:'usd',watch:[],only:false,cache:null}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let S=load(),data=[],prev={},stamp=0,busy=false,next=REFRESH,sort={k:'rank',dir:1},open=null;

/* ---- formatting ---- */
const money=(n,c=S.cur)=>{if(n==null)return '–';const d=n>=1?2:n>=.01?4:6;return new Intl.NumberFormat('en-US',{style:'currency',currency:c.toUpperCase(),minimumFractionDigits:Math.min(d,2),maximumFractionDigits:d}).format(n)};
const compact=(n,c=S.cur)=>n==null?'–':new Intl.NumberFormat('en-US',{style:'currency',currency:c.toUpperCase(),notation:'compact',maximumFractionDigits:2}).format(n);
const pct=n=>n==null?'–':(n>=0?'+':'')+n.toFixed(2)+'%';
const cls=n=>n==null?'':n>=0?'up':'down';
const clock=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});

/* ---- fetching ---- */
async function getJSON(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{const r=await fetch(u,{signal:c.signal});if(!r.ok){const e=new Error('HTTP '+r.status);e.status=r.status;throw e}return await r.json()}finally{clearTimeout(t)}}
async function fetchData(){
  if(busy)return;busy=true;$('#s4').textContent='Updating…';let wait=REFRESH;
  try{
    const d=await getJSON(url(S.cur));if(!Array.isArray(d))throw new Error('Unexpected response');
    prev={};data.forEach(c=>prev[c.id]=c.current_price);data=d;stamp=Date.now();S.cache={cur:S.cur,data:d,at:stamp};save();note('');render();
  }catch(e){
    if(e.status==429){wait=90;note('Rate limit reached: the free CoinGecko API allows only a few requests per minute. Trying again in 90 seconds.')}
    else if(data.length)note('Could not refresh. Showing saved prices from '+clock(stamp)+'.');
    else{note('Could not load prices. Check your internet connection and press ↻.');$('#em').hidden=false;$('#em').textContent='No data yet.'}
    $('#s4').textContent='Offline';
  }
  busy=false;next=wait;
}
function note(m){const n=$('#note');n.hidden=!m;n.textContent=m}

/* ---- sorting + rendering ---- */
const KEYS={rank:c=>c.market_cap_rank,name:c=>c.name.toLowerCase(),price:c=>c.current_price,d24:c=>c.price_change_percentage_24h_in_currency,d7:c=>c.price_change_percentage_7d_in_currency,cap:c=>c.market_cap};
function sorted(list){const f=KEYS[sort.k];return list.slice().sort((a,b)=>{let x=f(a),y=f(b);if(x==null)x=-Infinity;if(y==null)y=-Infinity;return (x<y?-1:x>y?1:0)*sort.dir})}
function render(){
  const q=$('#q').value.trim().toLowerCase(),tb=$('#tb');tb.innerHTML='';
  const list=sorted(data.filter(c=>(!S.only||S.watch.includes(c.id))&&(c.name+' '+c.symbol).toLowerCase().includes(q)));
  $('#em').hidden=list.length>0;if(!list.length&&data.length)$('#em').textContent=S.only&&!S.watch.length?'Your watchlist is empty. Click ☆ next to a coin to add it.':'No coins match your search.';
  list.forEach(c=>{
    const tr=h('tr'),star=h('button','star'+(S.watch.includes(c.id)?' on':''),S.watch.includes(c.id)?'★':'☆'),td0=h('td');star.title='Watchlist';star.setAttribute('aria-label','Toggle watchlist for '+c.name);
    star.onclick=e=>{e.stopPropagation();const i=S.watch.indexOf(c.id);i<0?S.watch.push(c.id):S.watch.splice(i,1);save();render()};td0.append(star);
    const co=h('div','coin'),im=h('img');if(/^https:\/\//.test(c.image||''))im.src=c.image;im.alt='';im.loading='lazy';im.onerror=()=>im.style.visibility='hidden';
    const nm=h('div');nm.append(h('b','',c.name),h('small','',c.symbol));co.append(im,nm);const tdc=h('td');tdc.append(co);
    const pr=h('td','n',money(c.current_price));if(prev[c.id]!=null&&prev[c.id]!=c.current_price)pr.classList.add(c.current_price>prev[c.id]?'fu':'fd');
    const d24=c.price_change_percentage_24h_in_currency,d7=c.price_change_percentage_7d_in_currency;
    const sp=h('td','sp'),cv=h('canvas');cv.width=220;cv.height=64;cv.style.cssText='width:110px;height:32px;display:block';sp.append(cv);
    tr.append(td0,h('td','rk',c.market_cap_rank),tdc,pr,h('td','n '+cls(d24),pct(d24)),h('td','n h7 '+cls(d7),pct(d7)),h('td','n hc',compact(c.market_cap)),sp);
    tr.onclick=()=>openCoin(c);tb.append(tr);
    const arr=(c.sparkline_in_7d||{}).price||[];if(arr.length>1){const x=cv.getContext('2d');x.scale(2,2);spark(x,arr,110,32,arr[arr.length-1]>=arr[0]?'#34d399':'#f87171')}});
  document.querySelectorAll('th[data-k]').forEach(th=>{const on=th.dataset.k==sort.k;th.classList.toggle('on',on);th.classList.toggle('desc',on&&sort.dir<0);th.setAttribute('aria-sort',on?(sort.dir>0?'ascending':'descending'):'none')});
  summary();if(open)drawChart();
}
function summary(){
  if(!data.length)return;const by=data.filter(c=>c.price_change_percentage_24h_in_currency!=null).sort((a,b)=>b.price_change_percentage_24h_in_currency-a.price_change_percentage_24h_in_currency),g=by[0],l=by[by.length-1];
  $('#s1').textContent=compact(data.reduce((s,c)=>s+(c.market_cap||0),0));
  $('#s2').textContent=g?g.symbol.toUpperCase()+' '+pct(g.price_change_percentage_24h_in_currency):'–';$('#s2').className=cls(g&&g.price_change_percentage_24h_in_currency);
  $('#s3').textContent=l?l.symbol.toUpperCase()+' '+pct(l.price_change_percentage_24h_in_currency):'–';$('#s3').className=cls(l&&l.price_change_percentage_24h_in_currency);
  $('#s4').textContent='Updated '+clock(stamp);
}

/* ---- charts (canvas) ---- */
function spark(x,arr,w,hh,col){
  const mn=Math.min(...arr),sp=(Math.max(...arr)-mn)||1;x.beginPath();
  arr.forEach((v,i)=>{const px=i/(arr.length-1)*w,py=hh-2-(v-mn)/sp*(hh-4);i?x.lineTo(px,py):x.moveTo(px,py)});
  x.strokeStyle=col;x.lineWidth=1.5;x.lineJoin='round';x.stroke();
}
let hov=-1;
function drawChart(){
  const c=open,arr=(c.sparkline_in_7d||{}).price||[],cv=$('#bc'),r=devicePixelRatio||1,w=cv.clientWidth,hh=cv.clientHeight;if(arr.length<2||!w)return;
  cv.width=w*r;cv.height=hh*r;const x=cv.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,hh);
  const mn=Math.min(...arr),mx=Math.max(...arr),sp=(mx-mn)||1,P={l:6,r:62,t:10,b:8},cw=w-P.l-P.r,ch=hh-P.t-P.b,col=arr[arr.length-1]>=arr[0]?'#34d399':'#f87171';
  const X=i=>P.l+i/(arr.length-1)*cw,Y=v=>P.t+ch-(v-mn)/sp*ch;
  x.font='11px system-ui';x.fillStyle='#8b98b8';x.strokeStyle='rgba(148,163,255,.14)';x.lineWidth=1;x.textAlign='left';
  for(let i=0;i<4;i++){const v=mn+sp*i/3,y=Y(v);x.beginPath();x.moveTo(P.l,y);x.lineTo(w-P.r,y);x.stroke();x.fillText(compact(v),w-P.r+6,y+4)}
  const g=x.createLinearGradient(0,P.t,0,P.t+ch);g.addColorStop(0,col+'55');g.addColorStop(1,col+'00');
  x.beginPath();arr.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v)));x.strokeStyle=col;x.lineWidth=2;x.stroke();x.lineTo(X(arr.length-1),P.t+ch);x.lineTo(X(0),P.t+ch);x.closePath();x.fillStyle=g;x.fill();
  const tip=$('#tip');
  if(hov>=0){const px=X(hov),py=Y(arr[hov]);x.strokeStyle='#8b98b8';x.setLineDash([4,4]);x.beginPath();x.moveTo(px,P.t);x.lineTo(px,P.t+ch);x.stroke();x.setLineDash([]);
    x.beginPath();x.arc(px,py,4,0,7);x.fillStyle=col;x.fill();x.strokeStyle='#0e1530';x.lineWidth=2;x.stroke();
    const t=stamp-(arr.length-1-hov)*36e5;tip.hidden=false;tip.textContent=new Date(t).toLocaleString([],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · '+money(arr[hov]);
    tip.style.left=Math.min(Math.max(px-tip.offsetWidth/2,0),w-tip.offsetWidth)+'px'}else tip.hidden=true;
}
$('#bc').onpointermove=e=>{if(!open)return;const arr=open.sparkline_in_7d.price,rc=e.target.getBoundingClientRect(),w=rc.width,i=Math.round((e.clientX-rc.left-6)/(w-68)*(arr.length-1));hov=Math.min(arr.length-1,Math.max(0,i));drawChart()};
$('#bc').onpointerleave=()=>{hov=-1;if(open)drawChart()};

/* ---- detail dialog ---- */
function openCoin(c){
  open=c;hov=-1;const im=$('#di');im.src=/^https:\/\//.test(c.image||'')?c.image:'';$('#dn').textContent=c.name;$('#ds').textContent=c.symbol.toUpperCase()+' · Rank #'+c.market_cap_rank;
  $('#dpr').textContent=money(c.current_price);const d=c.price_change_percentage_24h_in_currency;$('#dch').textContent=pct(d)+' (24h)';$('#dch').className=cls(d);
  const T=[['24h high',money(c.high_24h)],['24h low',money(c.low_24h)],['Market cap',compact(c.market_cap)],['All-time high',money(c.ath)],['From ATH',pct(c.ath_change_percentage)],['Circulating supply',c.circulating_supply!=null?new Intl.NumberFormat('en-US',{notation:'compact'}).format(c.circulating_supply)+' '+c.symbol.toUpperCase():'–']];
  const t=$('#dt');t.innerHTML='';T.forEach(([k,v])=>{const e=h('div');e.append(h('small','',k),h('b','',v));t.append(e)});
  $('#dlg').showModal();drawChart();
}
$('#dx').onclick=()=>$('#dlg').close();$('#dlg').onclose=()=>open=null;
$('#dlg').onclick=e=>{if(e.target==$('#dlg'))$('#dlg').close()};
addEventListener('resize',()=>{if(open)drawChart()});

/* ---- controls ---- */
document.querySelectorAll('th[data-k]').forEach(th=>th.onclick=()=>{const k=th.dataset.k;sort=sort.k==k?{k,dir:-sort.dir}:{k,dir:k=='name'||k=='rank'?1:-1};render()});
$('#q').oninput=render;
$('#wl').onclick=()=>{S.only=!S.only;$('#wl').setAttribute('aria-pressed',S.only);$('#wl').textContent=(S.only?'★':'☆')+' Watchlist';save();render()};
$('#cur').onchange=()=>{S.cur=$('#cur').value;S.cache=null;data=[];prev={};save();$('#tb').innerHTML='';busy=false;fetchData()};
$('#rf').onclick=()=>{next=REFRESH;fetchData()};

/* ---- auto refresh (paused while the tab is hidden) ---- */
setInterval(()=>{if(document.hidden||busy)return;next--;if(next<=0)fetchData();else if(data.length&&!$('#s4').textContent.startsWith('Updating'))$('#s4').title='Next update in '+next+'s'},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-stamp>REFRESH*1000)fetchData()});

/* ---- start: show saved prices instantly, then refresh ---- */
$('#cur').value=S.cur;$('#wl').setAttribute('aria-pressed',S.only);$('#wl').textContent=(S.only?'★':'☆')+' Watchlist';
if(S.cache&&S.cache.cur==S.cur){data=S.cache.data;stamp=S.cache.at;render()}
fetchData();
