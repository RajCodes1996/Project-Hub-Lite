const $=s=>document.querySelector(s);
const root=document.documentElement,KEY='portfolio92';

// 1. Theme: use the saved choice, else dark
function setTheme(t){
  root.dataset.theme=t;
  $('#theme').textContent=t==='dark'?'☀️':'🌙';
}
let saved;try{saved=localStorage.getItem(KEY)}catch{}
setTheme(saved||'dark'); // dark by default
$('#theme').onclick=()=>{
  const t=root.dataset.theme==='dark'?'light':'dark';
  setTheme(t);try{localStorage.setItem(KEY,t)}catch{}
};

// 2. Mobile menu
function menu(open){
  $('#nav').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
$('#nav').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

// 3. Scroll reveal and active link
if('IntersectionObserver' in window){
  root.classList.add('js');
  const reveal=new IntersectionObserver(list=>list.forEach(x=>{
    if(x.isIntersecting){x.target.classList.add('show');reveal.unobserve(x.target)}
  }),{threshold:.1});
  document.querySelectorAll('.reveal').forEach(s=>reveal.observe(s));

  const active=new IntersectionObserver(list=>list.forEach(x=>{
    if(x.isIntersecting)document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+x.target.id));
  }),{rootMargin:'-45% 0px -45% 0px'});
  document.querySelectorAll('section').forEach(s=>active.observe(s));
}

// 4. Form validation (nothing is sent)
const form=$('form');
const rules={
  name:v=>v.length<2?'Enter at least 2 characters.':'',
  email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'':'Enter an email like name@example.com.',
  message:v=>v.length<10?'Write at least 10 characters.':''
};
function check(name){
  const field=form.elements[name],error=rules[name](field.value.trim());
  $('#e-'+name).textContent=error;
  field.setAttribute('aria-invalid',!!error);
  return !error;
}
form.addEventListener('input',e=>{
  $('#ok').textContent='';
  $('#count').textContent=form.elements.message.value.length+'/500';
  if(e.target.getAttribute('aria-invalid')==='true')check(e.target.name);
});
form.onsubmit=e=>{
  e.preventDefault();
  const bad=Object.keys(rules).filter(n=>!check(n));
  if(bad.length)return form.elements[bad[0]].focus();
  form.reset();$('#count').textContent='0/500';
  $('#ok').textContent='Your message passed every check. This demo does not send it.';
};
$('#year').textContent=new Date().getFullYear();
