(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const root=document.documentElement;
const toast=$('#toast'); let tt;
function say(m){toast.textContent=m;toast.hidden=false;clearTimeout(tt);tt=setTimeout(()=>toast.hidden=true,2600)}

/* theme, text size, sound */
const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
if(store.get('theme'))root.dataset.theme=store.get('theme');
if(store.get('size'))root.dataset.size=store.get('size');
let sound=store.get('sound')==='on', ac;
function beep(){if(!sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=620;g.gain.setValueAtTime(.06,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.09);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.1)}catch(e){}}
function toggleTheme(){const t=isDark()?'light':'dark';root.dataset.theme=t;store.set('theme',t);say(t==='dark'?'Dark mode on':'Light mode on')}
$('#theme').onclick=toggleTheme;
const sz=$('#size'), sn=$('#sound');
sz.setAttribute('aria-pressed',root.dataset.size==='large');
sz.onclick=()=>{const big=root.dataset.size!=='large';root.dataset.size=big?'large':'normal';store.set('size',root.dataset.size);sz.setAttribute('aria-pressed',big)};
sn.setAttribute('aria-pressed',sound);
sn.onclick=()=>{sound=!sound;store.set('sound',sound?'on':'off');sn.setAttribute('aria-pressed',sound);say(sound?'Click sounds on':'Click sounds off')};
document.addEventListener('click',e=>{if(e.target.closest('button,.btn,nav a'))beep()});

/* command bar */
const pages={home:'index.html',about:'about.html',education:'education.html',work:'work.html',rasayang:'rasayang.html',gesture:'gesture.html',masak:'masak.html',csiss:'csiss.html',activities:'activities.html',qualities:'qualities.html',contact:'contact.html',design:'design.html'};
const cmd=$('#cmd'), ci=$('#cmdin'), co=$('#cmdout');
const openCmd=()=>{cmd.showModal();ci.value='';co.textContent='';ci.focus()};
$('#cmdbtn').onclick=openCmd;
document.addEventListener('keydown',e=>{if(e.key==='/'&&!cmd.open&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();openCmd()}});
$('#cmdform').onsubmit=e=>{e.preventDefault();const v=ci.value.trim().toLowerCase();
 if(pages[v])location.href=pages[v];else if(v==='theme'){toggleTheme();cmd.close()}
 else co.textContent=(v==='help'||!v?'':'"'+v+'" is not a command. ')+'Try: '+Object.keys(pages).join(', ')+', theme'};
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());

/* profile details */
const P=window.PROFILE||{};
$$('[data-p]').forEach(el=>{const k=el.dataset.p,v=P[k];if(!v){el.textContent='To be added';el.className='todo';return}
 if(k==='github'||k==='linkedin'){const a=document.createElement('a');a.href=v;a.target='_blank';a.rel='noopener';a.textContent=v.replace(/^https:\/\/(www\.)?/,'');el.replaceChildren(a)}else el.textContent=v});
if(P.photo)$$('.avatar').forEach(a=>{const i=new Image();i.src=P.photo;i.alt='Portrait of Nurazlyn';a.replaceChildren(i)});

/* typing line */
const ty=$('#typed');
if(ty&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const w=JSON.parse(ty.dataset.words);let a=0,n=w[0].length,d=-1;
 (function step(){n+=d;ty.textContent='> '+w[a].slice(0,n)+'_';let wait=d>0?75:35;if(d>0&&n===w[a].length){d=-1;wait=1800}else if(d<0&&n===0){d=1;a=(a+1)%w.length}setTimeout(step,wait)})()}

/* spoken intro */
const sp=$('#speak');
if(sp){const label=$('span',sp);let on=false;const reset=()=>{on=false;label.textContent='Hear my intro'};
 sp.onclick=()=>{if(!('speechSynthesis'in window))return say('This browser cannot read text aloud. The words are on this page.');
  if(on){speechSynthesis.cancel();return reset()}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance($('#intro').textContent);u.rate=.95;u.onend=u.onerror=reset;speechSynthesis.speak(u);on=true;label.textContent='Stop voice'};
 addEventListener('pagehide',()=>window.speechSynthesis&&speechSynthesis.cancel())}

