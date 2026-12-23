const $=s=>document.querySelector(s);
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const KEY='resume96';

// The form is generated from this description
const BASICS={name:'Full name',title:'Headline',email:'Email',phone:'Phone',link:'Website or GitHub',summary:'Summary',skills:'Skills (comma separated)'};
const SECTIONS={experience:['Experience','Role','Company'],education:['Education','Degree','College'],projects:['Projects','Project name','Tools used']};
const SAMPLE={template:'classic',name:'Asha Verma',title:'Front-end Developer',email:'asha@example.com',phone:'',link:'github.com/example',
  summary:'Computer science student who builds clear, accessible web apps.',skills:'HTML, CSS, JavaScript, Git',
  experience:[{a:'Web Intern',b:'Sample Studio',when:'2026',details:'Built responsive pages.\nFixed accessibility issues.'}],
  education:[{a:'B.Tech in CSE',b:'Sample College',when:'2022 – 2026',details:''}],
  projects:[{a:'Task Board',b:'JavaScript',when:'',details:'Drag-and-drop planner saved in the browser.'}]};
const empty=()=>({template:data.template,...Object.fromEntries(Object.keys(BASICS).map(k=>[k,''])),experience:[],education:[],projects:[]});

let data=structuredClone(SAMPLE);
try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved)data={...data,...saved}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}};

function field(parent,label,object,key,long){
  const wrap=h('label','',label),input=h(long?'textarea':'input');
  if(long)input.rows=3;
  input.value=object[key]||'';
  input.oninput=()=>{object[key]=input.value;save();preview()};
  wrap.append(input);parent.append(wrap);
}
function buildForm(){
  const form=$('form');form.textContent='';
  for(const [key,label] of Object.entries(BASICS))field(form,label,data,key,key==='summary');
  for(const [key,[title,first,second]] of Object.entries(SECTIONS)){
    const set=h('fieldset');set.append(h('legend','',title));
    data[key].forEach((item,i)=>{
      const box=h('div','item');
      field(box,first,item,'a');field(box,second,item,'b');field(box,'Dates',item,'when');field(box,'Details',item,'details',true);
      const remove=h('button','',`Remove ${title.toLowerCase().replace(/s$/,"")} ${i+1}`);remove.type='button';
      remove.onclick=()=>{data[key].splice(i,1);update()};
      box.append(remove);set.append(box);
    });
    const add=h('button','',`+ Add ${title.toLowerCase().replace(/s$/,"")}`);add.type='button';
    add.onclick=()=>{data[key].push({a:'',b:'',when:'',details:''});update()};
    set.append(add);form.append(set);
  }
}
// textContent keeps whatever is typed as plain text
function preview(){
  const paper=$('#paper');paper.textContent='';paper.className=data.template;
  const put=(tag,text,parent=paper)=>{if(text)parent.append(h(tag,'',text))};
  put('h2',data.name||'Your name');
  put('p',data.title);
  put('p',[data.email,data.phone,data.link].filter(Boolean).join('  •  '));
  if(data.summary){put('h3','Summary');put('p',data.summary)}
  const skills=data.skills.split(',').map(s=>s.trim()).filter(Boolean);
  if(skills.length){put('h3','Skills');put('p',skills.join(' · '))}
  for(const [key,[title]] of Object.entries(SECTIONS)){
    const items=data[key].filter(x=>x.a||x.b||x.details);
    if(!items.length)continue;
    put('h3',title);
    for(const x of items){
      const entry=h('div','entry'),top=h('div','top');
      put('strong',[x.a,x.b].filter(Boolean).join(', '),top);put('span',x.when,top);
      entry.append(top);put('p',x.details,entry);paper.append(entry);
    }
  }
}
function update(){save();buildForm();preview()}
$('form').onsubmit=e=>e.preventDefault();
$('#template').value=data.template;
$('#template').onchange=e=>{data.template=e.target.value;save();preview()};
$('#print').onclick=()=>window.print();
let armed;
$('#clear').onclick=e=>{ // click twice to confirm
  const b=e.currentTarget;
  if(!armed){b.textContent='Sure? Click again';armed=setTimeout(()=>{armed=0;b.textContent='Clear all'},3000);return}
  clearTimeout(armed);armed=0;b.textContent='Clear all';data=empty();update();
};
buildForm();preview();
