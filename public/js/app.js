const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const MO='জানুয়ারি ফেব্রুয়ারি মার্চ এপ্রিল মে জুন জুলাই আগস্ট সেপ্টেম্বর অক্টোবর নভেম্বর ডিসেম্বর'.split(' ');
const dateStr=(d=new Date())=>bn(d.getDate())+' '+MO[d.getMonth()]+', '+bn(d.getFullYear());
const timeStr=(d=new Date())=>{const h=d.getHours();return (h<4?'রাত':h<6?'ভোর':h<12?'সকাল':h<15?'দুপুর':h<17?'বিকেল':h<19?'সন্ধ্যা':'রাত')+' '+bn(h%12||12)+':'+bn(String(d.getMinutes()).padStart(2,'0'))};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)};
async function api(p,o={}){const r=await fetch('/api/'+p,{credentials:'same-origin',headers:{'Content-Type':'application/json'},...o});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(j.error||r.status),{status:r.status});return j}
const ed=$('#editor'),paper=$('#paper');
let authed=false,cur=null,timer=0,ver=0,saved=null;

/* ---------- icons ---------- */
const SV={heart:'<path d="M32 56C8 38 4 24 4 18 4 11 9 6 16 6c7 0 12 4 16 10 4-6 9-10 16-10 7 0 12 5 12 12 0 6-4 20-28 38z" fill="#e5484d"/>',
star:'<path d="M32 4l8 18 20 2-15 13 5 20-18-10-18 10 5-20L4 24l20-2z" fill="#f5b83d"/>',
sun:'<circle cx="32" cy="32" r="12" fill="#f9a826"/><path d="M32 4v10M32 50v10M4 32h10M50 32h10M12 12l7 7M45 45l7 7M52 12l-7 7M19 45l-7 7" stroke="#f9a826" stroke-width="5" stroke-linecap="round"/>',
moon:'<path d="M44 8a26 26 0 1 0 12 40A22 22 0 0 1 44 8z" fill="#f2c94c"/>',
cloud:'<path d="M18 50a12 12 0 0 1-2-24 16 16 0 0 1 30-4 14 14 0 0 1 2 28z" fill="#8ec5f2"/>',
flower:'<g fill="#f48fb1"><circle cx="32" cy="14" r="11"/><circle cx="50" cy="28" r="11"/><circle cx="43" cy="50" r="11"/><circle cx="21" cy="50" r="11"/><circle cx="14" cy="28" r="11"/></g><circle cx="32" cy="34" r="9" fill="#f9c74f"/>',
leaf:'<path d="M8 56C8 26 26 8 56 8c0 30-18 48-42 48z" fill="#4caf6e"/><path d="M12 52L40 24" stroke="#2e7d4f" stroke-width="3"/>',
mail:'<rect x="4" y="12" width="56" height="40" rx="5" fill="#fff6df" stroke="#c9a15c" stroke-width="3"/><path d="M6 16l26 20 26-20" fill="none" stroke="#c9a15c" stroke-width="3"/>',
bird:'<ellipse cx="30" cy="38" rx="20" ry="16" fill="#8a5a36"/><circle cx="44" cy="22" r="12" fill="#8a5a36"/><path d="M38 24a10 10 0 0 0 12 6l3-10z" fill="#ef6c3a"/><path d="M54 20l8 3-8 4z" fill="#f2b84b"/><circle cx="46" cy="19" r="2" fill="#222"/><path d="M12 36L2 44l14-2z" fill="#6b4226"/>',
butterfly:'<path d="M32 30C20 6 4 12 8 30c2 10 14 12 24 4 10 8 22 6 24-4 4-18-12-24-24 0z" fill="#b388eb"/><path d="M32 20v30" stroke="#4a3a6a" stroke-width="3"/>',
postbox:'<path d="M16 58V24a16 16 0 0 1 32 0v34z" fill="#d6333f"/><rect x="22" y="28" width="20" height="5" fill="#5a1015"/><rect x="12" y="56" width="40" height="5" fill="#8f1f27"/>',
coffee:'<path d="M10 24h34v18a14 14 0 0 1-14 14H24a14 14 0 0 1-14-14z" fill="#a0673a"/><path d="M44 28h6a7 7 0 0 1 0 14h-6" fill="none" stroke="#a0673a" stroke-width="4"/><path d="M20 6c-4 6 4 8 0 14M32 6c-4 6 4 8 0 14" stroke="#aaa" stroke-width="3" fill="none"/>',
rain:'<path d="M18 38a12 12 0 0 1-2-22 16 16 0 0 1 30-4 14 14 0 0 1 2 26z" fill="#9aa9bd"/><path d="M20 44l-3 8M32 44l-3 8M44 44l-3 8" stroke="#4a90d9" stroke-width="4" stroke-linecap="round"/>',
rainbow:'<g fill="none" stroke-width="5"><path d="M6 50a26 26 0 0 1 52 0" stroke="#e5484d"/><path d="M13 50a19 19 0 0 1 38 0" stroke="#f5b83d"/><path d="M20 50a12 12 0 0 1 24 0" stroke="#4a90d9"/></g>',
umbrella:'<path d="M4 34a28 26 0 0 1 56 0z" fill="#d6333f"/><path d="M32 34v18a5 5 0 0 1-10 0" fill="none" stroke="#444" stroke-width="3"/>',
key:'<circle cx="20" cy="32" r="12" fill="none" stroke="#d4a017" stroke-width="6"/><path d="M32 32h28M50 32v10M58 32v8" stroke="#d4a017" stroke-width="6"/>',
gift:'<rect x="8" y="26" width="48" height="30" fill="#e5484d"/><rect x="4" y="18" width="56" height="10" fill="#f06a6f"/><path d="M32 18v38" stroke="#f5d76e" stroke-width="6"/><path d="M32 18c-10-12-18 0-6 0zM32 18c10-12 18 0 6 0z" fill="#f5d76e"/>',
book:'<path d="M6 12h22a4 4 0 0 1 4 4v38a4 4 0 0 0-4-4H6zM58 12H36a4 4 0 0 0-4 4v38a4 4 0 0 1 4-4h22z" fill="#6c8ebf"/>',
quill:'<path d="M56 6C30 8 16 24 14 46l-6 10 12-6c20-2 34-18 36-44z" fill="#8e6bbf"/><path d="M14 46L40 20" stroke="#fff" stroke-width="2"/>',
clock:'<circle cx="32" cy="32" r="26" fill="#fff" stroke="#1f3d66" stroke-width="4"/><path d="M32 16v16l10 6" fill="none" stroke="#1f3d66" stroke-width="4" stroke-linecap="round"/>',
house:'<path d="M6 32L32 8l26 24z" fill="#d6333f"/><rect x="14" y="32" width="36" height="24" fill="#f3d9a4"/><rect x="28" y="40" width="9" height="16" fill="#8a5a36"/>',
music:'<path d="M24 12l28-6v36M24 12v36" fill="none" stroke="#1f3d66" stroke-width="4"/><ellipse cx="18" cy="48" rx="9" ry="7" fill="#1f3d66"/><ellipse cx="46" cy="42" rx="9" ry="7" fill="#1f3d66"/>',
smile:'<circle cx="32" cy="32" r="26" fill="#f9d56e"/><circle cx="23" cy="26" r="3"/><circle cx="41" cy="26" r="3"/><path d="M20 38a14 12 0 0 0 24 0" fill="none" stroke="#333" stroke-width="3" stroke-linecap="round"/>',
sad:'<circle cx="32" cy="32" r="26" fill="#f9d56e"/><circle cx="23" cy="26" r="3"/><circle cx="41" cy="26" r="3"/><path d="M20 46a14 12 0 0 1 24 0" fill="none" stroke="#333" stroke-width="3" stroke-linecap="round"/>',
drop:'<path d="M32 6C20 22 12 32 12 42a20 20 0 0 0 40 0C52 32 44 22 32 6z" fill="#4a90d9"/>',
plane:'<path d="M4 30L60 6 44 58 32 40z" fill="#8ec5f2"/><path d="M60 6L32 40 30 52" fill="none" stroke="#4a90d9" stroke-width="3"/>',
tree:'<rect x="28" y="38" width="8" height="20" fill="#8a5a36"/><circle cx="32" cy="26" r="20" fill="#4caf6e"/>',
snow:'<path d="M32 4v56M8 18l48 28M8 46l48-28" stroke="#8ec5f2" stroke-width="5" stroke-linecap="round"/>',
candle:'<rect x="22" y="26" width="20" height="30" fill="#f6e7c1"/><path d="M32 6c-8 8-6 14 0 16 6-2 8-8 0-16z" fill="#f9a826"/>',
stamp:'<rect x="8" y="8" width="48" height="48" fill="#fff6df" stroke="#c9a15c" stroke-width="3" stroke-dasharray="4 3"/><circle cx="32" cy="32" r="12" fill="#d6333f"/>',
kite:'<path d="M32 4l20 22-20 26-20-26z" fill="#f48fb1"/><path d="M32 4v48l-6 10" stroke="#555" stroke-width="2" fill="none"/>',
sparkle:'<path d="M32 4l6 22 22 6-22 6-6 22-6-22-22-6 22-6z" fill="#f5b83d"/>'};
const UI={back:'<path d="M19 12H5M12 19l-7-7 7-7"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',undo:'<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',redo:'<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 15-6.7L21 13"/>',
palette:'<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 1 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A4.6 4.6 0 0 0 22 11c0-5-4.5-9-10-9z"/>',
hl:'<path d="M9 11l-6 6v3h9l3-3"/><path d="M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>',quote:'<path d="M3 21c3 0 7-1 7-8V5H4v8h3M14 21c3 0 7-1 7-8V5h-6v8h3"/>',
ul:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',sp:'<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',minus:'<path d="M5 12h14"/>',
cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
face:'<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',eraser:'<path d="M20 20H9l-5-5a2 2 0 0 1 0-2.8l9-9a2 2 0 0 1 2.8 0l5.2 5.2a2 2 0 0 1 0 2.8L12 20"/>',
save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',plus:'<path d="M12 5v14M5 12h14"/>',
pen:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',layout:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'};
const I=n=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${UI[n]}</svg>`;
const PP=[['sky','আকাশি নকশা'],['plain','সাদা'],['ruled','রুল টানা'],['torn','ছেঁড়া পাতা'],['vintage','ভিন্টেজ']];
const svgUrl=k=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">'+SV[k]+'</svg>');

/* ---------- toolbar ---------- */
let rg=null;
document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&ed.contains(s.anchorNode))rg=s.getRangeAt(0).cloneRange();act()});
const rs=()=>{ed.focus();if(rg){const s=getSelection();s.removeAllRanges();s.addRange(rg)}};
const ex=(c,v)=>{rs();document.execCommand(c,false,v);touch();act()};
const ins=t=>{rs();document.execCommand('insertText',false,t);touch()};
const al=t=>`<svg viewBox="0 0 20 20" width="18" height="18" stroke="currentColor" stroke-width="2">${[3,8,13,18].map((y,i)=>{const w=t==='j'||!(i%2)?18:10,x=t==='r'?20-w:t==='c'?(20-w)/2:1;return`<path d="M${x} ${y}h${w}"/>`}).join('')}</svg>`;
const SZ=[14,16,18,20,22,24,28,32,40,48];
function sz(d){rs();const s=getSelection();let n=s.anchorNode;n=n.nodeType==3?n.parentNode:n;
  if(s.isCollapsed){const b=n.closest('p,li,h2,blockquote,div');if(b&&b!==ed){const r=document.createRange();r.selectNodeContents(b);s.removeAllRanges();s.addRange(r)}}
  const px=parseFloat(getComputedStyle(n).fontSize),nx=d>0?SZ.find(v=>v>px+.5)||48:[...SZ].reverse().find(v=>v<px-.5)||14;
  document.execCommand('fontSize',false,7);
  ed.querySelectorAll('font[size="7"],span[style*="xxx-large"]').forEach(f=>{f.removeAttribute('size');f.style.fontSize=nx+'px'});touch()}
const COL=['#1d2b3a','#1f3d66','#2d6fb7','#d6333f','#b5402a','#2f7d4f','#7a4bb0','#c27a00','#666666','#000000'];
const HI=['#fff1a8','#ffd6d6','#d6f0ff','#d9f2d0','#ead9ff','#ffe3c2','transparent'];
const dot=(k,c)=>`<i data-${k}="${c}" style="background:${c==='transparent'?'#fff':c}" title="${c}"></i>`;
const blk=()=>document.queryCommandValue('formatBlock').toLowerCase();
const T=['লেখা',
 [I('undo'),'পূর্বাবস্থা',()=>ex('undo')],[I('redo'),'আবার করুন',()=>ex('redo')],
 ['<b>B</b>','গাঢ়',()=>ex('bold'),'bold'],['<i>I</i>','বাঁকা',()=>ex('italic'),'italic'],
 ['<u>U</u>','নিচে দাগ',()=>ex('underline'),'underline'],['<s>S</s>','কাটা',()=>ex('strikeThrough'),'strikeThrough'],
 ['A−','ছোট করুন',()=>sz(-1)],['A+','বড় করুন',()=>sz(1)],
 [I('palette'),'লেখার রং',b=>pop(b,COL.map(c=>dot('fc',c)).join(''))],[I('hl'),'হাইলাইট',b=>pop(b,HI.map(c=>dot('bc',c)).join(''))],
 ['H','শিরোনাম',()=>ex('formatBlock',blk()==='h2'?'p':'h2')],[I('quote'),'উদ্ধৃতি',()=>ex('formatBlock',blk()==='blockquote'?'p':'blockquote')],
 'অনুচ্ছেদ',
 [al('l'),'বামে',()=>ex('justifyLeft'),'justifyLeft'],[al('c'),'মাঝে',()=>ex('justifyCenter'),'justifyCenter'],
 [al('r'),'ডানে',()=>ex('justifyRight'),'justifyRight'],[al('j'),'দুই পাশে',()=>ex('justifyFull'),'justifyFull'],
 [I('ul'),'তালিকা',()=>ex('insertUnorderedList'),'insertUnorderedList'],['১.','ক্রমিক তালিকা',()=>ex('insertOrderedList'),'insertOrderedList'],
 [I('sp'),'লাইনের ফাঁক',b=>pop(b,[1.5,1.9,2.3].map(v=>`<button class="b" data-lh="${v}">${bn(v)}</button>`).join(''))],[I('minus'),'বিভাজক',()=>ex('insertHorizontalRule')],
 'যোগ করুন',
 [I('cal'),'আজকের তারিখ',()=>ins(dateStr())],[I('clock'),'এখনকার সময়',()=>ins(timeStr())],
 [I('face'),'আইকন',b=>pop(b,Object.keys(SV).map(k=>`<img data-ic="${k}" src="${svgUrl(k)}" alt="${k}">`).join(''))],[I('eraser'),'ফরম্যাট মুছুন',()=>ex('removeFormat')]];
const tl=$('#tl');
T.forEach(t=>{if(typeof t==='string'){const e=document.createElement('h4');e.textContent=t;return tl.append(e)}const b=document.createElement('button');b.className='tb';b.innerHTML='<span class="ci">'+t[0]+'</span><small>'+t[1]+'</small>';b.title=b.ariaLabel=t[1];if(t[3])b.dataset.c=t[3];b.onclick=()=>t[2](b);tl.append(b)});
tl.onmousedown=e=>e.preventDefault();$('#tr').onmousedown=e=>{if(e.target.closest('button,a'))e.preventDefault()};
const act=()=>$$('#tl [data-c]').forEach(b=>{try{b.classList.toggle('on',document.queryCommandState(b.dataset.c))}catch(e){}});
function pop(b,h){const p=$('#pop');if(!p.hidden&&p.b===b){p.hidden=1;return}p.b=b;p.innerHTML=h;p.hidden=0;
  const r=b.getBoundingClientRect(),w=p.offsetWidth;let x=r.right+8;if(x+w>innerWidth-8)x=r.left-w-8;p.style.left=Math.max(8,x)+'px';p.style.top=Math.max(8,Math.min(innerHeight-p.offsetHeight-8,r.top))+'px'}
$('#pop').onmousedown=e=>e.preventDefault();
$('#pop').onclick=e=>{const d=e.target.closest('[data-fc],[data-bc],[data-ic],[data-lh],[data-pp]')?.dataset;if(!d)return;
  if(d.fc)ex('foreColor',d.fc);else if(d.bc)ex('hiliteColor',d.bc);
  else if(d.ic){rs();document.execCommand('insertHTML',false,`<img class="ic" alt="" src="${svgUrl(d.ic)}">`);touch()}
  else if(d.pp){cur.paper=d.pp;paper.dataset.p=d.pp;touch()}
  else{cur.lh=+d.lh;paper.style.setProperty('--lh',d.lh);touch()}
  if(!d.ic||innerWidth<900)$('#pop').hidden=1};
document.addEventListener('mousedown',e=>{if(!e.target.closest('#pop,#tl'))$('#pop').hidden=1});
const drawer=n=>{const o=$(n);const on=!o.classList.contains('open');$$('.rail').forEach(r=>r.classList.remove('open'));o.classList.toggle('open',on);$('#bd').classList.toggle('on',on);$('#pop').hidden=1};
$('#o1').onclick=()=>drawer('#tl');$('#o2').onclick=()=>drawer('#tr');$('#bd').onclick=()=>drawer('#none');
ed.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text/plain'))});
ed.addEventListener('input',touch);$('#title').addEventListener('input',touch);
$('.pw').addEventListener('mousedown',e=>{if(e.target.closest('.paper')&&!ed.contains(e.target)){e.preventDefault();ed.focus()}});

/* ---------- save & sync ---------- */
const clean=h=>{const d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('script,style,iframe,object,embed,link,meta,form').forEach(e=>e.remove());
  d.body.querySelectorAll('*').forEach(e=>{[...e.attributes].forEach(a=>{if(/^on/i.test(a.name)||/javascript:/i.test(a.value))e.removeAttribute(a.name)});if(e.tagName==='IMG'&&!/^data:image\/svg/.test(e.getAttribute('src')||''))e.remove()});return d.body.innerHTML};
const setSt=t=>$('#st').textContent=t;
function snap(){const ex=[...ed.children].filter(e=>!e.classList.contains('dateline')).map(e=>e.innerText).join(' ').replace(/\s+/g,' ').trim();
  return{id:cur.id,title:$('#title').value.trim(),html:ed.innerHTML,excerpt:ex.slice(0,160),createdAt:cur.createdAt,paper:cur.paper,lh:cur.lh}}
function touch(){if(!cur)return;ver++;setSt('সংরক্ষণ হচ্ছে…');try{localStorage.setItem('d:'+cur.id,JSON.stringify(snap()))}catch(e){}
  const t=ed.innerText.trim().split(/\s+/).filter(Boolean);$('#wc').innerHTML='শব্দ: '+bn(t.length)+'<br>অক্ষর: '+bn([...ed.innerText.replace(/\s/g,'')].length);
  clearTimeout(timer);timer=setTimeout(save,1200)}
async function save(){if(!cur)return;clearTimeout(timer);const v=ver,s=snap();
  try{const r=await api('letters?id='+s.id,{method:'PUT',body:JSON.stringify(s)});cur.updatedAt=r.meta.updatedAt;if(v===ver){localStorage.removeItem('d:'+s.id);setSt('সংরক্ষিত ✓')}}
  catch(e){if(e.status===401){authed=false;toast('সেশন শেষ, আবার প্রবেশ করুন');location.hash='#/'}else{setSt('অফলাইন — পরে সিঙ্ক হবে');timer=setTimeout(save,8000)}}}
$('#sv').onclick=async()=>{await save();toast('সংরক্ষিত')};
addEventListener('online',()=>cur&&localStorage.getItem('d:'+cur.id)&&save());
document.addEventListener('visibilitychange',async()=>{if(!cur)return;
  if(document.hidden){localStorage.getItem('d:'+cur.id)&&save();return}
  if(localStorage.getItem('d:'+cur.id)||!cur.updatedAt)return;
  try{const{letter:l}=await api('letters?id='+cur.id);if(l.updatedAt>cur.updatedAt){load(l);toast('অন্য ডিভাইসের নতুন সংস্করণ এসেছে')}}catch(e){}});
function load(l){cur={id:l.id,createdAt:l.createdAt,updatedAt:l.updatedAt,paper:l.paper||'sky',lh:l.lh||1.9};
  ed.innerHTML=clean(l.html||'');$('#title').value=l.title||'';paper.dataset.p=cur.paper;swOn();paper.style.setProperty('--lh',cur.lh);
  setSt(l.updatedAt?'সংরক্ষিত ✓':'');touch.skip=1;$('#wc').innerHTML=''}
PP.forEach(([k,n])=>{const b=document.createElement('button');b.className='swb';b.dataset.pp=k;b.innerHTML='<span class="sp" data-k="'+k+'">অআ</span><small>'+n+'</small>';b.onclick=()=>{cur.paper=k;paper.dataset.p=k;touch();swOn()};$('#pps').append(b)});
const swOn=()=>$$('#pps .swb').forEach(b=>b.classList.toggle('on',!!cur&&b.dataset.pp===cur.paper));
$('#del').onclick=async()=>{if(!confirm('এই চিঠি মুছে ফেলবেন? আর ফেরানো যাবে না।'))return;const id=cur.id;clearTimeout(timer);localStorage.removeItem('d:'+id);cur=null;
  try{await api('letters?id='+id,{method:'DELETE'})}catch(e){}toast('চিঠি মুছে গেছে');location.hash='#/letters'};

/* ---------- export ---------- */
let fcss;
async function fontCss(){if(fcss!==undefined)return fcss;try{let css=await(await fetch($('link[href*="fonts.googleapis"]').href)).text();
  const us=[...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]))];
  await Promise.all(us.map(async u=>{const b=await(await fetch(u)).blob(),d=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});css=css.split(u).join(d)}));return fcss=css}catch(e){return fcss=''}}
async function canvas(){const fc=await fontCss();await document.fonts.ready;const h=document.createElement('div');h.id='xh';const c=paper.cloneNode(true);c.removeAttribute('id');c.classList.add('x');
  const b=c.querySelector('.pg');b.removeAttribute('contenteditable');b.removeAttribute('id');h.append(c);document.body.append(h);
  await Promise.all([...c.querySelectorAll('img')].map(i=>i.decode().catch(()=>0)));
  const w=794,H=c.offsetHeight,sc=Math.min(2,16000/H,Math.sqrt(16e6/(w*H)));
  try{return await html2canvas(c,{scale:sc,useCORS:true,backgroundColor:'#fff',logging:false,onclone:async d=>{const st=d.createElement('style');st.textContent=fc;d.head.append(st);try{await Promise.all(['400','600'].map(w=>d.fonts.load(w+' 20px "Noto Serif Bengali"','বাংলা Abc')));await d.fonts.ready}catch(e){}}})}finally{h.remove()}}
const fname=()=>($('#title').value.trim()||'চিঠি '+dateStr()).replace(/[\\/:*?"<>|]/g,'');
function dl(u,n){const a=document.createElement('a');a.href=u;a.download=n;document.body.append(a);a.click();a.remove()}
$$('[data-x]').forEach(b=>b.onclick=async()=>{toast('তৈরি হচ্ছে…');
  try{const cv=await canvas();
    if(b.dataset.x==='jpg')cv.toBlob(x=>dl(URL.createObjectURL(x),fname()+'.jpg'),'image/jpeg',.93);
    else{const w=595.28,h=w*cv.height/cv.width,p=new jspdf.jsPDF({unit:'pt',format:[w,h],orientation:'p'});p.addImage(cv.toDataURL('image/jpeg',.93),'JPEG',0,0,w,h);p.save(fname()+'.pdf')}
  }catch(e){toast('এক্সপোর্ট করা যায়নি')}});

/* ---------- views & routing ---------- */
const show=v=>{$$('.view').forEach(e=>e.hidden=e.id!=='v-'+v);$$('.rail').forEach(r=>r.classList.remove('open'));$('#bd').classList.remove('on');$('#pop').hidden=1};
const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
async function route(){
  if(cur&&!location.hash.startsWith('#/write/'+cur.id)){clearTimeout(timer);if(localStorage.getItem('d:'+cur.id))await save();cur=null}
  const h=location.hash||'#/';
  if(h==='#/'||!authed&&h!=='#/'){if(h!=='#/'){location.hash='#/';return}
    show('home');$('#gate').hidden=authed;$('#enter').hidden=!authed;$('#err').textContent='';if(!authed)setTimeout(()=>$('#pw').focus(),50);return}
  if(h==='#/letters'){show('list');return list()}
  const m=/^#\/write\/(\w+)/.exec(h);if(!m){location.hash='#/letters';return}
  if(m[1]==='new'){const id=rid();cur={id,createdAt:Date.now(),paper:'sky',lh:1.9};ed.innerHTML=`<p class="dateline">${dateStr()} · ${timeStr()}</p><p><br></p>`;$('#title').value='';
    paper.dataset.p='sky';swOn();paper.style.setProperty('--lh',1.9);setSt('');show('edit');location.replace('#/write/'+id);return}
  if(cur&&cur.id===m[1]){show('edit');ed.focus();return}
  show('edit');setSt('খুলছে…');const d=JSON.parse(localStorage.getItem('d:'+m[1])||'null');
  try{const{letter}=await api('letters?id='+m[1]);load(d||letter);if(d){touch();save()}}
  catch(e){if(d){load(d);setSt('অফলাইন — পরে সিঙ্ক হবে');timer=setTimeout(save,3000)}else{toast(e.status===404?'চিঠি পাওয়া যায়নি':'চিঠি খোলা যায়নি');location.hash='#/letters'}}}
async function list(){const c=$('#cards');c.innerHTML='<p class="empty">খুলছে…</p>';
  try{const{letters}=await api('letters');letters.sort((a,b)=>b.updatedAt-a.updatedAt);
    c.innerHTML=letters.length?'':'<p class="empty">এখনও কোনো চিঠি নেই। “নতুন চিঠি” চেপে শুরু করুন।</p>';
    letters.forEach(l=>{const a=document.createElement('a');a.className='card';a.href='#/write/'+l.id;
      const t=document.createElement('h3');t.textContent=l.title||l.excerpt.slice(0,30)||'শিরোনামহীন';const p=document.createElement('p');p.textContent=l.excerpt||'—';
      const s=document.createElement('small');s.textContent=dateStr(new Date(l.updatedAt));const x=document.createElement('button');x.className='x';x.innerHTML=I('trash');x.title='মুছুন';
      x.onclick=async e=>{e.preventDefault();if(!confirm('এই চিঠি মুছে ফেলবেন?'))return;localStorage.removeItem('d:'+l.id);try{await api('letters?id='+l.id,{method:'DELETE'});a.remove()}catch(_){toast('মোছা যায়নি')}};
      const ti=document.createElement('span');ti.className='tile';ti.innerHTML=I('pen');a.append(ti,t,p,s,x);c.append(a)})}
  catch(e){if(e.status===401){authed=false;location.hash='#/'}else c.innerHTML='<p class="empty">চিঠি আনা যায়নি: '+e.message+'</p>'}}
$('#gate').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;$('#err').textContent='';
  try{await api('login',{method:'POST',body:JSON.stringify({password:$('#pw').value})});authed=true;$('#pw').value='';route()}
  catch(x){$('#err').textContent=x.message}b.disabled=false};
$('#out').onclick=async()=>{await api('login',{method:'DELETE'}).catch(()=>{});authed=false;location.hash='#/';route()};
const jag=top=>{const p=[];for(let i=0;i<=70;i++){const y=2+Math.random()*9;p.push((i/70*100).toFixed(1)+','+(top?y:16-y).toFixed(1))}
  return 'url("data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 16" preserveAspectRatio="none"><polygon fill="#fbf6ea" points="${top?'0,16 ':'0,0 '}${p.join(' ')} ${top?'100,16':'100,0'}"/></svg>`)+'")'};
document.documentElement.style.setProperty('--tt',jag(1));document.documentElement.style.setProperty('--tb',jag(0));
$$('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',I(e.dataset.i)));
const th=t=>{document.documentElement.dataset.theme=t;localStorage.setItem('theme',t);$$('.th').forEach(b=>b.innerHTML=I(t==='dark'?'sun':'moon'))};
th(localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
$$('.th').forEach(b=>b.onclick=()=>th(document.documentElement.dataset.theme==='dark'?'light':'dark'));
addEventListener('hashchange',route);
(async()=>{authed=!!(await api('login').catch(()=>({}))).ok;try{document.execCommand('defaultParagraphSeparator',false,'p');document.execCommand('styleWithCSS',false,true)}catch(e){}route()})();
