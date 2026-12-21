/* ===== GitHub Profile Analyzer · Project 85 (GitHub REST API, no login) ===== */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const API='https://api.github.com',TTL=10*60*1000,NAME=/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const LC={JavaScript:'#f1e05a',TypeScript:'#3178c6',Python:'#3572A5',Java:'#b07219',HTML:'#e34c26',CSS:'#563d7c','C++':'#f34b7d',C:'#aaaaaa','C#':'#178600',Go:'#00ADD8',Rust:'#dea584',PHP:'#8892bf',Ruby:'#cc342d',Shell:'#89e051','Jupyter Notebook':'#DA5B0B',Kotlin:'#A97BFF',Swift:'#F05138',Dart:'#00B4AB',Vue:'#41b883'};
const lcol=l=>{if(LC[l])return LC[l];let n=0;for(const c of l)n=(n*31+c.charCodeAt(0))%360;return 'hsl('+n+',55%,55%)'};
const fmt=n=>new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n);
class AppErr extends Error{constructor(type,extra){super(type);this.type=type;this.extra=extra}}

/* ---- GitHub request: timeout, status handling and rate-limit headers ---- */
async function gh(path){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);let r;
  try{r=await fetch(API+path,{signal:c.signal,headers:{Accept:'application/vnd.github+json'}})}catch(e){throw new AppErr('net')}finally{clearTimeout(t)}
  const rem=r.headers.get('x-ratelimit-remaining');if(rem!=null)$('#rl').textContent='API requests left: '+rem+' (60 per hour)';
  if(r.status==404)throw new AppErr('notfound');
  if((r.status==403||r.status==429)&&rem==='0')throw new AppErr('limit',+r.headers.get('x-ratelimit-reset')*1000);
  if(!r.ok)throw new AppErr('http',r.status);return r.json();
}

/* ---- cache (10 minutes, last 5 users) so repeat searches cost 0 requests ---- */
const readCache=k=>{try{const c=JSON.parse(localStorage.getItem('gh85')||'{}')[k];return c&&Date.now()-c.at<TTL?c:null}catch(e){return null}};
function writeCache(k,v){try{const all=JSON.parse(localStorage.getItem('gh85')||'{}');all[k]=v;Object.keys(all).sort((a,b)=>all[b].at-all[a].at).slice(5).forEach(x=>delete all[x]);localStorage.setItem('gh85',JSON.stringify(all))}catch(e){}}

async function loadUser(name){
  const key=name.toLowerCase(),c=readCache(key);if(c)return c;
  const p=await gh('/users/'+encodeURIComponent(name));let repos=[];
  for(let pg=1;pg<=3;pg++){const part=await gh('/users/'+encodeURIComponent(p.login)+'/repos?per_page=100&sort=pushed&page='+pg);repos=repos.concat(part);if(part.length<100)break}
  const d={at:Date.now(),partial:p.public_repos>repos.length,
    p:{login:p.login,name:p.name,avatar:p.avatar_url,bio:p.bio,location:p.location,company:p.company,blog:p.blog,created:p.created_at,followers:p.followers,following:p.following,repos:p.public_repos,gists:p.public_gists,url:p.html_url},
    repos:repos.map(r=>({name:r.name,desc:r.description,lang:r.language,stars:r.stargazers_count,forks:r.forks_count,fork:r.fork,created:r.created_at,pushed:r.pushed_at,url:r.html_url}))};
  writeCache(key,d);return d;
}

/* ---- numbers we show ---- */
function stats(d){
  const own=d.repos.filter(r=>!r.fork),langs={},years={};          // forks are other people's code, so they are left out
  own.forEach(r=>{if(r.lang)langs[r.lang]=(langs[r.lang]||0)+1;const y=r.created.slice(0,4);years[y]=(years[y]||0)+1});
  return {own,years,top:Object.entries(langs).sort((a,b)=>b[1]-a[1]),stars:own.reduce((s,r)=>s+r.stars,0),forks:own.reduce((s,r)=>s+r.forks,0),age:(Date.now()-new Date(d.p.created))/3.15576e10};
}

