/* Money rules of the calculator, shared by the page (browser) and the tests (Node).
   All amounts are kept in Thai baht and converted only for display. */
(function(root){
  'use strict';
  // Units per 1 USD, March 2026
  const FX={THB:35.2,MXN:20.1};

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

  const api={FX,convert,format,clamp,total,compare,share};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Calc=api;
})(typeof window!=='undefined'?window:globalThis);
