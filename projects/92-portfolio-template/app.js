/* ===== Portfolio Template · Project 92 (content comes from config.js) ===== */
const $=s=>document.querySelector(s);
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const safeUrl=u=>{try{const x=new URL(u,location.href);return /^(https?:|mailto:)$/.test(x.protocol)?u:'#'}catch(e){return '#'}};   // only allow http, https and mailto links
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SECTIONS=[['home','Home'],['about','About'],['skills','Skills'],['projects','Projects'],['experience','Journey'],['contact','Contact']];

/* ---- 1. build the page from SITE (config.js) ---- */
function build(){
  document.title=SITE.name+' · Portfolio';
  const first=SITE.name.split(' ')[0],brand=$('#brand');brand.append(first,h('b','','.'));
  SECTIONS.forEach(([id,l])=>{const li=h('li'),a=h('a','',l);a.href='#'+id;a.dataset.s=id;li.append(a);$('#menu').append(li)});
  $('#hn').textContent=SITE.name;$('#hb').textContent=SITE.tagline;
  const av=$('#av');if(/^https:\/\//.test(SITE.photo||'')){const i=h('img');i.src=SITE.photo;i.alt='';av.append(i)}else av.textContent=SITE.name.split(' ').map(w=>w[0]).slice(0,2).join('');
  SITE.about.forEach(p=>$('#ab').append(h('p','',p)));
  SITE.stats.forEach(s=>{const d=h('div','stat'),b=h('b','','0');b.dataset.n=s.n;d.append(b,h('span','',s.s));$('#sg').append(d)});
  SITE.skills.forEach((g,k)=>{const c=h('div','card kc rv');c.style.transitionDelay=k*.12+'s';c.append(h('h3','',g.title));
    g.items.forEach(([n,v])=>{const s=h('div','sk'),top=h('div');top.append(h('span','',n),h('span','',v+'%'));const tr=h('div','tr'),i=h('i');i.style.setProperty('--w',v+'%');tr.append(i);s.append(top,tr);c.append(s)});$('#kg').append(c)});
  const cats=['All',...new Set(SITE.projects.map(p=>p.cat))],fl=$('#fl');
  cats.forEach(c=>{const b=h('button',c=='All'?'on':'',c);b.onclick=()=>{[...fl.children].forEach(x=>x.classList.toggle('on',x==b));[...$('#pg').children].forEach(card=>card.hidden=c!='All'&&card.dataset.cat!=c)};fl.append(b)});
  SITE.projects.forEach(p=>{const c=h('article','pc'),t=h('div','th',p.icon),b=h('div','pb'),tg=h('div','tg'),l=h('div','pl');c.dataset.cat=p.cat;t.style.background='linear-gradient(135deg,hsl('+p.c[0]+' 70% 45%),hsl('+p.c[1]+' 70% 35%))';
    p.tech.forEach(x=>tg.append(h('span','',x)));[['Live demo ↗',p.live],['Code ↗',p.code]].forEach(([n,u])=>{const a=h('a','',n);a.href=safeUrl(u);if(a.href.startsWith('http'))a.target='_blank',a.rel='noopener';l.append(a)});
    b.append(h('h3','',p.t),h('p','',p.d),tg,l);c.append(t,b);$('#pg').append(c)});
  SITE.timeline.forEach(x=>{const li=h('li','rv'),t=h('time','',x.t);li.append(t,h('h3','',x.h),h('p','',x.d));$('#tl').append(li)});
  const em=$('#em');em.textContent=SITE.email;em.href='mailto:'+SITE.email;
  SITE.social.forEach(([n,u])=>{const a=h('a','',n);a.href=safeUrl(u);a.target='_blank';a.rel='noopener';$('#so').append(a)});
  $('#ft').textContent='© '+new Date().getFullYear()+' '+SITE.name+'. Built with HTML, CSS and JavaScript.';
}

/* ---- 2. typing effect in the hero ---- */
function typer(el,words){
  if(reduce){el.textContent=words[0];return}
  let w=0,c=0,del=false;
  (function loop(){const word=words[w];c+=del?-1:1;el.textContent=word.slice(0,c);let d=del?40:85;
    if(!del&&c==word.length){d=1500;del=true}else if(del&&c==0){del=false;w=(w+1)%words.length;d=350}setTimeout(loop,d)})();
}

/* ---- 3. dark / light theme (remembered) ---- */
const root=document.documentElement;
function theme(t){root.dataset.theme=t;$('#th').textContent=t=='dark'?'🌙':'☀️';try{localStorage.setItem('theme92',t)}catch(e){}}
$('#th').onclick=()=>theme(root.dataset.theme=='dark'?'light':'dark');

/* ---- 4. mobile menu ---- */
const menu=$('#menu'),mb=$('#mb');
function toggleMenu(open){menu.classList.toggle('open',open);mb.setAttribute('aria-expanded',open);mb.textContent=open?'✕':'☰'}
mb.onclick=()=>toggleMenu(!menu.classList.contains('open'));
menu.addEventListener('click',e=>{if(e.target.tagName=='A')toggleMenu(false)});
addEventListener('keydown',e=>{if(e.key=='Escape')toggleMenu(false)});

/* ---- 5. scroll effects: reveal, count-up numbers and the active menu link ---- */
function countUp(el){
  const n=+el.dataset.n;if(reduce){el.textContent=n;return}let t0=null;
  const f=t=>{t0=t0||t;const k=Math.min(1,(t-t0)/1200);el.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);
}
function observers(){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');e.target.querySelectorAll('[data-n]').forEach(countUp);io.unobserve(e.target)}),{threshold:.15});
  document.querySelectorAll('.rv').forEach(el=>io.observe(el));
  const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)document.querySelectorAll('#menu a').forEach(a=>a.classList.toggle('on',a.dataset.s==e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
  SECTIONS.forEach(([id])=>spy.observe($('#'+id)));
}
let ticking=false;
function onScroll(){ticking=false;const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;$('#prog').style.width=(max>0?y/max*100:0)+'%';$('#up').hidden=y<600}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
$('#up').onclick=()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'});

/* ---- 6. contact form validation ---- */
const RULES={
  n:v=>v.trim().length<2?'Please enter your name (at least 2 letters).':'',
  e:v=>!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())?'Enter a valid email, like name@example.com.':'',
  m:v=>v.trim().length<20?'Please write at least 20 characters ('+v.trim().length+'/20).':v.length>500?'Please keep it under 500 characters.':''
};
function check(id){const el=$('#'+id),msg=RULES[id](el.value);$('#'+id+'-e').textContent=msg;el.setAttribute('aria-invalid',!!msg);return !msg}
['n','e','m'].forEach(id=>{$('#'+id).addEventListener('blur',()=>check(id));$('#'+id).addEventListener('input',()=>{if($('#'+id).getAttribute('aria-invalid')=='true')check(id)})});
$('#m').addEventListener('input',()=>{const l=$('#m').value.length,c=$('#mc');c.textContent=l+' / 500';c.style.color=l>500?'var(--bad)':''});
$('#f').addEventListener('submit',e=>{
  e.preventDefault();const bad=['n','e','m'].filter(id=>!check(id));
  if(bad.length){$('#'+bad[0]).focus();return}
  const body='Hi '+SITE.name.split(' ')[0]+',\n\n'+$('#m').value.trim()+'\n\n'+$('#n').value.trim()+'\n'+$('#e').value.trim();
  $('#ml').href='mailto:'+SITE.email+'?subject='+encodeURIComponent($('#s').value+' from '+$('#n').value.trim())+'&body='+encodeURIComponent(body);
  $('#f').hidden=true;$('#ok').hidden=false;
});
$('#again').onclick=()=>{$('#f').reset();$('#mc').textContent='0 / 500';['n','e','m'].forEach(id=>{$('#'+id).removeAttribute('aria-invalid');$('#'+id+'-e').textContent=''});$('#ok').hidden=true;$('#f').hidden=false;$('#n').focus()};

/* ---- start ---- */
build();theme(root.dataset.theme||'dark');typer($('#ty'),SITE.roles);observers();onScroll();
