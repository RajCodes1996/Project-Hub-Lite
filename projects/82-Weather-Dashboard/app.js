/* ===== Weather Dashboard · Project 82 (Open-Meteo, no API key) ===== */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const API={geo:'https://geocoding-api.open-meteo.com/v1/search',wx:'https://api.open-meteo.com/v1/forecast'};
const KEY='weather82',DEFAULT={name:'Delhi',admin1:'Delhi',country:'India',lat:28.6519,lon:77.2315};

/* ---- WMO weather codes -> icon, label, sky theme ---- */
const WMO={};const grp=(codes,i,l,s)=>codes.forEach(c=>WMO[c]=[i,l,s]);
grp([0],'☀️','Clear sky','clear');grp([1],'🌤️','Mainly clear','clear');grp([2],'⛅','Partly cloudy','cloud');grp([3],'☁️','Overcast','cloud');grp([45,48],'🌫️','Fog','fog');
grp([51,53,55],'🌦️','Drizzle','rain');grp([56,57],'🌧️','Freezing drizzle','rain');grp([61,63,65],'🌧️','Rain','rain');grp([66,67],'🌧️','Freezing rain','rain');
grp([71,73,75,77],'🌨️','Snow','snow');grp([80,81,82],'🌦️','Rain showers','rain');grp([85,86],'🌨️','Snow showers','snow');grp([95,96,99],'⛈️','Thunderstorm','storm');
function wx(code,day){let [i,l,s]=WMO[code]||['❓','Unknown','cloud'];if(!day&&code<=1){i='🌙';if(s=='clear')s='night'}return [i,l,s]}

