{
const LIVE=document.documentElement.hasAttribute('data-live'), calm=matchMedia('(prefers-reduced-motion:reduce)').matches, views=[];
if(LIVE&&location.hash==='#locations')location.replace('locations.html');   // the locations used to be part of the quote page

/* ---------- browsers keep a page for ten minutes. a kept page checks if it is still the newest, and refreshes itself once if not ---------- */
if(LIVE){const nav=performance.getEntriesByType('navigation')[0], here=document.currentScript.src, own=document.documentElement.dataset.v;
  if(own&&!nav?.transferSize)fetch(new URL('v.txt',here),{cache:'no-store'}).then(r=>r.ok?r.text():own).then(v=>{const k='fresh'+location.pathname; v=v.trim(); if(v&&v!==own&&sessionStorage.getItem(k)!==v){sessionStorage.setItem(k,v);location.reload()}}).catch(()=>{})}

/* ---------- off-white unless the visitor picks dark; the choice is remembered on this device ---------- */
const page=document.documentElement, isDark=()=>page.dataset.mode==='dark', saved=()=>{try{return localStorage.getItem('theme')==='dark'}catch{return isDark()}};
function mode(d){
  if(d)page.dataset.mode='dark'; else delete page.dataset.mode;
  const set=(n,v)=>{const m=document.querySelector(`meta[name=${n}]`); if(m)m.content=v}; set('color-scheme',d?'dark':'only light'); set('theme-color',d?'#060606':'#f4f1ea');
  for(const b of document.querySelectorAll('.mode')){b.title=d?b.dataset.light:b.dataset.dark; b.setAttribute('aria-label',b.title)}
  for(const v of views){v.ink(); v.draw()}
}
document.addEventListener('click',e=>{if(!e.target.closest('.mode'))return; const d=!isDark(); try{localStorage.setItem('theme',d?'dark':'light')}catch{}
  if(!document.startViewTransition||calm)return mode(d); page.classList.add('swap'); const v=document.startViewTransition(()=>mode(d)); v.ready.catch(()=>{}); v.finished.finally(()=>page.classList.remove('swap'))});
addEventListener('pageshow',e=>{if(e.persisted&&saved()!==isDark())mode(saved())});   // the Back button can bring an old page back as it was

/* ---------- a certificate stops showing the day after it runs out (Indian date), and what takes its place starts ---------- */
const today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
for(const e of document.querySelectorAll('[data-until],[data-from]'))if(e.dataset.until?today>e.dataset.until:false)e.remove();else if(e.dataset.from&&today>=e.dataset.from)e.hidden=false;

/* ---------- one of these runs for each language on the page ---------- */
function setup(root){
const gu=root.dataset.l==='gu', x=gu?'-gu':'', $=i=>document.getElementById(i+x), T=DATA.T[root.dataset.l], say=(k,o={})=>T[k].replace(/\{(\w+)\}/g,(_,n)=>o[n]);

/* phone menu */
const bar=$('top'), menu=on=>{bar.classList.toggle('open',on);$('burger').setAttribute('aria-expanded',on);document.body.style.overflow=on?'hidden':''};
$('burger').onclick=()=>menu(!bar.classList.contains('open')); addEventListener('keydown',e=>e.key==='Escape'&&bar.classList.contains('open')&&menu(false));
const view={root,gu,menu,draw(){},ink(){}}; views.push(view);

/* quote request: writes the message, the visitor presses send */
if($('f')){
  const F=[['name','n'],['product','pr'],['size','sz'],['place','lo']], v=i=>i==='pr'?($('pr').value?$('pr').selectedOptions[0].text:''):$(i).value.trim();
  const put=view.put=(i,val)=>{$(i).value=val;$(i).dispatchEvent(new Event('input',{bubbles:true}))};
  const compose=()=>{const rows=F.filter(r=>v(r[1])).map(r=>say(r[0])+': '+v(r[1])), msg=rows.length?say('hi')+'\n\n'+rows.join('\n'):say('hi0');
    $('wa').href=`https://wa.me/${DATA.TEL}?text=`+encodeURIComponent(msg); $('em').href=`mailto:${DATA.MAIL}?subject=`+encodeURIComponent(say('subject')+(v('pr')?': '+v('pr'):''))+'&body='+encodeURIComponent(msg)};
  $('f').addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');$('err').textContent='';compose()}); $('f').addEventListener('submit',e=>e.preventDefault());
  for(const b of ['wa','em'])$(b).addEventListener('click',e=>{compose(); const bad=!v('n')?'n':!(v('pr')||v('sz'))?'pr':''; if(!bad)return; e.preventDefault(); $(bad).setAttribute('aria-invalid','true'); $('err').textContent=say(bad==='n'?'noname':'noprod'); $(bad).focus()});
  if(LIVE){const q=new URLSearchParams(location.search); if(q.get('product'))$('pr').value=q.get('product'); if(q.get('size'))$('sz').value=q.get('size')}
  compose();
}

/* size finder and order calculator, drawn to scale (all sizes in mm) */
const rig=$('rig'); if(!rig)return; const pic=$('pic'), c=pic.getContext('2d'), man=new Image(); man.onload=()=>draw(); man.src=pic.dataset.man;
const Z=DATA.Z, f=n=>+n.toFixed(1); let Y,LN,GR,TX,BG,type; view.ink=()=>{const q=getComputedStyle(rig); [Y,LN,GR,TX,BG,type]=['--gold','--edge','--grid','--strong','--band','--sans'].map(n=>q.getPropertyValue(n).trim())}; view.ink();
const cls=()=>root.querySelector('.cls :checked').value, row=()=>Z[$('size').value], light=()=>cls()==='NP2', wallOf=r=>light()?r[1]:r[4], one=()=>light()?row()[3]:row()[6], long=()=>light()?row()[8]:DATA.LEN, num=n=>n.toLocaleString('en-IN');
const heavy=kg=>kg>=1000?say('t',{x:kg>=1e5?num(Math.round(kg/1000)):kg>=1e4?f(kg/1000):(kg/1000).toFixed(2)}):say('kg',{x:Math.round(kg)});
let now=1200,wall=120,raf=0;
function draw(){
  const W=rig.clientWidth; if(!W)return; const small=W<560, s=Math.min(.182,(W-(small?70:150))/4030), g=Math.round(3040*s+14), H=g+22, X0=small?46:64, X1=W-1;
  const od=now+2*wall, r=od/2*s, ri=now/2*s, mx=X0+(small?40:66)+96*s, ex0=Math.min(r*.62+26,150), room0=mx+260*s+16, cx=Math.max(room0+r,(room0+X1-ex0)/2+(small?0:10)), cy=g-r, topY=g-od*s, ex=Math.max(10,Math.min(ex0,X1-cx-r-3)), ey=-ex*.06;
  const px=Math.min(3,window.devicePixelRatio||1); if(pic.width!==Math.round(W*px)||pic.height!==Math.round(H*px)){pic.width=Math.round(W*px);pic.height=Math.round(H*px)}
  c.setTransform(px,0,0,px,0,0); c.clearRect(0,0,W,H);
  const line=(x0,y0,x1,y1,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}, disc=(a,b,q,col)=>{c.fillStyle=col;c.beginPath();c.arc(a,b,q,0,7);c.fill()}, blend=(gr,st)=>{st.forEach(([o,k])=>gr.addColorStop(o,k));return gr};
  // height chart
  let marks=''; for(let m=0;m<=30;m++){const y=g-m*100*s, big=m%5===0; if(big){line(X0,y,X1,y,GR,1); marks+=`<text x="${X0-14}" y="${f(y+5)}" text-anchor="end" fill="${TX}" font-size="${small?13:15}">${m/10}${small?'':T.m}</text>`} line(X0-(big?10:5),y,X0,y,LN,big?1.6:1)}
  line(X0,g,X1,g,TX,1.6); line(X0,g-3000*s,X0,g,LN,1.6);
  // shadow, worker, pipe
  c.fillStyle='rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(cx+ex*.5,g+3,r*.7+ex*.55,4+r*.04,0,0,7); c.fill(); c.beginPath(); c.ellipse(mx,g+2,250*s,4,0,0,7); c.fill();
  if(man.complete&&man.naturalWidth)c.drawImage(man,mx-300*s,g-1704*s,600*s,1704*s);
  const k=Math.atan2(ex,-ey), nx=Math.cos(k), ny=Math.sin(k), a0=Math.atan2(ny,nx);
  c.fillStyle=blend(c.createLinearGradient(0,topY+ey,0,g),[[0,'#f3f2ee'],[.5,'#cfccc4'],[1,'#8f8c84']]); c.beginPath(); c.moveTo(cx+r*nx,cy+r*ny); c.arc(cx+ex,cy+ey,r,a0,a0+Math.PI,true); c.lineTo(cx-r*nx,cy-r*ny); c.closePath(); c.fill();
  disc(cx,cy,r,blend(c.createLinearGradient(cx-r,cy-r,cx+r,cy+r),[[0,'#fbfaf7'],[1,'#c9c6be']]));
  const mid=(r+ri)/2,n=Math.max(12,Math.round(now/70)); if(r-ri>5)for(let i=0;i<n;i++){const q=i/n*6.2832;disc(cx+mid*Math.cos(q),cy+mid*Math.sin(q),Math.min(2.4,(r-ri)*.14),'#9b5a35')}
  const ox=cx+.24*ri, oy=cy-.12*ri; disc(cx,cy,ri,blend(c.createRadialGradient(ox,oy,0,ox,oy,1.24*ri),[[0,'#12171c'],[.7,'#39424a'],[1,'#7a8288']]));
  if(ri>20){line(cx-ri+4,cy,cx+ri-4,cy,'#fff',1.3); for(const d of [1,-1]){const e=cx+d*(ri-4);c.beginPath();c.moveTo(e-d*7,cy-4.5);c.lineTo(e,cy);c.lineTo(e-d*7,cy+4.5);c.stroke()}}
  c.setLineDash([5,4]); line(X0,topY,cx,topY,Y,1.5); c.setLineDash([]); disc(X0,topY,5,Y);
  const lab=say('tall',{x:(od/1000).toFixed(2)}), tw=lab.length*(small?6.6:7.6), lx=Math.min(X1-tw-4,Math.max(room0,cx-r)), ly=topY-10<16?topY+18:topY-10;
  c.fillStyle=BG; c.globalAlpha=.82; c.fillRect(lx-6,ly-15,tw+12,21); c.globalAlpha=1;
  rig.setAttribute('viewBox',`0 0 ${W} ${H}`); rig.style.fontFamily=type;
  rig.innerHTML=marks+`<text x="${f(lx)}" y="${f(ly)}" fill="${TX}" font-size="${small?13:15}" font-weight="600">${lab}</text>`;
}
view.draw=draw;
let want='NP3'; const radios=[...root.querySelectorAll('.cls input')], fit=()=>{const r=row(), has=c=>c==='NP2'?r[1]:r[4]; const c=has(want)?want:has('NP3')?'NP3':'NP2'; for(const q of radios){q.disabled=!has(q.value);q.checked=q.value===c}};   // only the classes made in this size can be chosen
const size=()=>`${row()[0]} mm ${cls()}`, special=()=>DATA.SO.includes(row()[0]);   // special: made to special order only, so the weight is worked out, not weighed
function order(){const len=+$('len').value.replace(/[^\d.]/g,'')||0, l=long(), n=Math.ceil(len/l-1e-9);
  $('c1').textContent=len?say(n===1?'one':'pipes',{n:num(n),l}):''; $('c2').textContent=len?say('total',{x:heavy(n*one())}):''; const what=size()+(special()?', '+T.sow:''); view.order=len?say('order',{size:what,len:num(len),n:num(n)}):what
  if(LIVE)$('ask').href='contact.html?size='+encodeURIComponent(view.order)}
function upd(jump){
  const r=row(),d=r[0],w=wallOf(r),c=cls(),load=c==='NP2'?r[2]:c==='NP3'?r[5]:r[7]; $('w').textContent=say('w2',{l:long()});
  $('mm').firstChild.data=d; $('size').setAttribute('aria-valuetext',d+' mm'+(special()?', '+T.so:'')); $('so').hidden=!special();
  $('s1').textContent=w+' mm'; $('s2').textContent=special()?say('about',{x:heavy(one())}):heavy(one()); $('s3').textContent=load?load.toFixed(0)+' kN/m':say('over',{x:r[5].toFixed(0)+' kN/m'});
  $('ask').textContent=say('ask',{x:size()}); order();
  cancelAnimationFrame(raf); if(jump||calm||document.hidden){now=d;wall=w;return draw()}
  const d0=now,w0=wall,t0=performance.now();(function step(t){const k=Math.min(1,Math.max(0,(t-t0)/320)),e=1-(1-k)**3;now=d0+(d-d0)*e;wall=w0+(w-w0)*e;draw();if(k<1)raf=requestAnimationFrame(step)})(t0);
}
$('size').addEventListener('input',()=>{fit();upd()}); radios.forEach(r=>r.addEventListener('change',()=>{want=r.value;upd()})); fit(); $('len').addEventListener('input',order);
let lastW=0; view.ro=new ResizeObserver(()=>{if(rig.clientWidth&&rig.clientWidth!==lastW){lastW=rig.clientWidth;draw()}}); view.ro.observe(rig); upd(true);
if(!LIVE)$('ask').addEventListener('click',()=>view.put('sz',view.order));
}
document.querySelectorAll('.L').forEach(setup); mode(isDark());

/* certificates open larger on the same page */
document.addEventListener('click',e=>{const a=e.target.closest('a[data-zoom]'); if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return; e.preventDefault();
  let d=document.getElementById('zoom'); if(!d){d=document.createElement('dialog');d.id='zoom';d.innerHTML='<button type="button"></button><div class="sheet" tabindex="-1"><img alt=""></div>';document.body.append(d);d.addEventListener('click',v=>{if(v.target.tagName!=='IMG')d.close()})}
  const m=d.querySelector('img'); m.src=a.href; m.alt=a.querySelector('img').alt; d.querySelector('button').textContent=a.closest('.L').dataset.l==='gu'?'બંધ કરો':'Close'; d.showModal(); d.querySelector('.sheet').scrollTo(0,0)});

/* ---------- preview only: #name shows one page, #gu-name shows it in Gujarati ---------- */
if(!LIVE){
  const first=document.title, byId=i=>document.getElementById(i); let shown='home';
  const show=id=>{const go=()=>{
      const gu=id.startsWith('gu-'), slug=gu?id.slice(3):id; shown=id;
      for(const v of views){v.root.hidden=v.gu!==gu; v.menu(false)}
      document.querySelectorAll('.pg').forEach(p=>p.hidden=p.id!=='pg-'+id); const pg=byId('pg-'+id), v=views.find(v=>v.gu===gu);
      document.documentElement.lang=gu?'gu':'en-IN'; document.title=slug==='home'?first:pg.dataset.t+(gu?', શ્રી ગાયત્રી':', Shree Gayatri');
      v.root.querySelector('.lang').href='#'+(gu?slug:'gu-'+slug);
      v.root.querySelectorAll('.nav a').forEach(a=>{const h=a.getAttribute('href').slice(1); h===id||(h.endsWith('products')&&pg.querySelector('.prod'))?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
      scrollTo({top:0,behavior:'instant'}); v.draw()};
    document.startViewTransition&&!calm&&!document.hidden?document.startViewTransition(go).ready.catch(()=>{}):go()};
  const route=()=>{const id=location.hash.slice(1)||'home'; if(byId('pg-'+id)&&id!==shown)show(id)};
  addEventListener('hashchange',route);
  document.addEventListener('click',e=>{const a=e.target.closest('a'); if(!a)return; const h=a.getAttribute('href');
    if(h.endsWith('.pdf')){e.preventDefault(); save(h,a); return}
    if(h[0]!=='#'||!byId('pg-'+h.slice(1)))return; const id=h.slice(1);
    if(a.dataset.p)views.find(v=>v.root.contains(a)).put('pr',a.dataset.p);
    if(id===shown){e.preventDefault();views.forEach(v=>v.menu(false));scrollTo({top:0,behavior:calm?'auto':'smooth'})}});
  const save=async(h,a)=>{const word=a.textContent, d=await window.claude?.use?.('downloads').catch(()=>null);
    if(d)try{await d.save({filename:h,data:await (await fetch(h)).blob()});return}catch(e){if(e?.code==='declined'||/declin|cancel/i.test(e?.message||''))return}
    a.textContent='The download works on the live site'; setTimeout(()=>a.textContent=word,3500)};
  route();
}
}
