const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('dist/app.js','utf8');
let moves=0,keys=0;
const context={paint(){},update(){},focusCell(){},move(){moves++},keyboard(){keys++},checked:false};
vm.createContext(context);vm.runInContext(src.slice(src.indexOf('function bindCellInput('),src.indexOf('function cellsOf('))+';this.bind=bindCellInput;',context);
function cell(){const handlers={};const input={value:'',addEventListener(name,fn){handlers[name]=fn}};context.bind(input,'0,0');return {input,fire(name,e={}){handlers[name](e)}}}
const a=cell();a.input.value='a';a.fire('input');assert.equal(a.input.value,'A');assert.equal(moves,1);
let prevented=false;a.fire('keydown',{key:'a',repeat:true,preventDefault(){prevented=true}});assert(prevented);assert.equal(keys,0);
const b=cell();b.fire('compositionstart');b.input.value='b';b.fire('input',{isComposing:true});assert.equal(moves,1);b.fire('keydown',{key:'Enter',isComposing:true});assert.equal(keys,0);b.fire('compositionend');assert.equal(b.input.value,'B');assert.equal(moves,2);b.fire('input');assert.equal(moves,2);
b.input.value='ab';b.fire('input');assert.equal(b.input.value,'B');assert.equal(moves,3);
console.log('Input regression passed: one edit, repeat prevention, IME commit once, one character per cell.');
