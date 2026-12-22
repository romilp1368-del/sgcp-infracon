/* Sums for quotes and invoices. Everything is worked out in whole paise, never in floating point, and the server checks the total again. */
const Money=(()=>{
const STATES={'01':'Jammu and Kashmir','02':'Himachal Pradesh','03':'Punjab','04':'Chandigarh','05':'Uttarakhand','06':'Haryana','07':'Delhi','08':'Rajasthan','09':'Uttar Pradesh','10':'Bihar','11':'Sikkim','12':'Arunachal Pradesh','13':'Nagaland','14':'Manipur','15':'Mizoram','16':'Tripura','17':'Meghalaya','18':'Assam','19':'West Bengal','20':'Jharkhand','21':'Odisha','22':'Chhattisgarh','23':'Madhya Pradesh','24':'Gujarat','26':'Dadra and Nagar Haveli and Daman and Diu','27':'Maharashtra','29':'Karnataka','30':'Goa','31':'Lakshadweep','32':'Kerala','33':'Tamil Nadu','34':'Puducherry','35':'Andaman and Nicobar Islands','36':'Telangana','37':'Andhra Pradesh','38':'Ladakh'};
const div=(a,b)=>(a*2n+b)/(b*2n); // divide and round half up
const scaled=(x,p)=>{const m=String(x??'').replace(/[,\s₹]/g,'').match(/^(\d*)(?:\.(\d*))?$/); if(!m||(!m[1]&&!m[2]))return null; const f=(m[2]||'').padEnd(p+1,'0'); return BigInt((m[1]||'0')+f.slice(0,p))+(f[p]>='5'?1n:0n)};
const clean=(x,p)=>{const v=scaled(x,p); return v===null?null:Number(v)/10**p};
function sum(lines,same){ // same = buyer's state is the company's state, so CGST + SGST; otherwise IGST
  const rates={},rows=[]; let sub=0n,tax=0n;
  for(const l of lines){const q=scaled(l.qty,3)??0n,r=scaled(l.rate,2)??0n,g=scaled(l.gst,2)??0n, amt=div(q*r,1000n), k=String(Number(g)/100), half=div(amt*g,20000n), full=div(amt*g,10000n), t=same?half*2n:full;
    const hk=(l.hsn||'')+'|'+k; (rates[hk]??={hsn:l.hsn||'',gst:k,amt:0n,tax:0n}); rates[hk].amt+=amt; rates[hk].tax+=t; sub+=amt; tax+=t; rows.push(amt)}
  const raw=sub+tax, total=div(raw,100n)*100n; return {rows,sub,tax,total,round:total-raw,rates:Object.values(rates),same}}
const inr=p=>{const n=p<0n, s=(n?-p:p).toString().padStart(3,'0'), r=s.slice(0,-2), h=r.length>3?r.slice(0,-3).replace(/\B(?=(\d\d)+$)/g,',')+','+r.slice(-3):r; return (n?'-':'')+h+'.'+s.slice(-2)};
const ONE='Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen'.split(' '),TEN='- - Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ');
const two=n=>n<20?ONE[n]:TEN[n/10|0]+(n%10?' '+ONE[n%10]:''), three=n=>(n>99?ONE[n/100|0]+' Hundred'+(n%100?' ':''):'')+(n%100||!n?two(n%100):'');
const whole=n=>{const o=[]; for(const [w,v] of [['Crore',10000000],['Lakh',100000],['Thousand',1000]])if(n>=v){const c=Math.floor(n/v);o.push((c>999?whole(c):three(c))+' '+w);n%=v} if(n||!o.length)o.push(three(n)); return o.join(' ')};
const words=p=>{const r=Number(p/100n),x=Number(p%100n); return 'Rupees '+whole(r)+(x?' and '+two(x)+' Paise':'')+' Only'};
// GSTIN: 15 characters, the last one is a check digit
const gstOk=g=>{if(!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g))return false; const C='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'; let s=0; for(let i=0;i<14;i++){const v=C.indexOf(g[i])*(i%2?2:1); s+=(v/36|0)+v%36} return C[(36-s%36)%36]===g[14]};
return {STATES,sum,inr,words,scaled,clean,gstOk,toNumber:p=>Number(p)/100};
})();
if(typeof module!=='undefined')module.exports=Money;
