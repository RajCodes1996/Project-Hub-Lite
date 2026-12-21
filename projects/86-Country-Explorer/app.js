/* ===== Country Explorer · Project 86 =====
   Data comes from data.js (a bundled list of 250 countries), so the app works offline and never breaks when a web API changes.
   Only the flag pictures are loaded from the internet (flagcdn.com). */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const PAGE=24,MAX_CMP=3;
const POP=[['Any population',0,Infinity],['Under 1 million',0,1e6],['1 – 10 million',1e6,1e7],['10 – 100 million',1e7,1e8],['Over 100 million',1e8,Infinity]];
const n0=n=>new Intl.NumberFormat('en').format(Math.round(n)),cp=n=>new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n);
const dens=c=>c.area?c.pop/c.area:0;
const all=typeof COUNTRIES!='undefined'?COUNTRIES:[],by={};all.forEach(c=>by[c.code]=c);
let region='',shown=PAGE,sel=[],scrollY0=0;

/* ---- flags: image from flagcdn.com, with a text fallback if it cannot load ---- */
function flag(c,cls){
  const i=h('img',cls);i.src='https://flagcdn.com/w320/'+c.cc.toLowerCase()+'.png';i.alt='Flag of '+c.name;i.loading='lazy';
  i.onerror=()=>{const p=h('div','ph '+cls,c.cc);i.replaceWith(p)};return i;
}
const popText=c=>(c.est?'≈ ':'')+n0(c.pop);

/* ---- list view: filters + sort ---- */
function setup(){
  POP.forEach((p,i)=>$('#pp').append(new Option(p[0],i)));
  const rg=$('#rg');rg.innerHTML='';['All',...[...new Set(all.map(c=>c.region))].sort()].forEach(r=>{const b=h('button',r=='All'?'on':'',r);b.onclick=()=>{region=r=='All'?'':r;[...rg.children].forEach(x=>x.classList.toggle('on',x==b));shown=PAGE;draw()};rg.append(b)});
}
function filtered(){
  const q=$('#q').value.trim().toLowerCase(),[,lo,hi]=POP[$('#pp').value||0],k=$('#so').value;
  const f={name:(a,b)=>a.name.localeCompare(b.name),pop:(a,b)=>b.pop-a.pop,area:(a,b)=>b.area-a.area,den:(a,b)=>dens(b)-dens(a)}[k];
  return all.filter(c=>(!region||c.region==region)&&c.pop>=lo&&c.pop<hi&&(c.name+' '+c.cap).toLowerCase().includes(q)).sort(f);
}
function draw(){
  const list=filtered(),g=$('#grid');g.innerHTML='';$('#info').textContent=list.length+' of '+all.length+' countries';
  if(!list.length)g.append(h('div','empty','No countries match these filters.'));
  list.slice(0,shown).forEach(c=>g.append(card(c)));$('#mr').hidden=list.length<=shown;$('#mr').textContent='Show more ('+(list.length-shown)+' left)';
}
function card(c){
  const a=h('article','card');a.tabIndex=0;a.setAttribute('role','link');a.setAttribute('aria-label',c.name);
  const i=h('div','ci');i.append(h('b','',c.name),h('small','','🏛 '+(c.cap||'—')),h('small','',c.region+' · 👥 '+(c.pop?(c.est?'≈ ':'')+cp(c.pop):'—')));
  const s=h('button','sel'+(sel.includes(c.code)?' on':''),sel.includes(c.code)?'✓':'+');s.title='Add to compare';s.setAttribute('aria-label','Add '+c.name+' to compare');
  s.onclick=e=>{e.stopPropagation();toggleSel(c.code);s.className='sel'+(sel.includes(c.code)?' on':'');s.textContent=sel.includes(c.code)?'✓':'+'};
  a.append(flag(c,'fl'),i,s);a.onclick=()=>go('c-'+c.code);a.onkeydown=e=>{if(e.key=='Enter')go('c-'+c.code)};return a;
}
['q','pp','so'].forEach(id=>$('#'+id).oninput=()=>{shown=PAGE;draw()});$('#mr').onclick=()=>{shown+=PAGE;draw()};

/* ---- compare selection bar ---- */
function toggleSel(code){const i=sel.indexOf(code);if(i>=0)sel.splice(i,1);else if(sel.length<MAX_CMP)sel.push(code);else{sel.shift();sel.push(code);if(!$('#vl').hidden)draw()}bar()}
function bar(){$('#cb').hidden=!sel.length;$('#ct').textContent=sel.length+' selected (max '+MAX_CMP+')';$('#cg').disabled=sel.length<2;$('#cg').style.opacity=sel.length<2?.5:1}
$('#cg').onclick=()=>go('compare');$('#cx').onclick=()=>{sel=[];bar();if(!$('#vl').hidden)draw();else route()};