/* ---- state (saved in localStorage) ---- */
function load(){try{return {unit:'c',recent:[],last:null,...JSON.parse(localStorage.getItem(KEY))}}catch(e){return {unit:'c',recent:[],last:null}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
let S=load(),place=S.last?S.last.place:DEFAULT,data=null,stamp=0,req=0;

/* ---- helpers ---- */
const temp=c=>c==null?'–':Math.round(S.unit=='f'?c*9/5+32:c)+'°';
const spd=k=>k==null?'–':Math.round(S.unit=='f'?k*.621371:k)+(S.unit=='f'?' mph':' km/h');
const compass=d=>['N','NE','E','SE','S','SW','W','NW'][Math.round(d/45)%8];
const clock=s=>{const H=+s.slice(11,13);return (H%12||12)+':'+s.slice(14,16)+(H<12?' am':' pm')};
const hour=s=>{const H=+s.slice(11,13);return (H%12||12)+(H<12?' am':' pm')};
const uvl=u=>u==null?'–':Math.round(u)+' '+(u<3?'Low':u<6?'Moderate':u<8?'High':u<11?'Very high':'Extreme');
const label=p=>p.name+(p.admin1&&p.admin1!=p.name?', '+p.admin1:'')+(p.country?', '+p.country:'');
async function getJSON(url){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);
  try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}

/* ---- load weather ---- */
async function loadWx(p){
  place=p;const id=++req;setMsg('loading');
  const url=API.wx+'?latitude='+p.lat+'&longitude='+p.lon+'&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure'
    +'&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto&forecast_days=7';
  try{
    const d=await getJSON(url);if(id!=req)return;
    data=d;stamp=Date.now();S.last={place:p,data:d,at:stamp};
    S.recent=[p,...S.recent.filter(r=>!(r.lat==p.lat&&r.lon==p.lon))].slice(0,5);save();render();
  }catch(e){
    if(id!=req)return;
    const c=S.last&&S.last.place.lat==p.lat&&S.last.place.lon==p.lon?S.last:null;
    if(c){data=c.data;stamp=c.at;render('You seem to be offline. Showing saved data from '+new Date(c.at).toLocaleString([],{hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'})+'.')}
    else{data=null;setMsg('error','Could not load the weather. Check your internet connection.')}
  }
}
function setMsg(kind,text){const m=$('#msg'),o=$('#out');m.hidden=false;m.innerHTML='';
  if(kind=='loading'){o.innerHTML='';m.append(h('div','spin'),h('div','','Loading weather…'))}
  else{o.innerHTML='';m.append(h('div','',text));const b=h('button','','Try again');b.onclick=()=>loadWx(place);m.append(b)}}

/* ---- render ---- */
function render(note){
  const o=$('#out');o.innerHTML='';$('#msg').hidden=true;
  const c=data.current,d=data.daily,hr=data.hourly,[ic,lb,sky]=wx(c.weather_code,c.is_day);
  document.body.dataset.sky=sky;$('#un').textContent=S.unit=='c'?'°F':'°C';
  if(note)o.append(h('div','note',note));
  /* hero */
  const hero=h('section','card hero'),left=h('div'),now=h('div','now'),tx=h('div');
  left.append(h('div','loc',label(place)),h('small','',new Date(c.time.slice(0,10)+'T12:00').toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})+' · local time '+clock(c.time)));
  tx.append(h('div','tp',temp(c.temperature_2m)),h('div','lb',lb));now.append(h('div','ic',ic),tx);left.append(now);
  const side=h('div','side');[['Feels like',temp(c.apparent_temperature)],['High / Low',temp(d.temperature_2m_max[0])+' / '+temp(d.temperature_2m_min[0])]].forEach(([k,v])=>{const p=h('div','',k+': ');p.append(h('b','',v));side.append(p)});
  hero.append(left,side);o.append(hero);
  /* detail tiles */
  const T=[['💧','Humidity',c.relative_humidity_2m+'%'],['💨','Wind',spd(c.wind_speed_10m)+' '+compass(c.wind_direction_10m)],['🌡️','Pressure',Math.round(c.surface_pressure)+' hPa'],['🌧️','Precipitation',c.precipitation+' mm'],
    ['☔','Rain chance today',(d.precipitation_probability_max[0]??'–')+'%'],['🕶️','UV index (max)',uvl(d.uv_index_max[0])],['🌅','Sunrise',clock(d.sunrise[0])],['🌇','Sunset',clock(d.sunset[0])]];
  const tiles=h('section','card');tiles.append(h('h2','','Details'));const tg=h('div','tiles');
  T.forEach(([e,k,v])=>{const t=h('div','tile');t.append(h('small','',e+' '+k),h('b','',v));tg.append(t)});tiles.append(tg);o.append(tiles);
  /* next 24 hours */
  let i=hr.time.findIndex(t=>t>=c.time.slice(0,13)+':00');if(i<0)i=0;
  const hs=h('section','card');hs.append(h('h2','','Next 24 hours'));const strip=h('div','hrs');
  hr.time.slice(i,i+24).forEach((t,k)=>{const H=+t.slice(11,13),x=h('div','hr'),pr=hr.precipitation_probability[i+k];
    x.append(h('small','',k?hour(t):'Now'),h('div','e',wx(hr.weather_code[i+k],H>=6&&H<19)[0]),h('b','',temp(hr.temperature_2m[i+k])),h('div','p',pr>=20?'💧'+pr+'%':''));strip.append(x)});
  hs.append(strip);o.append(hs);
  /* 7-day forecast with range bars */
  const ds=h('section','card');ds.append(h('h2','','7-day forecast'));
  const lo=Math.min(...d.temperature_2m_min),hi=Math.max(...d.temperature_2m_max),span=hi-lo||1;
  d.time.forEach((t,k)=>{const r=h('div','day'),pr=d.precipitation_probability_max[k],bar=h('div','rng'),f=h('i');
    f.style.left=(d.temperature_2m_min[k]-lo)/span*100+'%';f.style.width=Math.max(4,(d.temperature_2m_max[k]-d.temperature_2m_min[k])/span*100)+'%';bar.append(f);
    r.append(h('b','',k?new Date(t+'T12:00').toLocaleDateString(undefined,{weekday:'short'}):'Today'),h('span','e',wx(d.weather_code[k],1)[0]),h('span','p',pr>=20?'💧'+pr+'%':''),h('span','mn',temp(d.temperature_2m_min[k])),bar,h('span','',temp(d.temperature_2m_max[k])));
    ds.append(r)});
  o.append(ds);renderRecent();
}
function renderRecent(){const r=$('#rc');r.innerHTML='';S.recent.forEach(p=>{const b=h('button','',p.name);b.title=label(p);b.onclick=()=>loadWx(p);r.append(b)})}

/* ---- city search: debounce + stale-response guard + keyboard ---- */
let st,sid=0,list=[],hi=-1;
function closeSug(){$('#sg').hidden=true;$('#q').setAttribute('aria-expanded','false');list=[];hi=-1}
function showSug(res){const ul=$('#sg');ul.innerHTML='';hi=-1;list=res||[];ul.hidden=false;$('#q').setAttribute('aria-expanded','true');
  if(!res)return ul.append(h('li','no','Search failed. Check your connection.'));
  if(!res.length)return ul.append(h('li','no','No city found'));
  res.forEach((p,i)=>{const li=h('li');li.setAttribute('role','option');li.append(h('b','',p.name),h('small','',[p.admin1,p.country].filter(Boolean).join(', ')));li.onmousedown=e=>{e.preventDefault();pick(p)};ul.append(li)})}
async function suggest(q){const id=++sid;
  try{const d=await getJSON(API.geo+'?name='+encodeURIComponent(q)+'&count=5&language=en&format=json');if(id!=sid)return;
    showSug((d.results||[]).map(r=>({name:r.name,admin1:r.admin1||'',country:r.country||'',lat:r.latitude,lon:r.longitude})))}
  catch(e){if(id==sid)showSug(null)}}
function pick(p){$('#q').value='';closeSug();loadWx(p)}
$('#q').oninput=()=>{clearTimeout(st);const q=$('#q').value.trim();if(q.length<2){sid++;closeSug();return}st=setTimeout(()=>suggest(q),300)};
$('#q').onblur=()=>setTimeout(closeSug,120);
$('#q').onkeydown=async e=>{const q=$('#q').value.trim(),items=[...$('#sg').querySelectorAll('li:not(.no)')];
  if(e.key=='ArrowDown'||e.key=='ArrowUp'){if(!items.length)return;e.preventDefault();hi=(hi+(e.key=='ArrowDown'?1:-1)+items.length)%items.length;items.forEach((x,i)=>x.classList.toggle('hi',i==hi))}
  else if(e.key=='Enter'){e.preventDefault();clearTimeout(st);if(q.length<2)return;if(!list.length)await suggest(q);if(list.length)pick(list[hi>=0?hi:0])}
  else if(e.key=='Escape')closeSug()};

/* ---- buttons ---- */
$('#un').onclick=()=>{S.unit=S.unit=='c'?'f':'c';save();if(data)render()};
$('#rf').onclick=()=>loadWx(place);
$('#gl').onclick=()=>{if(!navigator.geolocation)return setMsg('error','Location is not supported in this browser.');setMsg('loading');
  navigator.geolocation.getCurrentPosition(p=>loadWx({name:'My location',admin1:'',country:'',lat:+p.coords.latitude.toFixed(3),lon:+p.coords.longitude.toFixed(3)}),
    ()=>setMsg('error','Location permission was denied. Search for a city instead.'),{timeout:10000})};
renderRecent();loadWx(place);