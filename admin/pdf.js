/* Turns a quote or invoice into an A4 PDF. */
const Pdf=(()=>{
const TITLES={quote:'Quotation',proforma:'Proforma invoice',invoice:'Tax invoice'}, load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('The PDF maker did not load. Check the internet and try again.'));document.head.append(s)});
let ready; const start=()=>ready??=load('vendor/pdfmake.min.js').then(()=>load('vendor/pdf-fonts.js')).catch(e=>{ready=null;throw e});
const day=d=>new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
const PRINTABLE=/^[\u0000-\u024f\u2010-\u2026\u20b9]*$/;
function unprintable(doc){return ![...doc.lines.map(l=>l.name),...Object.values(doc.party||{}),doc.ship_to,doc.notes,doc.ref,doc.vehicle].every(x=>PRINTABLE.test(String(x??'')))}
async function make(doc,settings,copies=['']){
  await start(); const c=doc.company||settings, p=doc.party||{}, same=doc.supply_state===(c.state||'24'), m=Money.sum(doc.lines,same), inv=doc.type==='invoice', R=x=>Money.inr(x), G='#c99c40', soft='#5d6165', line='#d9d7d2';
  const st=k=>(Money.STATES[k]||'')+' ('+k+')', small=(t,o={})=>({text:t,color:soft,fontSize:8.5,...o}), kv=rows=>({layout:'noBorders',table:{widths:['auto','*'],body:rows.filter(r=>r[1]).map(r=>[small(r[0],{margin:[0,1,6,1]}),{text:r[1],margin:[0,1,0,1]}])}});
  const right=t=>({text:t,alignment:'right'}), H=t=>({text:t,bold:true,fontSize:8.5,color:soft}), HR=t=>({...H(t),alignment:'right'});
  const party=[H(inv?'Bill to':'To'),{text:p.name||'',bold:true,fontSize:11,margin:[0,2,0,1]},p.address||'',p.gstin?'GSTIN '+p.gstin:(inv?'Unregistered':''),p.state?'State '+st(p.state):'',p.contact||p.phone?[p.contact,p.phone].filter(Boolean).join(', '):''].filter(Boolean);
  if(doc.ship_to)party.push({...H('Deliver to'),margin:[0,8,0,2]},doc.ship_to);
  const due=c.einvoice&&inv&&p.gstin&&!doc.irn;
  const one=(copy,i)=>[
    {columns:[{width:'*',stack:[{text:c.name||'',font:'Serif',fontSize:15.5,margin:[0,0,0,4]},small(c.address||''),small([c.phone,c.email].filter(Boolean).join('   ')),{text:[c.gstin?'GSTIN '+c.gstin:'',c.pan?'PAN '+c.pan:''].filter(Boolean).join('   '),margin:[0,3,0,0]}]},{width:128,stack:[{text:TITLES[doc.type],font:'Serif',fontSize:16,alignment:'right'},copy?small(copy,{alignment:'right'}):'']}],columnGap:20,pageBreak:i?'before':undefined},
    {canvas:[{type:'line',x1:0,y1:0,x2:523,y2:0,lineWidth:1.6,lineColor:G}],margin:[0,12,0,12]},
    {columns:[{width:'*',stack:party},{width:215,stack:[kv([['Number',doc.number||'Draft'],['Date',day(doc.doc_date)],['Place of supply',st(doc.supply_state)],['Your reference',doc.ref],['Vehicle',doc.vehicle],['Reverse charge',inv?'No':''],['IRN',doc.irn?doc.irn.match(/.{1,32}/g).join('\n'):'']])]}],columnGap:20,margin:[0,0,0,14]},
    {table:{headerRows:1,dontBreakRows:true,widths:[16,'*',46,42,34,62,28,76],body:[[H('#'),H('Description'),H('HSN'),HR('Quantity'),H('Unit'),HR('Rate'),HR('GST'),HR('Amount')],...doc.lines.map((l,j)=>[String(j+1),l.name,l.hsn||'',right(Number(l.qty).toLocaleString('en-IN',{maximumFractionDigits:3})),l.unit||'',right(R(Money.scaled(l.rate,2)??0n)),right(Number(l.gst)+'%'),right(R(m.rows[j]))])]},
      layout:{hLineWidth:(i,n)=>i===0?0:(i===1||i===n.table.body.length)?.9:.5,vLineWidth:()=>0,hLineColor:i=>i===1?'#17191b':line,paddingTop:()=>5,paddingBottom:()=>5,paddingLeft:i=>i?4:0,paddingRight:i=>i===7?0:4}},
    {columns:[{width:'*',stack:[{...H('Amount in words'),margin:[0,0,0,2]},Money.words(m.total),...(inv?[{margin:[0,12,0,0],table:{headerRows:1,widths:['*','auto','auto','auto'],body:[[H('HSN'),HR('GST'),HR('Taxable'),HR('Tax')],...m.rates.map(r=>[r.hsn,right(r.gst+'%'),right(R(r.amt)),right(R(r.tax))])]},layout:{hLineWidth:(i,n)=>i&&i<n.table.body.length?.5:0,vLineWidth:()=>0,hLineColor:()=>line,paddingLeft:()=>0}}]:[])]},
      {width:215,table:{widths:['*','auto'],body:[['Amount before GST',right(R(m.sub))],...(same?[['CGST',right(R(m.tax/2n))],['SGST',right(R(m.tax/2n))]]:[['IGST',right(R(m.tax))]]),...(m.round?[['Round off',right(R(m.round))]]:[]),[{text:'Total',font:'Serif',fontSize:14},{text:'₹ '+R(m.total),alignment:'right',bold:true,fontSize:13}]]},layout:{hLineWidth:(i,n)=>i===n.table.body.length-1?.9:0,vLineWidth:()=>0,paddingLeft:()=>0,paddingRight:()=>0,paddingTop:()=>3,paddingBottom:()=>3}}],columnGap:28,margin:[0,12,0,0],unbreakable:true},
    {unbreakable:true,margin:[0,20,0,0],columns:[{width:'*',stack:[...(c.bank?[H('Bank details'),{text:c.bank,margin:[0,2,0,8]}]:[]),...(doc.notes?[H(inv?'Terms':'Terms and notes'),{text:doc.notes,margin:[0,2,0,0]}]:[])]},{width:215,stack:[{text:'For '+(c.name||''),alignment:'right',margin:[0,0,0,38]},{text:'Authorised signatory',alignment:'right',color:soft}]}],columnGap:28},
    ...(due?[{text:'The government e-invoice number (IRN) has not been added yet.',color:'#a3241a',fontSize:8.5,margin:[0,12,0,0]}]:[])];
  const mark=doc.status==='cancelled'?'CANCELLED':doc.status==='issued'?null:'DRAFT';
  const def={info:{title:(doc.number||TITLES[doc.type]+' draft')+', '+(p.name||''),author:c.name},pageSize:'A4',pageMargins:[36,36,36,44],defaultStyle:{font:'Hind',fontSize:9.5,lineHeight:1.12,color:'#1b1d1f'},watermark:mark?{text:mark,color:'#1b1d1f',opacity:.07,bold:true}:undefined,
    footer:(a,b)=>({margin:[36,12,36,0],columns:[small(doc.number||'Draft'),small(b>1?`Page ${a} of ${b}`:'',{alignment:'right'})]}),content:copies.flatMap(one)};
  return new Promise((ok,no)=>{try{pdfMake.createPdf(def,null,{Hind:{normal:'hind.ttf',bold:'hind-b.ttf',italics:'hind.ttf',bolditalics:'hind-b.ttf'},Serif:{normal:'serif.ttf',bold:'serif.ttf',italics:'serif.ttf',bolditalics:'serif.ttf'}},window.PDF_FONTS).getBlob(ok)}catch(e){no(e)}})}
return {make,TITLES,day,unprintable,file:d=>(d.number||TITLES[d.type]+' draft').replace(/\//g,'-')+' '+(d.party?.name||'').replace(/[^\w .&-]/g,'').trim().slice(0,60)+'.pdf'};
})();