/* draggable notes: mouse, touch and arrow keys */
$$('.note').forEach(n=>{let x=0,y=0,sx,sy,drag=false;const put=()=>n.style.transform=`translate(${x}px,${y}px)`;n.reset=()=>{x=y=0;n.style.transform=""};
 n.onpointerdown=e=>{drag=true;sx=e.clientX-x;sy=e.clientY-y;n.setPointerCapture(e.pointerId)};
 n.onpointermove=e=>{if(drag){x=e.clientX-sx;y=e.clientY-sy;put()}};n.onpointerup=n.onpointercancel=()=>drag=false;
 n.onkeydown=e=>{const m={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(m){e.preventDefault();x+=m[0];y+=m[1];put()}}});
const tidy=$("#tidy");if(tidy)tidy.onclick=()=>$$(".note").forEach(n=>{n.reset();});

/* filter */
$$('[data-filter]').forEach(b=>b.onclick=()=>{const f=b.dataset.filter;$$('[data-filter]').forEach(o=>o.setAttribute('aria-pressed',o===b));let c=0;
 $$('[data-tags]').forEach(el=>{el.hidden=f!=='all'&&!el.dataset.tags.split(' ').includes(f);if(!el.hidden&&el.parentElement.className==='grid')c++});$('#count').textContent=c+(c===1?' item shown':' items shown')});

/* lightbox */
const lb=$('#lightbox');
if(lb){const items=$$('[data-shot]');let k=0;const show=i=>{k=(i+items.length)%items.length;const im=$('img',items[k]);$('img',lb).src=im.src;$('img',lb).alt=im.alt;$('#cap').textContent=(k+1)+' of '+items.length+': '+im.alt};
 items.forEach((b,i)=>b.onclick=()=>{show(i);lb.showModal()});$('#prev').onclick=()=>show(k-1);$('#next').onclick=()=>show(k+1);
 lb.onkeydown=e=>{if(e.key==='ArrowLeft')show(k-1);if(e.key==='ArrowRight')show(k+1)}}

/* narrated screen tour */
const tour=$('#tour');
if(tour){const S=JSON.parse(tour.dataset.slides);let i=0,t=null,voice=false;const img=$('img',tour),cap=$('#tcap'),pr=$('progress',tour),pl=$('#play'),vb=$('#voice');
 const draw=()=>{img.src=$(`img[data-id="${S[i][0]}"]`).src;img.alt=S[i][1];cap.textContent=(i+1)+'/'+S.length+'  '+S[i][1];pr.value=(i+1)/S.length;
  if(voice&&window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(S[i][1]))}};
 const stop=()=>{clearInterval(t);t=null;pl.textContent='Play tour';window.speechSynthesis&&speechSynthesis.cancel()};
 pl.onclick=()=>{if(t)return stop();if(i===S.length-1)i=0;draw();pl.textContent='Pause';t=setInterval(()=>{if(i===S.length-1)return stop();i++;draw()},6000)};
 $('#tprev').onclick=()=>{stop();i=(i+S.length-1)%S.length;draw()};$('#tnext').onclick=()=>{stop();i=(i+1)%S.length;draw()};
 vb.onclick=()=>{voice=!voice;vb.setAttribute('aria-pressed',voice);if(!voice&&window.speechSynthesis)speechSynthesis.cancel();else draw()};draw()}

