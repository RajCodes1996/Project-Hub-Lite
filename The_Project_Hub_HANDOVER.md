# HANDOVER · "The Project Hub Lite" (Course 05) · continue from **start 89**

> Paste this whole file into the new chat, then send: **start 89**

## 1. Who / what
- Owner: Rajarshi (AI/ML + web dev). Site: *Rajarshi's AI Academy* (Vercel + local Live Server `127.0.0.1:5500`).
- The academy has 76 older projects. This course adds **25 beginner-level projects (#77–#101)** in **pure HTML + CSS + JS (no libraries, no build step)**, total **101**.
- A hub page `project_hub.html` (+ `hub.css`, `hub.js`) lists them. Each live project opens in an iframe modal (Live / Source / mobile view / fullscreen / prev-next, deep link `#p89`).
- **User-owned files, never regenerate:** `project_hub.html`, `hub.css` (user customised the colours). Only `hub.js` is updated by you.

## 2. User preferences (follow strictly)
1. **Short, token-efficient replies.** After the task: only the important output. No long preambles.
2. Trigger phrase: **"start NN"** → build project NN fully.
3. **Deliver only:** the 4 project files (`index.html`, `style.css`, `app.js`, `README.md`, plus `data.js` if used) **+ updated `hub.js`**. No zip, no extra files.
4. Every README must contain: *What is it?* · *How it is helpful* · *How it works* · *Build it in 5 steps* · *Challenges* (header line: Skills / Level / Files).
5. Professional-quality UI, real step-by-step teaching value, student (beginner) friendly code with short comments.
6. When the user sends a screenshot, it is a bug report. Find the root cause, fix, and say what was wrong in 1–3 lines.

## 3. Delivery workflow (do this for every project)
1. `mkdir -p /mnt/user-data/outputs/projects/NN-name/` and write the 4 files.
2. `node --check app.js` (and `data.js`).
3. Flip the hub flag: `sed -i "s/\(\[NN,'ICON'.*\],\)false,/\1true,/" /mnt/user-data/outputs/hub/hub.js` (see section 6: recreate `hub/hub.js` first in a new account).
4. **Test in headless Chromium** (python playwright, `file://` URL): load page, exercise main flows, check `pageerror` list is empty. Mock any API with `page.route('**/host/**', ...)`. Never use a catch-all `'**/*'` route (it breaks `file://` navigation).
5. Take a screenshot and **look at it** (`view` tool) for layout bugs.
6. `present_files`: the project files + `hub.js`. Then reply in a few lines: what was built, what was tested, what could not be tested, `Say "start NN+1" for <next project>`.
7. Do not call `present_files` before testing is finished.

## 4. Code and design conventions
**Theme (dark, same in every project):**
```css
:root{--bg:#070b18;--tx:#e8eeff;--mu:#8b98b8;--bd:rgba(148,163,255,.16);--ac:#8b5cf6;--ac2:#22d3ee;color-scheme:dark;
 padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
body{background-color:var(--bg);background-image:radial-gradient(...),radial-gradient(...);background-repeat:no-repeat}
.card{background:linear-gradient(160deg,#141d3d,#0c1228);border:1px solid var(--bd);border-radius:16px}
button.pri{background:linear-gradient(135deg,#7c3aed,#06b6d4);border:0;color:#fff;font-weight:700}
input,select{background:#121a38;border:1px solid var(--bd);border-radius:10px} select option{background:#0e1530}
```
**JS patterns used everywhere**
- DOM helper: `const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};` Use **`textContent`, never `innerHTML` with data** (XSS-safe). Validate URLs (`https://` only).
- `const $=s=>document.querySelector(s);`
- `localStorage` always inside `try/catch`, one key per project (e.g. `'game2048'`).
- No `alert()` / `confirm()`. Use toast + **Undo** for deletes; two-step button ("Sure? click again") for destructive resets.
- Responsive (mobile first, `@media(max-width:..)`), `prefers-reduced-motion`, visible `:focus-visible`, aria-labels on icon buttons.
- Canvas: scale for `devicePixelRatio` (`ctx.setTransform(r,0,0,r,0,0)`), redraw on resize.
- Local dates (not UTC) for anything day-based.
- Debounce search (300–400 ms), abort old fetches with `AbortController`, show loading / error / empty states, cache API results.
- Games: `requestAnimationFrame` + time accumulator; pause on `visibilitychange`/`blur`; keyboard + swipe + on-screen buttons.

## 5. Lessons learned (avoid repeating)
1. **CSS bug:** `background:var(--bg) radial-gradient(...),radial-gradient(...) no-repeat` is INVALID (a colour cannot be in the first layer of a multi-layer shorthand) → page became transparent (white inside the hub iframe). Always use `background-color` + `background-image` + `background-repeat` separately. (Fixed in #80, #83.)
2. **Free APIs die.** REST Countries v3.1 was shut down (needs key now) → #86 was rebuilt with a bundled `data.js`. Prefer **bundled data / no-key stable sources**; tell the user which parts need internet. The sandbox has **no internet except npm / pypi / github**, so APIs can only be tested with mocks (say so in the reply). Working for the user: #83 CoinGecko (seen working). Not yet confirmed by the user: #82 Open-Meteo, #84 Open Library, #85 GitHub.
3. **Hub iframe sandbox** (in the user's `project_hub.html`): `sandbox="allow-scripts allow-same-origin allow-modals allow-forms allow-popups"`. **It lacks `allow-downloads`**, so Blob/`a.download` exports (CSV #79, .md #78, PNG #94/#95, #101) can be blocked inside the hub. It also needs `allow="clipboard-write"` for `navigator.clipboard`. **Tell the user once** to add both to the iframe tag (`allow-downloads` in sandbox, `allow="clipboard-write"`), or use "open in new tab ↗". #100 (PWA / service worker) should be opened in a new tab to install.
4. Keyboard games need focus inside the iframe: tell the user to click the board first (already noted for #87, #88).
5. Test mocks: remember `per_page=100` contains `page=1` (use regex `[?&]page=`); cached results make "error" tests pass wrongly, so use new queries.
6. HTML `<canvas>` charts: `ctx.roundRect` may not exist, so keep the `roundRect?..:rect` fallback.

## 6. Status
**Done (tested headless, files delivered):**
| # | Project | Notes |
|---|---|---|
| 77 | Kanban Board | drag & drop, localStorage, undo delete |
| 78 | Markdown Notes | custom MD parser (XSS-safe), tags, export .md |
| 79 | Expense Tracker | canvas doughnut + bars, budget, CSV (formula-safe) |
| 80 | Habit Tracker | streaks, heatmaps, local dates |
| 81 | Focus Suite | Pomodoro with timestamps, tasks, weekly chart |
| 82 | Weather Dashboard | Open-Meteo (live not verified) |
| 83 | Crypto Tracker | CoinGecko, sparklines, watchlist (works live) |
| 84 | Book Finder | Open Library (live not verified) |
| 85 | GitHub Analyzer | GitHub REST, rate-limit handling, compare (live not verified) |
| 86 | Country Explorer | **bundled `data.js`**, hash router, compare |
| 87 | Snake Pro | levels, obstacles, bonus, wrap mode, swipe |
| 88 | 2048 | CSS-transform animations, undo, sizes 3–6 |

**Remaining (build in order):** hub.js already has all rows; flag is `false` for 89–101.
| # | Project | Spec (from the approved roadmap) |
|---|---|---|
| **89** | **Minesweeper** | board gen (first click is always safe), **recursive/iterative flood-fill reveal**, flags (right-click + long-press + flag mode button), timer, mine counter, difficulty levels (Easy 9×9/10, Medium 16×16/40, Hard 30×16/99), best times per level, chord-click optional, win/lose reveal |
| 90 | Typing Master | text engine with per-character correct/incorrect, WPM + accuracy, result chart (canvas), history, difficulty / text sets (bundled), timer modes |
| 91 | Quiz Platform | bundled question bank (JSON in js), categories, timer per question, scoring + streak bonus, review answers, local leaderboard |
| 92 | Portfolio Template | responsive, scroll-reveal (IntersectionObserver), dark/light toggle, contact form validation (no send) |
| 93 | Admin Dashboard | sidebar layout, KPI cards, canvas charts, sortable + filterable + paginated table (bundled fake data), CSV export |
| 94 | Image Editor | upload to canvas (FileReader), filters (brightness/contrast/grayscale/blur/etc. via pixel ops or ctx.filter), crop, rotate, flip, download |
| 95 | Whiteboard | pointer events drawing, pen/eraser/shapes/colours/size, undo/redo, export PNG, touch support |
| 96 | Resume Builder | form sections (add/remove items), live preview, 2–3 templates, print to PDF (`@media print`) |
| 97 | E-commerce Storefront | bundled products, search/filter/sort, cart with persistence, quantity, coupon, checkout form validation, order summary |
| 98 | Music Player | no hosted audio: generate tracks with Web Audio **and** allow loading local files; playlist, progress, volume, shuffle/repeat, canvas visualizer (AnalyserNode) |
| 99 | Chat App UI | chat layout, message state, **BroadcastChannel multi-tab sync**, emoji picker, typing indicator, simple bot replies |
| 100 | Offline PWA Task Manager | tasks app + `manifest.webmanifest` + `sw.js` cache, installable, offline; note it must be opened in its own tab |
| 101 | Mini Code Playground | 3 editors (HTML/CSS/JS), live iframe (`srcdoc`, sandboxed), save/load, share (URL hash), export; finale of the course |

Levels in hub: 0 Productivity (77–81), 1 API & Data (82–86), 2 Games (87–91), 3 Advanced UI (92–96), 4 Capstones (97–101).

## 7. `hub.js` (recreate at `/mnt/user-data/outputs/hub/hub.js` if it does not exist, then flip flags with sed)
Row format: `[no, icon, title, description, level(0-4), tags, ready, folder]`. The viewer lists the files `index.html, style.css, app.js, README.md` for "Source".
```js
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
[87,'🐍','Snake Pro','Levels, speed, high score and touch controls.',2,['Canvas','Game loop','Touch'],true,'87-snake-pro'],
[88,'🔢','2048','Slide and merge tiles with animation and undo.',2,['Arrays','Animation','Undo'],true,'88-game-2048'],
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
addEventListener('hashchange',route);$('q').oninput=draw;chips();draw();route();```
*(In this snapshot rows 77–88 have `ready=true`. Check with `grep "^\[8" hub.js`.)*

## 8. Test skeleton (python playwright, works in the sandbox)
```python
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':520,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    # pg.route('**/api.example.com/**', lambda r: r.fulfill(json={...},headers={'access-control-allow-origin':'*'}))
    pg.goto('file:///mnt/user-data/outputs/projects/NN-name/index.html')
    # exercise the app; top-level `let` variables and functions are reachable via pg.evaluate("...")
    pg.screenshot(path='/tmp/s.png');print('errors',errs);b.close()
```
(For touch swipes: dispatch `new TouchEvent('touchstart'|'touchend', {touches, changedTouches})` using `new Touch({...})` in `pg.evaluate`.)

## 9. Final reply template
```
Project NN (Name) is built: index.html, style.css, app.js and README.md, plus hub.js with #NN set to live.
<tested how + result in one line> · <what could not be tested>
- feature bullets (4–6 short)
Say "start NN+1" for <next project>.
```
