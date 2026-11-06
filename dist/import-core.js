(function(root){
 'use strict';
 const valid=w=>/^[a-z]{2,18}$/.test(w);
 // Every cell is vocabulary input; no column is interpreted as a definition.
 function parse(text){return fromRows([[String(text??'').replace(/^\uFEFF/,'')]])}
 function fromRows(rows){
  const words=[],seen=new Set();let duplicates=0,skipped=0;
  for(const row of rows)for(const cell of row){
   const tokens=String(cell??'').match(/[a-zA-Z]+/g)||[];
   for(const raw of tokens){
    const word=raw.toLowerCase();
    if(!valid(word)){skipped++;continue}
    if(seen.has(word)){duplicates++;continue}
    seen.add(word);words.push({word,zh:'',en:'',selected:true,source:'待联网查询'});
   }
  }
  return {words,duplicates,skipped};
 }
 function chooseDefinition(entries,word){
  const candidates=entries.flatMap(e=>(e.meanings||[]).flatMap(m=>(m.definitions||[]).slice(0,3).map((d,index)=>({text:d.definition,index})))).filter(d=>typeof d.text==='string');
  const score=({text:d,index})=>Math.abs(d.length-85)+index*8+(d.split(/\s+/).length<5?180:0)+(new RegExp(`\\b${word}(?:s|es|ed|ing)?\\b`,'i').test(d)?500:0)+(/obsolete|archaic|historical|dialect|technical|slang|ferrule|bristle|paintbrush/i.test(d)?300:0);
  return candidates.sort((a,b)=>score(a)-score(b))[0]?.text||'';
 }
 root.WordImport={parse,fromRows,valid,chooseDefinition};
 if(typeof module!=='undefined'&&module.exports)module.exports=root.WordImport;
})(typeof globalThis!=='undefined'?globalThis:this);