/* booking demo: a browser re-creation of rules in the C++ source */
const demo=$('#demo');
if(demo){
 const tables=[[2,'Standard',4],[3,'Family',6],[4,'Family',8],[5,'VIP',10]];
 const menu=[['Nasi Lemak Special',15],['Spaghetti Carbonara',20],['Satay Chicken',18],['Lamb Chop',35],['Mushroom Soup',12],['Chocolate Brownie',12],['Teh Tarik',4],['Fresh Orange Juice',9]];
 const sessions=['Morning (8am-12pm)','Afternoon (12pm-5pm)','Night (5pm-10pm)'];
 const booked=[];let s;
 const el=(tag,txt,attr={})=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;Object.assign(e,attr);return e};
 const btn=(t,f,c='')=>el('button',t,{type:'button',onclick:f,className:c});
 const screen=(step,title,...kids)=>{const h=el('h3','Step '+step+' of 4: '+title,{tabIndex:-1});demo.replaceChildren(h,...kids);if(step>1||s.moved)h.focus({preventScroll:true})};
 const row=(...k)=>{const r=el('div',null,{className:'row'});r.append(...k);return r};
 const field=(label,input)=>{const d=el('div',null,{className:'field'});d.append(el('label',label,{htmlFor:input.id}),input);return d};
 function start(){const moved=!!s;s={cart:menu.map(()=>0),moved};step1()}
 function step1(){const d=el('input',null,{id:'d',type:'date'});const n=new Date();n.setMinutes(n.getMinutes()-n.getTimezoneOffset());d.min=n.toISOString().slice(0,10);d.value=s.date||d.min;
  const se=el('select',null,{id:'se'});sessions.forEach((x,i)=>se.add(new Option(x,i)));se.value=s.session||0;
  const p=el('input',null,{id:'px',type:'number',min:1,max:50,value:s.pax||2});const err=el('p',null,{className:'error',hidden:true});err.setAttribute('role','alert');
  screen(1,'choose a visit',field('Date',d),field('Session',se),field('Number of guests',p),err,row(btn('Find tables',()=>{const x=Number(p.value);
   if(!d.value||d.value<d.min){err.textContent='Choose today or a later date.';err.hidden=false;return}
   if(!Number.isInteger(x)||x<1){err.textContent='Enter the number of guests as a whole number, 1 or more.';err.hidden=false;return}
   Object.assign(s,{date:d.value,session:se.value,pax:x,moved:true});step2()},'primary')))}
 const key=id=>s.date+'|'+s.session+'|'+id;
 function step2(){const fit=tables.filter(t=>t[2]>=s.pax);const free=fit.filter(t=>!booked.includes(key(t[0])));const g=el('div',null,{className:'choices'});
  fit.forEach(t=>{const taken=!free.includes(t);const b=btn('Table '+t[0]+', '+t[1]+', seats '+t[2]+(taken?' (booked)':''),()=>{s.table=t;step3()});b.disabled=taken;g.append(b)});
  screen(2,'pick a table',el('p',free.length?'Only tables that seat '+s.pax+' are listed. Booked tables are locked.':'No table in this demo is free for '+s.pax+' guests. Change the visit and try again.'),g,row(btn('Back',step1)))}
 const sub=()=>menu.reduce((a,m,i)=>a+m[1]*s.cart[i],0);
 function step3(){const g=el('div',null,{className:'choices'});const total=el('p');const err=el('p',null,{className:'error',hidden:true});err.setAttribute('role','alert');
  const upd=()=>total.textContent='Subtotal: RM '+sub().toFixed(2);
  menu.forEach((m,i)=>{const lab=()=>m[0]+' RM'+m[1]+(s.cart[i]?' × '+s.cart[i]:'');const b=btn(lab(),()=>{s.cart[i]++;b.textContent=lab();err.hidden=true;upd()});g.append(b)});upd();
  const pc=el('input',null,{id:'pc',placeholder:'Optional',value:s.promo||''});
  screen(3,'pre-order food',el('p','Select a dish once for each portion.'),g,total,field('Promo code (WELCOME10, VIP20 or OPENING5)',pc),err,
  row(btn('Back',step2),btn('Clear cart',()=>{s.cart.fill(0);step3()}),btn('Review booking',()=>{const c=pc.value.trim();
   if(!sub()){err.textContent='Your cart is empty. Add at least one dish.';err.hidden=false;return}
   if(c&&!['WELCOME10','VIP20','OPENING5'].includes(c)){err.textContent='That code is not recognised. Codes use capital letters.';err.hidden=false;return}
   s.promo=c;step4()},'primary')))}
 function step4(){const t=sub();const off=s.promo==='WELCOME10'?t*.1:s.promo==='VIP20'?t*.2:s.promo==='OPENING5'?5:0;const due=t-off;
  const lines=['RASAYANG  (browser demo)','Date    : '+s.date,'Session : '+sessions[s.session],'Table   : '+s.table[0]+' ('+s.table[1]+'), '+s.pax+' guest(s)','--------------------------------',
   ...menu.map((m,i)=>s.cart[i]?m[0]+' x'+s.cart[i]+'  RM '+(m[1]*s.cart[i]).toFixed(2):null).filter(Boolean),'--------------------------------',off?'Discount : -RM '+off.toFixed(2):null,'TOTAL    : RM '+due.toFixed(2),'Points earned: '+Math.floor(due)].filter(x=>x!==null);
  screen(4,'review and confirm',el('pre',lines.join('\n'),{className:'console'}),el('br'),row(btn('Back',step3),btn('Confirm booking',()=>{booked.push(key(s.table[0]));
   const ok=el('p','Demo booking confirmed. Nothing was sent or saved. Book the same date and session again to see table '+s.table[0]+' locked.');ok.setAttribute('role','status');
   screen(4,'confirmed',ok,el('pre',lines.join('\n'),{className:'console'}),el('br'),row(btn('Make another booking',start,'primary')));say('Booking confirmed (demo)')},'primary')))}
 start()}

/* contact form: writes a message to copy; there is no server */
const f=$('#contact');
if(f){f.noValidate=true;f.onsubmit=e=>{e.preventDefault();let bad=null;
  $$('input,textarea,select',f).forEach(i=>{const er=$('#'+i.id+'-err');if(!er)return;const ok=i.value.trim()&&i.checkValidity();er.hidden=!!ok;i.setAttribute('aria-invalid',!ok);if(!ok&&!bad)bad=i});
  if(bad)return bad.focus();
  $('#msg').textContent=`${P.email?'To: '+P.email+'\n':''}Subject: ${f.reason.value} from ${f.nm.value.trim()}\n\n${f.message.value.trim()}\n\nReply to: ${f.em.value.trim()}`;$('#out').hidden=false;say('Message prepared. Copy it to send.')};
 $('#copy').onclick=()=>{const fb=()=>{getSelection().selectAllChildren($('#msg'));say('Text selected. Press copy on your device.')};navigator.clipboard?navigator.clipboard.writeText($('#msg').textContent).then(()=>say('Copied'),fb):fb()}}
})();

/* gesture explorer: shows the slide data; it does not use a camera or run the model */
(function(){const bs=[...document.querySelectorAll('[data-gesture]')],o=document.getElementById('gout');
bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));o.textContent='Text shown to students: '+b.dataset.gesture+'\nTraining images: '+b.dataset.n})})();

/* prompt technique explorer */
(function(){const bs=[...document.querySelectorAll('[data-tech]')],o=document.getElementById('tout');
bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));o.textContent=b.dataset.tech})})();
