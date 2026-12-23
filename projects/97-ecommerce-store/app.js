const $=s=>document.querySelector(s);
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const money=n=>'₹'+n.toLocaleString('en-IN');
const find=id=>PRODUCTS.find(p=>p.id===id);
const KEY='store97';

// The cart is an object: { productId: quantity }
let cart={};
try{
  const saved=JSON.parse(localStorage.getItem(KEY))||{};
  for(const [id,q] of Object.entries(saved))if(find(+id)&&Number.isInteger(q)&&q>0)cart[id]=Math.min(q,10);
}catch{}

function drawProducts(){
  const q=$('#search').value.trim().toLowerCase(),category=$('#category').value,max=+$('#max').value,sort=$('#sort').value;
  const list=PRODUCTS.filter(p=>p.name.toLowerCase().includes(q)&&(!category||p.category===category)&&p.price<=max);
  if(sort)list.sort((a,b)=>sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:b.rating-a.rating);
  $('#maxText').textContent=money(max);
  $('#found').textContent=list.length?`${list.length} products`:'No products match. Try changing the filters.';
  const grid=$('#grid');grid.textContent='';
  for(const p of list){
    const card=h('article','card'),add=h('button','pri','Add to cart');
    add.setAttribute('aria-label',`Add ${p.name} to cart`);
    add.onclick=()=>change(p.id,1);
    card.append(h('div','icon',p.icon),h('h2','',p.name),h('p','mu',`${p.category} · ★ ${p.rating}`),h('p','',money(p.price)),add);
    grid.append(card);
  }
}
function change(id,by){
  const q=Math.min(10,(cart[id]||0)+by); // at most 10 of each
  if(q>0)cart[id]=q;else delete cart[id];
  $('#done').textContent='';
  update();
}
function update(){
  try{localStorage.setItem(KEY,JSON.stringify(cart))}catch{}
  const entries=Object.entries(cart).map(([id,q])=>[find(+id),q]);
  $('#count').textContent=entries.reduce((n,[,q])=>n+q,0);
  const items=$('#items');items.textContent='';
  for(const [p,q] of entries){
    const row=h('div','line'),controls=h('span');
    for(const [text,label,by] of [['−','Remove one',-1],['+','Add one',1],['🗑','Remove all',-q]]){
      const b=h('button','',text);b.setAttribute('aria-label',`${label}: ${p.name}`);
      b.onclick=()=>change(p.id,by);controls.append(b);
    }
    row.append(h('span','',`${p.icon} ${p.name} × ${q}`),controls);items.append(row);
  }
  if(!entries.length)items.append(h('p','mu','Your cart is empty.'));
  const subtotal=entries.reduce((n,[p,q])=>n+p.price*q,0);
  const delivery=subtotal&&subtotal<999?49:0; // free from ₹999
  $('#totals').textContent=entries.length?`Subtotal ${money(subtotal)} · Delivery ${delivery?money(delivery):'free'} · Total ${money(subtotal+delivery)}`:'';
  $('#checkout').hidden=!entries.length;
}

const rules={
  name:[v=>v.length>=2,'Enter your name.'],
  email:[v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),'Enter an email like name@example.com.'],
  address:[v=>v.length>=10,'Enter at least 10 characters.'],
  pin:[v=>/^[1-9]\d{5}$/.test(v),'Enter a 6-digit PIN code.']
};
const form=$('#checkout');
function check(name){
  const input=form.elements[name],[test,message]=rules[name],ok=test(input.value.trim());
  input.nextElementSibling.textContent=ok?'':message;
  input.setAttribute('aria-invalid',!ok);
  return ok;
}
form.oninput=e=>{if(e.target.getAttribute('aria-invalid')==='true')check(e.target.name)};
form.onsubmit=e=>{
  e.preventDefault();
  const bad=Object.keys(rules).filter(n=>!check(n));
  if(bad.length)return form.elements[bad[0]].focus();
  cart={};form.reset();update();
  $('#done').textContent='Demo order placed. No payment was taken.';
};

for(const name of ['',...new Set(PRODUCTS.map(p=>p.category))])$('#category').append(new Option(name||'All categories',name));
for(const id of ['search','category','sort','max'])$('#'+id).oninput=drawProducts;
$('#openCart').onclick=()=>$('#cart').showModal();
$('#close').onclick=()=>$('#cart').close();
drawProducts();update();
