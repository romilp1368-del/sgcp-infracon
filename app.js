{
const LIVE=document.documentElement.hasAttribute('data-live'), calm=matchMedia('(prefers-reduced-motion:reduce)').matches, views=[];
if(LIVE&&location.hash==='#locations')location.replace('locations.html');   // the locations used to be part of the quote page

/* ---------- one of these runs for each language on the page ---------- */
function setup(root){
const gu=root.dataset.l==='gu', x=gu?'-gu':'', $=i=>document.getElementById(i+x), T=DATA.T[root.dataset.l], say=(k,o={})=>T[k].replace(/\{(\w+)\}/g,(_,n)=>o[n]);

/* phone menu */
const bar=$('top'), menu=on=>{bar.classList.toggle('open',on);$('burger').setAttribute('aria-expanded',on);document.body.style.overflow=on?'hidden':''};
$('burger').onclick=()=>menu(!bar.classList.contains('open')); addEventListener('keydown',e=>e.key==='Escape'&&bar.classList.contains('open')&&menu(false));
const view={root,gu,menu,draw(){},pick(){}}; views.push(view);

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
const rig=$('rig'); if(!rig)return;
const Z=DATA.Z, f=n=>+n.toFixed(1), css=getComputedStyle(root), [Y,LN,GR,TX,BG]=['--gold','--edge','--grid','--onband','--band'].map(n=>css.getPropertyValue(n).trim());
const cls=()=>root.querySelector('.cls :checked').value, row=()=>Z[$('size').value], light=()=>cls()==='NP2', wallOf=r=>light()?r[1]:r[4], one=()=>light()?row()[3]:row()[6], num=n=>n.toLocaleString('en-IN');
const heavy=kg=>kg>=1000?say('t',{x:kg>=1e5?num(Math.round(kg/1000)):kg>=1e4?f(kg/1000):(kg/1000).toFixed(2)}):say('kg',{x:Math.round(kg)});
let now=1200,wall=120,raf=0;
function worker(x,g,s){const p=(a,b)=>f(x+a*s)+' '+f(g-b*s);return `<g fill="${TX}"><path d="M${p(-150,0)}L${p(-128,830)}L${p(128,830)}L${p(150,0)}L${p(48,0)}L${p(0,640)}L${p(-48,0)}Z"/><path d="M${p(-222,800)}L${p(-196,1320)}Q${p(-186,1425)} ${p(-88,1435)}L${p(88,1435)}Q${p(186,1425)} ${p(196,1320)}L${p(222,800)}L${p(146,790)}L${p(128,1180)}L${p(128,790)}L${p(-128,790)}L${p(-128,1180)}L${p(-146,790)}Z"/><circle cx="${f(x)}" cy="${f(g-1540*s)}" r="${f(102*s)}"/></g><path d="M${p(-152,1572)}L${p(152,1572)}L${p(120,1598)}A${f(120*s)} ${f(108*s)} 0 0 0 ${p(-120,1598)}Z" fill="${Y}"/>`}
function draw(){
  const W=rig.clientWidth; if(!W)return; const small=W<560, s=Math.min(.182,(W-(small?70:150))/3790), g=Math.round(2760*s+14), H=g+22, X0=small?46:64, X1=W-1;
  const od=now+2*wall, r=od/2*s, ri=now/2*s, mx=X0+(small?40:66)+96*s, ex0=Math.min(r*.62+26,150), room0=mx+260*s+16, cx=Math.max(room0+r,(room0+X1-ex0)/2+(small?0:10)), cy=g-r, topY=g-od*s, ex=Math.max(10,Math.min(ex0,X1-cx-r-3)), ey=-ex*.06;
  let marks='',grid='';
  for(let m=0;m<=27;m++){const y=f(g-m*100*s), big=m%5===0; if(big){grid+=`<path d="M${X0} ${y}H${X1}" stroke="${GR}"/>`; marks+=`<text x="${X0-14}" y="${y+5}" text-anchor="end" fill="${TX}" font-size="${small?13:15}">${m/10}${small?'':T.m}</text>`} marks+=`<path d="M${X0-(big?10:5)} ${y}H${X0}" stroke="${LN}" stroke-width="${big?1.6:1}"/>`}
  const k=Math.atan2(ex,-ey), nx=Math.cos(k), ny=Math.sin(k), a=[cx+r*nx,cy+r*ny], b=[cx-r*nx,cy-r*ny];
  const mid=(r+ri)/2,n=Math.max(12,Math.round(now/70));let bars='';if(r-ri>5)for(let i=0;i<n;i++){const q=i/n*6.2832;bars+=`<circle cx="${f(cx+mid*Math.cos(q))}" cy="${f(cy+mid*Math.sin(q))}" r="${f(Math.min(2.4,(r-ri)*.14))}" fill="#9b5a35"/>`}
  const lab=say('tall',{x:(od/1000).toFixed(2)}), tw=lab.length*(small?6.6:7.6), lx=Math.min(X1-tw-4,Math.max(room0,cx-r)), ly=topY-10<16?topY+18:topY-10;
  rig.setAttribute('viewBox',`0 0 ${W} ${H}`); rig.style.fontFamily=css.getPropertyValue('--sans');
  rig.innerHTML=`<defs><linearGradient id="cb${x}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f2ee"/><stop offset=".5" stop-color="#cfccc4"/><stop offset="1" stop-color="#8f8c84"/></linearGradient><radialGradient id="ci${x}" cx=".62" cy=".44" r=".62"><stop offset="0" stop-color="#141617"/><stop offset=".7" stop-color="#3d4042"/><stop offset="1" stop-color="#7a807e"/></radialGradient><linearGradient id="cf${x}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfaf7"/><stop offset="1" stop-color="#c9c6be"/></linearGradient></defs>
  ${grid}<path d="M${X0} ${g}H${X1}" stroke="${TX}" stroke-width="1.6"/><path d="M${X0} ${f(g-2700*s)}V${g}" stroke="${LN}" stroke-width="1.6"/>${marks}
  <ellipse cx="${f(cx+ex*.5)}" cy="${g+3}" rx="${f(r*.7+ex*.55)}" ry="${f(4+r*.04)}" fill="#000" opacity=".28"/>${worker(mx,g,s)}
  <path d="M${f(a[0])} ${f(a[1])}l${f(ex)} ${f(ey)}A${f(r)} ${f(r)} 0 0 0 ${f(b[0]+ex)} ${f(b[1]+ey)}L${f(b[0])} ${f(b[1])}Z" fill="url(#cb${x})"/>
  <circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#cf${x})"/>${bars}<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(ri)}" fill="url(#ci${x})"/>
  ${ri>20?`<path d="M${f(cx-ri+3)} ${f(cy)}H${f(cx+ri-3)}m-7 -4.5l7 4.5l-7 4.5M${f(cx-ri+10)} ${f(cy-4.5)}l-7 4.5l7 4.5" stroke="#fff" stroke-width="1.3" fill="none"/>`:''}
  <path d="M${X0} ${f(topY)}H${f(cx)}" stroke="${Y}" stroke-width="1.5" stroke-dasharray="5 4"/><circle cx="${X0}" cy="${f(topY)}" r="5" fill="${Y}"/>
  <rect x="${f(lx-6)}" y="${f(ly-15)}" width="${f(tw+12)}" height="21" fill="${BG}" opacity=".82"/><text x="${f(lx)}" y="${f(ly)}" fill="${TX}" font-size="${small?13:15}" font-weight="600">${lab}</text>`;
}
view.draw=draw;
let want='NP3'; const radios=[...root.querySelectorAll('.cls input')], fit=()=>{const r=row(), has=c=>c==='NP2'?r[1]:r[4]; const c=has(want)?want:has('NP3')?'NP3':'NP2'; for(const q of radios){q.disabled=!has(q.value);q.checked=q.value===c}};   // only the classes made in this size can be chosen
const size=()=>`${row()[0]} mm ${cls()}`;
function order(){const len=+$('len').value.replace(/[^\d.]/g,'')||0, n=Math.ceil(len/DATA.LEN-1e-9);
  if(light()){$('c1').textContent=len?num(len)+T.m:''; $('c2').textContent=len?say('confirm'):''; view.order=len?size()+', '+num(len)+T.m:size()}   // the length of an NP2 pipe is not on the size sheet
  else{$('c1').textContent=len?say(n===1?'one':'pipes',{n:num(n)}):''; $('c2').textContent=len?say('total',{x:heavy(n*one())}):''; view.order=len?say('order',{size:size(),len:num(len),n:num(n)}):size()}
  if(LIVE)$('ask').href='contact.html?size='+encodeURIComponent(view.order)}
function upd(jump){
  const r=row(),d=r[0],w=wallOf(r),c=cls(),load=c==='NP2'?r[2]:c==='NP3'?r[5]:r[7]; $('w').textContent=say(c==='NP2'?'w1':'w2');
  $('mm').firstChild.data=d; $('size').setAttribute('aria-valuetext',d+' mm');
  $('s1').textContent=w+' mm'; $('s2').textContent=heavy(one()); $('s3').textContent=load?load.toFixed(0)+' kN/m':say('over',{x:r[5].toFixed(0)+' kN/m'});
  $('ask').textContent=say('ask',{x:size()}); order();
  cancelAnimationFrame(raf); if(jump||calm||document.hidden){now=d;wall=w;return draw()}
  const d0=now,w0=wall,t0=performance.now();(function step(t){const k=Math.min(1,Math.max(0,(t-t0)/320)),e=1-(1-k)**3;now=d0+(d-d0)*e;wall=w0+(w-w0)*e;draw();if(k<1)raf=requestAnimationFrame(step)})(t0);
}
$('size').addEventListener('input',()=>{fit();upd()}); radios.forEach(r=>r.addEventListener('change',()=>{want=r.value;upd()})); fit(); $('len').addEventListener('input',order);
let lastW=0; view.ro=new ResizeObserver(()=>{if(rig.clientWidth&&rig.clientWidth!==lastW){lastW=rig.clientWidth;draw()}}); view.ro.observe(rig); upd(true);
if(!LIVE)$('ask').addEventListener('click',()=>view.put('sz',view.order));
}
document.querySelectorAll('.L').forEach(setup);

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
    document.startViewTransition&&!calm&&!document.hidden?document.startViewTransition(go):go()};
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
