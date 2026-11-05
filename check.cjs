const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('dist/app.js','utf8');
const context={};vm.createContext(context);
vm.runInContext(src.slice(src.indexOf('const demo='),src.indexOf('let books='))+src.slice(src.indexOf('const key='),src.indexOf('function renderPuzzle('))+';this.build=build;this.words=demo;',context);
for(let t=0;t<80;t++){
 const placements=context.build(context.words.slice(0,8+t%17)),cells=new Map();
 assert(placements.length>1);
 for(const p of placements){for(let i=0;i<p.word.length;i++){const r=p.r+(p.d==='down'?i:0),c=p.c+(p.d==='across'?i:0),k=`${r},${c}`;if(cells.has(k)){assert.equal(cells.get(k).ch,p.word[i]);assert(!cells.get(k).dirs.includes(p.d));cells.get(k).dirs.push(p.d)}else cells.set(k,{ch:p.word[i],dirs:[p.d]})}}
 for(const p of placements){const dr=p.d==='down'?1:0,dc=1-dr;assert(!cells.has(`${p.r-dr},${p.c-dc}`));assert(!cells.has(`${p.r+dr*p.word.length},${p.c+dc*p.word.length}`));for(let i=0;i<p.word.length;i++){const r=p.r+dr*i,c=p.c+dc*i;if(cells.get(`${r},${c}`).dirs.length===1){assert(!cells.has(`${r+dc},${c+dr}`));assert(!cells.has(`${r-dc},${c-dr}`))}}}
}
vm.runInContext(src.slice(src.indexOf('function parseCSV('),src.indexOf("$('#file').onchange"))+';this.parseCSV=parseCSV;',context);
assert.equal(context.parseCSV('apple,"苹果,水果",fruit')[0][1],'苹果,水果');assert.equal(context.parseCSV('apple\t苹果\tfruit')[0][2],'fruit');assert.throws(()=>context.parseCSV('apple,"open'));
console.log('80 generated puzzles passed: matching crossings, no overlaps or touching words; CSV quoting and TSV passed.');
