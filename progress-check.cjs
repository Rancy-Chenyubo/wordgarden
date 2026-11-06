const assert=require('assert'),P=require('./dist/book-progress.js');
const words=Array.from({length:307},(_,i)=>`word${i}`);let state=P.reset(words);const original=[...state.order];let seen=[];
for(let i=0;i<26;i++){const round=P.batch(state,12);assert(round.length<=12);assert(round.every(w=>!seen.includes(w)));seen.push(...round);P.mark(state,round);state=P.reconcile(JSON.parse(JSON.stringify(state)),words);assert.deepEqual(state.order,original)}
assert.equal(seen.length,307);assert.equal(state.done.length,307);assert.equal(P.batch(state,12).length,0);
P.mark(state,[words[0],words[0]]);assert.equal(state.done.length,307);
const other=P.reset(['apple','water','star']);assert.equal(other.done.length,0);assert.equal(state.done.length,307);
const partial=P.reset(['apple','water','star']);P.mark(partial,[partial.order[0]]);partial.session={layout:[{word:'apple',r:0,c:0,d:'across'}],answers:{'0,0':'A'},completed:false};const restored=P.reconcile(JSON.parse(JSON.stringify(partial)),['apple','water','star']);assert.equal(restored.session.answers['0,0'],'A');assert.equal(restored.done.length,1);assert.equal(P.batch(restored,2).length,2);
assert.equal(P.reconcile({session:{layout:[{word:'bad',r:0,c:0,d:'across'}]}},['apple']).session,null);
const reset=P.reset(words);assert.equal(reset.done.length,0);assert.equal(reset.order.length,307);
console.log('Progress passed: 307 words in 26 batches without repeats, final partial batch, unique counts, persistence, independent books and reset.');
const fs=require('fs'),vm=require('vm'),source=fs.readFileSync('dist/app.js','utf8'),ui=fs.readFileSync('dist/progress.js','utf8');const context={};vm.createContext(context);
vm.runInContext(source.slice(source.indexOf('const key='),source.indexOf('function renderPuzzle('))+ui.slice(ui.indexOf('function buildFullBatch('),ui.indexOf('function showRoundState('))+';this.batchLayout=buildFullBatch;',context);
const isolated=['zzz','xxx','yyy','qqq'].map(word=>({word,zh:word,en:''}));const built=context.batchLayout(isolated);assert.equal(built.layout.length,4);assert.equal(built.groups,4);assert.equal(context.batchLayout(isolated.slice(0,1)).layout.length,1);
console.log('Disconnected words and final single-word rounds retain every selected word.');
const reviewState=P.reconcile({order:['apple','water','star'],done:['apple','water'],session:null},['apple','water','star']);
assert.deepEqual(reviewState.review,[]);assert(P.toggleReview(reviewState,'apple'));assert.deepEqual(P.batch(reviewState,2),['apple','star']);assert.equal(reviewState.done.length,2);assert(!P.toggleReview(reviewState,'apple'));assert.deepEqual(P.batch(reviewState,2),['star']);assert(!P.toggleReview(reviewState,'invalid'));
P.toggleReview(reviewState,'water');const savedReview=P.reconcile(JSON.parse(JSON.stringify(reviewState)),['apple','water','star']);assert.deepEqual(savedReview.review,['water']);P.mark(savedReview,['water']);assert.equal(savedReview.done.length,2);
const replay=P.reconcile({order:['apple'],done:['apple'],review:['apple','apple','invalid'],session:{layout:[{word:'apple',r:0,c:0,d:'across'}],answers:{},completed:false,reviewWords:['apple']}},['apple']);assert.deepEqual(replay.review,['apple']);assert.deepEqual(replay.session.reviewWords,['apple']);assert.deepEqual(P.batch(replay,5),['apple']);assert.deepEqual(P.reset(['apple']).review,[]);
console.log('Review passed: user selection/removal, priority, persistence, legacy migration, unique counts, invalid words and review rounds.');