/* ---- UI helpers ---- */
function msg(kind,text){const m=$('#msg');m.hidden=!kind;m.className=kind=='err'?'err':'';m.innerHTML='';if(kind=='load'){m.append(h('div','spin'),h('div','','Loading from GitHub…'))}else if(kind)m.textContent=text}
function errText(e,name){
  if(e.type=='notfound')return 'User “'+name+'” was not found. Check the spelling.';
  if(e.type=='limit')return 'GitHub rate limit reached (60 requests per hour without logging in). Try again after '+new Date(e.extra).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'. Users you already viewed still work from the saved cache.';
  if(e.type=='net')return 'Could not reach GitHub. Check your internet connection.';return 'GitHub returned an error ('+e.extra+'). Please try again.'}
function clean(v){v=(v||'').trim().replace(/^@/,'').replace(/^https?:\/\/(www\.)?github\.com\//i,'').split(/[/?#]/)[0];return v}
function safeUrl(u){if(!u)return null;try{const x=new URL(/^https?:\/\//i.test(u)?u:'https://'+u);return /^https?:$/.test(x.protocol)?x.href:null}catch(e){return null}}
function fit(c){const r=devicePixelRatio||1,w=c.clientWidth,hh=c.clientHeight;c.width=w*r;c.height=hh*r;const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,hh);return [x,w,hh]}
const draw=[];   /* chart redraw functions, run again on resize */

function profile(d,small){
  const p=d.p,c=h('div','card prof'),t=h('div','t');if(/^https:\/\//.test(p.avatar||'')){const i=h('img');i.src=p.avatar;i.alt='';c.append(i)}
  const a=h('a','',p.name||p.login);a.href=p.url;a.target='_blank';a.rel='noopener';const hh=h('h3');hh.append(a);t.append(hh,h('div','mu','@'+p.login));
  if(p.bio&&!small)t.append(h('p','',p.bio));
  const m=h('div','meta');[p.location&&'📍 '+p.location,p.company&&'🏢 '+p.company,'📅 Joined '+new Date(p.created).toLocaleDateString(undefined,{month:'short',year:'numeric'})].filter(Boolean).forEach(x=>m.append(h('span','',x)));
  const bl=safeUrl(p.blog);if(bl&&!small){const l=h('a','','🔗 '+bl.replace(/^https?:\/\//,'').slice(0,40));l.href=bl;l.target='_blank';l.rel='noopener';m.append(l)}
  t.append(m);c.append(t);return c}

/* ---- Analyze view ---- */
function renderOne(d){
  const s=stats(d),o=$('#out');o.innerHTML='';o.append(profile(d));
  if(d.partial)o.append(h('p','note','This user has '+d.p.repos+' public repositories. Only the 300 most recently pushed are analysed.'));
  const T=[[fmt(d.p.followers),'Followers'],[fmt(d.p.repos),'Public repos'],[fmt(s.stars),'Total stars'],[fmt(s.forks),'Total forks'],[s.top[0]?s.top[0][0]:'–','Top language'],[s.age.toFixed(1)+' yrs','Account age']];
  const tg=h('div','tiles');T.forEach(([v,k])=>{const t=h('div','tile');t.append(h('b','',v),h('small','',k));tg.append(t)});o.append(tg);
  const two=h('div','two'),c1=h('div','card'),c2=h('div','card'),dn=h('canvas'),br=h('canvas'),lg=h('ul','lg');
  c1.append(h('h2','','Languages (by repo count)'),dn,lg);c2.append(h('h2','','Repos created per year'),br);two.append(c1,c2);o.append(two);
  const langs=s.top.slice(0,6),other=s.top.slice(6).reduce((a,l)=>a+l[1],0);if(other)langs.push(['Other',other]);
  const tot=langs.reduce((a,l)=>a+l[1],0);langs.forEach(([l,n])=>{const li=h('li'),i=h('i');i.style.background=l=='Other'?'#64748b':lcol(l);li.append(i,h('em','',l),h('span','',Math.round(n/tot*100)+'%'));lg.append(li)});
  draw.length=0;draw.push(()=>doughnut(dn,langs,tot),()=>bars(br,s.years));draw.forEach(f=>f());
  const best=s.own.slice().sort((a,b)=>b.stars-a.stars).slice(0,6);
  if(best.length){const rc=h('div','card'),g=h('div','repos');rc.append(h('h2','','Top repositories'),g);
    best.forEach(r=>{const a=h('a','repo');a.href=r.url;a.target='_blank';a.rel='noopener';const st=h('div','s');
      if(r.lang){const l=h('span');const dot=h('i','dot');dot.style.background=lcol(r.lang);l.append(dot,' '+r.lang);st.append(l)}
      st.append(h('span','','⭐ '+fmt(r.stars)),h('span','','🍴 '+fmt(r.forks)),h('span','','Updated '+new Date(r.pushed).toLocaleDateString(undefined,{month:'short',year:'numeric'})));
      a.append(h('b','',r.name),h('p','',r.desc||'No description'),st);g.append(a)});o.append(rc)}
  const ins=h('ul','ins'),yr=Object.entries(s.years).sort((a,b)=>b[1]-a[1])[0],last=d.repos.reduce((m,r)=>r.pushed>m?r.pushed:m,'');
  if(best[0]&&best[0].stars)ins.append(h('li','','Most starred: '+best[0].name+' with '+fmt(best[0].stars)+' stars.'));
  if(yr)ins.append(h('li','','Busiest year: '+yr[0]+' ('+yr[1]+' new repos).'));
  if(last)ins.append(h('li','','Last code push: '+new Date(last).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})+'.'));
  if(d.repos.length)ins.append(h('li','',Math.round(s.own.length/d.repos.length*100)+'% of repositories are original work (the rest are forks).'));
  if(s.own.length)ins.append(h('li','','Average of '+(s.stars/s.own.length).toFixed(1)+' stars per original repository.'));
  if(ins.children.length){const ic=h('div','card');ic.append(h('h2','','Insights'),ins);o.append(ic)}
}

/* ---- Compare view ---- */
function renderTwo(A,B){
  const o=$('#out');o.innerHTML='';const g=h('div','cmp');g.append(profile(A,1),profile(B,1));o.append(g);
  const a=stats(A),b=stats(B),R=[['Followers',A.p.followers,B.p.followers,1],['Following',A.p.following,B.p.following],['Public repos',A.p.repos,B.p.repos,1],['Total stars',a.stars,b.stars,1],['Total forks',a.forks,b.forks,1],
    ['Original repos',a.own.length,b.own.length,1],['Account age (years)',+a.age.toFixed(1),+b.age.toFixed(1),1],['Top language',a.top[0]?a.top[0][0]:'–',b.top[0]?b.top[0][0]:'–']];
  const c=h('div','card'),t=h('table'),hd=h('tr');hd.append(h('th'),h('th','',A.p.login),h('th','',B.p.login));t.append(hd);
  R.forEach(([k,x,y,win])=>{const tr=h('tr');tr.append(h('td','',k));const tx=h('td','',typeof x=='number'?fmt(x):x),ty=h('td','',typeof y=='number'?fmt(y):y);
    if(win&&x!=y)(x>y?tx:ty).classList.add('w');tr.append(tx,ty);t.append(tr)});
  c.append(h('h2','','Head to head (green = higher)'),t);o.append(c);draw.length=0;
}

/* ---- canvas charts ---- */
function doughnut(cv,langs,tot){
  const [x,w,hh]=fit(cv),cx=w/2,cy=hh/2,R=Math.min(w,hh)/2-6,r=R*.62;x.textAlign='center';
  if(!tot){x.fillStyle='#8b98b8';x.font='14px system-ui';x.fillText('No language data',cx,cy);return}
  let a=-Math.PI/2;langs.forEach(([l,n])=>{const s=n/tot*Math.PI*2;x.beginPath();x.arc(cx,cy,R,a,a+s);x.arc(cx,cy,r,a+s,a,true);x.closePath();x.fillStyle=l=='Other'?'#64748b':lcol(l);x.fill();x.strokeStyle='#0c1228';x.lineWidth=2;x.stroke();a+=s});
  x.fillStyle='#e8eeff';x.font='bold 22px system-ui';x.fillText(tot,cx,cy+4);x.fillStyle='#8b98b8';x.font='12px system-ui';x.fillText('repos',cx,cy+22);
}
function bars(cv,years){
  const [x,w,hh]=fit(cv),ys=Object.keys(years).sort();x.textAlign='center';
  if(!ys.length){x.fillStyle='#8b98b8';x.font='14px system-ui';x.fillText('No repositories',w/2,hh/2);return}
  const all=[];for(let y=+ys[0];y<=+ys[ys.length-1];y++)all.push(String(y));
  const max=Math.max(...Object.values(years)),bw=w/all.length,base=hh-22,step=Math.ceil(all.length/8);x.font='11px system-ui';
  all.forEach((y,i)=>{const v=years[y]||0,bh=v?Math.max(3,(base-20)*v/max):0,bx=i*bw+bw*.15,ww=bw*.7,by=base-bh,g=x.createLinearGradient(0,by,0,base);g.addColorStop(0,'#22d3ee');g.addColorStop(1,'#8b5cf6');
    x.fillStyle=g;x.beginPath();x.roundRect?x.roundRect(bx,by,ww,bh,4):x.rect(bx,by,ww,bh);x.fill();
    x.fillStyle='#8b98b8';if(i%step==0)x.fillText(y,bx+ww/2,hh-6);if(v&&bw>22)x.fillText(v,bx+ww/2,by-4)});
}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>draw.forEach(f=>f()),120)});

/* ---- run ---- */
let job=0;
async function analyze(raw){
  const name=clean(raw);if(!NAME.test(name)){msg('err','Enter a valid GitHub username (letters, numbers and single hyphens).');return}
  const id=++job;$('#out').innerHTML='';msg('load');
  try{const d=await loadUser(name);if(id!=job)return;msg();renderOne(d);$('#u1').value=d.p.login}
  catch(e){if(id==job)msg('err',errText(e,name))}
}
async function compare(r1,r2){
  const n1=clean(r1),n2=clean(r2);if(!NAME.test(n1)||!NAME.test(n2)){msg('err','Enter two valid GitHub usernames.');return}
  if(n1.toLowerCase()==n2.toLowerCase()){msg('err','Pick two different users to compare.');return}
  const id=++job;$('#out').innerHTML='';msg('load');
  const [x,y]=await Promise.allSettled([loadUser(n1),loadUser(n2)]);if(id!=job)return;
  if(x.status=='rejected')return msg('err',errText(x.reason,n1));if(y.status=='rejected')return msg('err',errText(y.reason,n2));
  msg();renderTwo(x.value,y.value);
}
$('#f1').onsubmit=e=>{e.preventDefault();analyze($('#u1').value)};
$('#f2').onsubmit=e=>{e.preventDefault();compare($('#a').value,$('#b').value)};
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{const two=b.dataset.t=='two';document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x==b));
  $('#f1').hidden=two;$('#f2').hidden=!two;job++;msg();$('#out').innerHTML='';draw.length=0;examples()});
function examples(){const e=$('#ex');e.innerHTML='';e.append(h('span','','Try:'));const two=!$('#f2').hidden;
  (two?[['torvalds','gaearon'],['octocat','sindresorhus']]:[['octocat'],['torvalds'],['gaearon'],['sindresorhus']]).forEach(p=>{const b=h('button','',p.join(' vs '));b.onclick=()=>{if(two){$('#a').value=p[0];$('#b').value=p[1];compare(p[0],p[1])}else{$('#u1').value=p[0];analyze(p[0])}};e.append(b)})}
examples();
