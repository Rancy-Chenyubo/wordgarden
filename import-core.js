(function(root){
 'use strict';
 const valid=w=>/^[a-z]{2,18}$/.test(w);
 const headers=new Set(['word','words','english','vocabulary','definition','meaning','translation','chinese','单词','英文','中文','中文释义','英文解释','英文释义']);
 function csv(text){
  const first=text.split(/\r?\n/).find(s=>s.trim())||'';
  const separator=first.includes('\t')?'\t':',';
  let field='',row=[],rows=[],quoted=false;
  const push=()=>{row.push(field.trim());if(row.some(Boolean))rows.push(row);row=[];field=''};
  for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted}else if(c===separator&&!quoted){row.push(field.trim());field=''}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;push()}else field+=c}
  if(quoted)throw Error('词表中有未闭合的引号，请检查后重试。');push();return rows;
 }
 function parse(text){
  const normalized=text.replace(/^\uFEFF/,'').replace(/\u00a0/g,' ').trim();
  if(!normalized)return {words:[],duplicates:0,skipped:0};
  return fromRows(csv(normalized));
 }
 function fromRows(rows){
  let duplicates=0,skipped=0,columnMap=null;const out=[],seen=new Map();
  const wordHeaders=['word','words','english','单词','英文','英文单词','词汇'];
  const zhHeaders=['zh','chinese','translation','中文','释义','中文释义','中文解释','meaning'];
  const enHeaders=['en','definition','english definition','英文提示','英文解释','英文释义'];
  function add(word,zh='',en=''){
   word=word.trim().toLowerCase();zh=String(zh||'').trim();en=String(en||'').trim();
   if(headers.has(word)||!valid(word)){skipped++;return}
   if(seen.has(word)){duplicates++;const old=seen.get(word);if(!old.zh)old.zh=zh;if(!old.en)old.en=en;return}
   const item={word,zh,en,selected:true,source:zh?'原词书':'待补全'};seen.set(word,item);out.push(item);
  }
  for(const raw of rows){
   const names=raw.map(v=>String(v??'').trim().toLowerCase());
   const wi=names.findIndex(n=>wordHeaders.includes(n)),zi=names.findIndex(n=>zhHeaders.includes(n)),ei=names.findIndex(n=>enHeaders.includes(n));
   if(wi>=0&&(zi>=0||ei>=0)){columnMap={wi,zi,ei};continue}
   if(columnMap){const {wi,zi,ei}=columnMap;const word=String(raw[wi]??'').trim().toLowerCase();if(valid(word)){add(word,zi>=0?raw[zi]:'',ei>=0?raw[ei]:'');continue}}
   const cols=raw.map(v=>String(v??'').trim()).filter(Boolean);if(!cols.length)continue;
   if(cols.some(c=>headers.has(c.toLowerCase()))&&cols.every(c=>headers.has(c.toLowerCase())||!c))continue;
   // Word / Chinese / English columns; blank Chinese cells do not shift English definitions.
   const rawCols=raw.map(v=>String(v??'').trim());
   if(/^\d+[.)、]?$/.test(rawCols[0])&&rawCols.length>1)rawCols.shift();
   const first=(rawCols[0]||'').replace(/^\s*(?:\d+[.)、]?\s*)/,'').toLowerCase();
   if(valid(first)&&rawCols.length>1&&rawCols.slice(1).some(c=>/[\u3400-\u9fff]/.test(c))){
    const zhIndex=rawCols.findIndex((c,i)=>i>0&&/[\u3400-\u9fff]/.test(c));
    add(first,rawCols[zhIndex],rawCols.slice(zhIndex+1).join(' '));continue;
   }
   if(valid(first)&&rawCols.length>=3&&rawCols[1]===''&&rawCols[2]){add(first,'',rawCols.slice(2).join(' '));continue}
   if(valid(first)&&rawCols.length>1&&rawCols.slice(1).some(c=>c.includes(' '))){add(first,'',rawCols.slice(1).join(' '));continue}
   for(let part of cols){
    part=part.replace(/^\s*(?:\d+[.)、]?\s*)/,'').trim();
    // A word followed by a Chinese meaning in a plain-text or document line.
    const match=part.match(/^([a-zA-Z]{2,18})\s*(?:\[[^\]]*\]|\/[^/]*\/)?\s*(?:[-—:：]\s*)?(?:[a-z]+\.\s*)?([\u3400-\u9fff].*)$/);
    if(match){add(match[1],match[2]);continue}
    if(/[\u3400-\u9fff]/.test(part)){skipped++;continue}
    const tokens=part.split(/[\s;；、，|]+/).filter(Boolean);
    for(const token of tokens)add(token.replace(/^[•·*]+|[.!?:]+$/g,''));
   }
  }
  return {words:out,duplicates,skipped};
 }
 function chooseDefinition(entries,word){
  const candidates=entries.flatMap(e=>(e.meanings||[]).flatMap(m=>(m.definitions||[]).slice(0,3).map((d,index)=>({text:d.definition,index})))).filter(d=>typeof d.text==='string');
  const score=({text:d,index})=>Math.abs(d.length-85)+index*8+(d.split(/\s+/).length<5?180:0)+(new RegExp(`\\b${word}(?:s|es|ed|ing)?\\b`,'i').test(d)?500:0)+(/obsolete|archaic|historical|dialect|technical|slang|ferrule|bristle|paintbrush/i.test(d)?300:0);
  return candidates.sort((a,b)=>score(a)-score(b))[0]?.text||'';
 }
 root.WordImport={parse,fromRows,valid,chooseDefinition};
 if(typeof module!=='undefined'&&module.exports)module.exports=root.WordImport;
})(typeof globalThis!=='undefined'?globalThis:this);