/* ---- tiny router: the URL hash decides which "page" is visible ---- */
const go=p=>{location.hash='#'+p};
function view(v){['vl','vd','vc'].forEach(x=>$('#'+x).hidden=x!=v)}
function route(){
  if(!all.length)return;const hs=location.hash,m=hs.match(/^#c-([A-Z]{3})$/);
  if(m&&by[m[1]]){if(!$('#vl').hidden)scrollY0=scrollY;view('vd');detail(by[m[1]]);scrollTo(0,0)}
  else if(hs=='#compare'&&sel.length>=2){view('vc');compare();scrollTo(0,0)}
  else{view('vl');document.title='Country Explorer · Project 86';draw();bar();scrollTo(0,scrollY0)}
}
addEventListener('hashchange',route);$('#home').onclick=e=>{e.preventDefault();go('')};
$('#rnd').onclick=()=>{if(all.length)go('c-'+all[Math.floor(Math.random()*all.length)].code)};

/* ---- detail page ---- */
function fact(k,v){const f=h('div','fact');f.append(h('small','',k));if(v instanceof Node)f.append(v);else f.append(h('b','',v));return f}
function detail(c){
  const v=$('#vd');v.innerHTML='';const back=h('button','back','← All countries');back.onclick=()=>go('');v.append(back);document.title=c.name+' · Country Explorer';
  const p=h('div','panel'),dh=h('div','dh'),t=h('div');t.append(h('h2','',c.name),h('p','mu',c.off+' · '+c.region+(c.sub?' · '+c.sub:'')));
  const act=h('div','act'),sb=h('button','','');const sync=()=>sb.textContent=sel.includes(c.code)?'✓ In compare list':'+ Add to compare';sync();sb.onclick=()=>{toggleSel(c.code);sync()};act.append(sb);
  if(c.ll.length==2){const a=h('a','btnlink','View on map ↗');a.href='https://www.openstreetmap.org/?mlat='+c.ll[0]+'&mlon='+c.ll[1]+'#map=5/'+c.ll[0]+'/'+c.ll[1];a.target='_blank';a.rel='noopener';act.append(a)}
  t.append(act);dh.append(flag(c,''),t);p.append(dh);
  const f=h('div','facts'),B=h('div','bd');c.borders.forEach(b=>{if(by[b]){const x=h('button','',by[b].name);x.onclick=()=>go('c-'+b);B.append(x)}});
  [['Capital',c.cap||'—'],['Population',c.pop?popText(c)+(c.est?' (estimate)':''):'No permanent population'],['Area',n0(c.area)+' km²'],['Density',c.area&&c.pop?n0(dens(c))+' people / km²':'—'],
   ['Languages',c.langs.join(', ')||'—'],['Currencies',c.cur.join(', ')||'—'],['Calling code',c.call||'—'],['Internet domain',c.tld.join(', ')||'—'],['UN member',c.un?'Yes':'No'],['Landlocked',c.land?'Yes':'No']].forEach(([k,x])=>f.append(fact(k,x)));
  f.append(fact('Neighbours',B.children.length?B:'None (island or no land borders)'));p.append(f);v.append(p);
}

/* ---- compare page ---- */
function compare(){
  const v=$('#vc'),cs=sel.map(c=>by[c]);v.innerHTML='';const back=h('button','back','← All countries');back.onclick=()=>go('');v.append(back);document.title='Compare · Country Explorer';
  const p=h('div','panel tw'),t=h('table'),hd=h('tr');hd.append(h('th'));
  cs.forEach(c=>{const th=h('th'),a=h('a','',c.name);a.href='#c-'+c.code;const x=h('button','','✕');x.title='Remove';x.style.cssText='display:block;margin:6px auto 0;padding:0 8px';x.onclick=()=>{toggleSel(c.code);sel.length>=2?compare():go('')};th.append(flag(c,''),a,x);hd.append(th)});t.append(hd);
  const R=[['Population',c=>c.pop,c=>c.pop?popText(c):'—',1],['Area (km²)',c=>c.area,c=>n0(c.area),1],['Density (per km²)',dens,c=>n0(dens(c)),1],['Land neighbours',c=>c.borders.length,c=>c.borders.length,1],['Languages',c=>c.langs.length,c=>c.langs.join(', ')||'—',1],
    ['Capital',null,c=>c.cap||'—'],['Region',null,c=>c.region],['Currencies',null,c=>c.cur.join(', ')||'—']];
  R.forEach(([k,num,txt,win])=>{const tr=h('tr');tr.append(h('td','',k));const vals=num?cs.map(num):[],max=num?Math.max(...vals):0;
    cs.forEach((c,i)=>{const td=h('td',win&&num&&vals[i]==max&&vals.filter(x=>x==max).length==1?'w':''),s=h('div','',txt(c));td.append(s);
      if(win&&num&&max>0){const b=h('div','bar2');b.style.width=Math.max(3,vals[i]/max*100)+'%';td.append(b)}tr.append(td)});t.append(tr)});
  p.append(h('h2','','Head to head (green = highest)'),t);v.append(p);
}

/* ---- start ---- */
if(!all.length){$('#grid').append(h('div','empty','Data file data.js was not found. Keep it in the same folder as index.html.'))}
else{setup();route()}
