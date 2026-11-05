'use strict';
let progressData={books:{},selectedBook:null,count:'12',difficulty:'easy'},currentBookId=null,restoringRound=false;
try{const saved=JSON.parse(localStorage.getItem('wordgarden-progress-v1')||'null');if(saved&&typeof saved==='object'&&saved.books&&typeof saved.books==='object')progressData={...progressData,...saved}}catch{}
$('#bookInfo').insertAdjacentHTML('afterend',`<div id="bookStats"><div class="stats-main"><b id="bookDone">0</b><span id="bookTotal"></span></div><progress id="bookMeter" value="0" max="1" aria-label="词书完成进度"></progress><p id="bookRemaining"></p><small>正确完成一次即计入，重复不累加</small></div><p id="storageNotice" role="status" hidden></p>`);
$('#generate').insertAdjacentHTML('afterend','<button id="restartBook" class="quiet restart-book">↺ 重新打乱并从头练习</button>');
$('#status').insertAdjacentHTML('beforebegin','<div id="roundMessage" role="status"></div>');
function persistProgress(){
 try{localStorage.setItem('wordgarden-progress-v1',JSON.stringify(progressData));$('#storageNotice').hidden=true;return true}catch{$('#storageNotice').hidden=false;$('#storageNotice').textContent='浏览器存储不可用，当前进度仅在本次打开期间保留。';return false}
}
function ensureBookIds(){
 let changed=false;const used=new Set();books.forEach((b,i)=>{if(!b.id||used.has(b.id)){b.id=i===0?'wordgarden-demo':crypto.randomUUID();changed=true}used.add(b.id)});
 if(changed){try{localStorage.setItem('wordgarden-books',JSON.stringify(books.slice(1)))}catch{$('#storageNotice').hidden=false;$('#storageNotice').textContent='词书信息暂时无法保存，请检查浏览器存储空间。'}}
}
const currentBook=()=>books[+$('#book').value];
function bookState(){const b=currentBook();if(!progressData.books[b.id])progressData.books[b.id]=BookProgress.reset(b.words.map(w=>w.word));return progressData.books[b.id]}
bookInfo=function(){
 ensureBookIds();const b=currentBook();if(!b)return;const state=bookState(),done=state.done.length,total=b.words.length;
 $('#bookInfo').textContent=`共 ${total} 个单词 · 已打乱，按组依次练习`;
 $('#bookDone').textContent=done;$('#bookTotal').textContent=` / ${total} 个已练`;
 $('#bookMeter').max=Math.max(1,total);$('#bookMeter').value=done;
 $('#bookRemaining').textContent=`还有 ${Math.max(0,total-done)} 个未练 · 已完成 ${state.rounds} 组`;
};
function buildFullBatch(words){
 let todo=[...words],layout=[],offset=0,groups=0;
 while(todo.length){const group=build(todo),minR=Math.min(...group.map(p=>p.r)),minC=Math.min(...group.map(p=>p.c));
  group.forEach(p=>layout.push({...p,r:p.r-minR+offset,c:p.c-minC}));
  const last=Math.max(...group.map(p=>p.r-minR+(p.d==='down'?p.word.length:1)));offset+=last+2;
  const used=new Set(group.map(p=>p.word));todo=todo.filter(w=>!used.has(w.word));groups++;
 }
 return {layout,groups};
}
function showRoundState(){
 const b=currentBook(),state=bookState(),complete=!!state.session?.completed,finished=state.done.length===b.words.length;
 $('#generate').disabled=!!state.session&&(!complete||finished);
 $('#generate').textContent=finished?'整本词书已完成 ✓':complete?`继续下一组 →`:'完成本组后继续 →';
 if(finished)$('#roundMessage').textContent=`✦ 整本完成！${b.words.length} 个单词都练过了，可以切换词书或重新练习。`;
 else if(complete)$('#roundMessage').textContent=`本组已完成 · 整本进度 ${state.done.length} / ${b.words.length}，可以继续下一组。`;
 else $('#roundMessage').textContent=`第 ${state.rounds+1} 组 · 本组 ${placements.length} 个词 · 完成后继续下一组`;
}
function recordProgress(){
 if(restoringRound||!currentBookId||currentBook()?.id!==currentBookId)return;
 const state=bookState();if(!state.session)return;
 const solved=placements.filter(p=>cellsOf(p).every(k=>inputs.get(k).value.toLowerCase()===grid.get(k))).map(p=>p.word);
 BookProgress.mark(state,solved);
 if(solved.length===placements.length&&!state.session.completed){state.session.completed=true;state.rounds++}
 state.session.answers=Object.fromEntries([...inputs].map(([k,i])=>[k,i.value]).filter(([,value])=>value));
 persistProgress();bookInfo();showRoundState();
}
function loadRound(layout,answers={}){
 restoringRound=true;try{renderPuzzle(layout,layout);for(const[k,value]of Object.entries(answers))if(inputs.has(k)&&typeof value==='string'&&/^[a-z]$/i.test(value))inputs.get(k).value=value.toUpperCase();paint();update()}finally{restoringRound=false}
 recordProgress();
}
function resumeBook(){
 ensureBookIds();const b=currentBook();currentBookId=b.id;progressData.selectedBook=b.id;progressData.difficulty=$('#difficulty').value;
 progressData.books[b.id]=BookProgress.reconcile(progressData.books[b.id],b.words.map(w=>w.word));
 const state=bookState();bookInfo();
 if(state.session){const words=new Map(b.words.map(w=>[w.word,w]));loadRound(state.session.layout.map(p=>({...words.get(p.word),...p})),state.session.answers);$('#status').textContent='已恢复这本词书的本局填写进度。'}else generate();
 persistProgress();
}
function generate(){
 ensureBookIds();const b=currentBook();
 if(b.id!==currentBookId){resumeBook();return}
 const state=bookState();if(state.session&&!state.session.completed){$('#status').textContent='先完成当前这一组，再继续下一组。';return}
 const names=BookProgress.batch(state,+$('#count').value),byWord=new Map(b.words.map(w=>[w.word,w]));
 if(!names.length){showRoundState();return}
 const {layout,groups}=buildFullBatch(names.map(w=>byWord.get(w)));
 state.session={layout:layout.map(({word,r,c,d})=>({word,r,c,d})),answers:{},completed:false};
 loadRound(layout);$('#status').textContent=groups>1?'本组单词已全部排入；无法交叉的词放在独立小块里。':'按打乱后的词书顺序开始这一组吧。';
 if($('#difficulty').value==='hard'&&layout.some(p=>!p.en))$('#status').textContent+=' 缺少英文释义的词使用中文提示。';
}
$('#generate').onclick=generate;
$('#book').onchange=resumeBook;
$('#count').onchange=()=>{progressData.count=$('#count').value;persistProgress();$('#status').textContent='单词数量将在下一组生效，当前组保持不变。'};
$('#difficulty').onchange=()=>{progressData.difficulty=$('#difficulty').value;persistProgress();renderClues();paint();$('#bankWrap').hidden=$('#difficulty').value!=='easy';$('#status').textContent=$('#difficulty').value==='hard'?'已切换英文提示；缺少英文释义的词仍显示中文。':'提示难度已切换，填写进度保持不变。'};
$('#restartBook').onclick=()=>{const b=currentBook();if(!confirm(`重新打乱“${b.name}”并从头练习？这本词书的已练统计和当前局会清零，其他词书不受影响。`))return;progressData.books[b.id]=BookProgress.reset(b.words.map(w=>w.word));resumeBook()};
ensureBookIds();refreshBooks();
const initial=books.findIndex(b=>b.id===progressData.selectedBook);$('#book').value=initial>=0?initial:0;
if([...$('#count').options].some(o=>o.value===progressData.count))$('#count').value=progressData.count;
if(['easy','normal','hard'].includes(progressData.difficulty))$('#difficulty').value=progressData.difficulty;
resumeBook();
