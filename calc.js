/* Money rules of the calculator, shared by the page (browser) and the tests (Node).
   All amounts are kept in Thai baht and converted only for display. */
(function(root){
  'use strict';
  // Units per 1 USD in March 2026: counts until a daily rate has arrived, and when none can be had
  const FIXED={THB:35.2,MXN:20.1};
  // The rate in use. A daily one also has `day` (its date) and `source`
  const FX={...FIXED};

  // Two public sources without a key; the second is asked when the first has no usable rate
  const SOURCES=[
    {name:'ธนาคารกลางยุโรป (Frankfurter)',home:'https://frankfurter.dev/',
      url:'https://api.frankfurter.dev/v2/rates?base=USD&quotes=THB,MXN&providers=ECB',
      read(list){
        const [thb,mxn]=['THB','MXN'].map(cur=>list.find(x=>x.quote===cur));
        return{THB:thb.rate,MXN:mxn.rate,day:thb.date<mxn.date?thb.date:mxn.date};
      }},
    {name:'Exchange Rate API',home:'https://www.exchangerate-api.com',
      url:'https://open.er-api.com/v6/latest/USD',
      read:j=>({THB:j.rates.THB,MXN:j.rates.MXN,day:new Date(j.time_last_update_unix*1000).toISOString().slice(0,10)})},
  ];
  // Less than half or more than double the fixed rate, or older than a week (the ECB rests up to five days): a mistake
  function usable(r,now){
    const near=cur=>typeof r[cur]==='number'&&r[cur]>FIXED[cur]/2&&r[cur]<FIXED[cur]*2;
    const age=(now-Date.parse(r.day))/864e5;
    return near('THB')&&near('MXN')&&age>-2&&age<=7;
  }
  // Puts the daily rate into FX; getJson(url) fetches. Without a usable answer FX stays as it is. True when it changed
  async function loadRate(getJson,now=Date.now()){
    for(const source of SOURCES){
      try{
        const r=source.read(await getJson(source.url));
        if(usable(r,now)){Object.assign(FX,r,{source});return true}
      }catch{/* the next source */}
    }
    return false;
  }
  function rateText(){
    const rate=`1 USD = ${FX.THB.toFixed(2)} ฿ / ${FX.MXN.toFixed(2)} MXN · `;
    if(!FX.day)return rate+'อัตราคงที่ มี.ค. 2026';
    const day=new Date(FX.day).toLocaleDateString('th-TH-u-ca-gregory',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
    return `${rate}อัตราวันที่ ${day}`;
  }

  function convert(thb,cur){
    if(cur==='USD')return thb/FX.THB;
    if(cur==='MXN')return thb/FX.THB*FX.MXN;
    return thb;
  }
  // Pesos and dollars share the $ sign, so both also carry the currency code
  function format(thb,cur){
    const n=Math.round(convert(thb,cur));
    const text=Math.abs(n).toLocaleString('en-US');
    return (n<0?'-':'')+(cur==='THB'?'฿':'$')+text+(cur==='THB'?'':' '+cur);
  }
  function clamp(value,min,max){return Math.min(Math.max(Number(value)||0,min),max)}
  function total(values,city){return Object.values(values).reduce((s,x)=>s+(x[city]||0),0)}
  // Which city is cheaper: 'BKK', 'CDMX' or null when they cost the same
  function compare(bkk,cdmx){
    const diff=Math.abs(cdmx-bkk),max=Math.max(bkk,cdmx);
    return{cheaper:diff===0?null:bkk<cdmx?'BKK':'CDMX',diff,pct:max>0?diff/max*100:0};
  }
  // Bar width in percent of the larger value; 0 when both are 0
  function share(value,max){return max>0?value/max*100:0}

  const api={FX,loadRate,rateText,convert,format,clamp,total,compare,share};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Calc=api;
})(typeof window!=='undefined'?window:globalThis);
