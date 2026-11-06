(function(root){
 'use strict';
 function shuffled(words,random=Math.random){const out=[...words];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
 function reconcile(state,words){
  const all=[...new Set(words)],valid=new Set(all);state=state&&typeof state==='object'?state:{};
  const order=Array.isArray(state.order)?[...new Set(state.order.filter(w=>valid.has(w)))]:[];
  const known=new Set(order);order.push(...shuffled(all.filter(w=>!known.has(w))));
  const done=Array.isArray(state.done)?[...new Set(state.done.filter(w=>valid.has(w)))]:[];
  let session=state.session;
  if(!session||!Array.isArray(session.layout)||!session.layout.length||session.layout.length>20||!session.layout.every(p=>p&&valid.has(p.word)&&['across','down'].includes(p.d)&&Number.isInteger(p.r)&&p.r>=0&&p.r<100&&Number.isInteger(p.c)&&p.c>=0&&p.c<100)||new Set(session.layout.map(p=>p.word)).size!==session.layout.length)session=null;
  else session={layout:session.layout.map(p=>({word:p.word,r:p.r,c:p.c,d:p.d})),answers:session.answers&&typeof session.answers==='object'?session.answers:{},completed:session.completed===true};
  const review=Array.isArray(state.review)?[...new Set(state.review.filter(w=>valid.has(w)))]:[];
  if(session)session.reviewWords=Array.isArray(state.session.reviewWords)?state.session.reviewWords.filter(w=>session.layout.some(p=>p.word===w)):[];
  return {order,done,review,rounds:Number.isInteger(state.rounds)&&state.rounds>=0?state.rounds:0,session};
 }
 function batch(state,count){const done=new Set(state.done);return [...new Set([...(state.review||[]),...state.order.filter(w=>!done.has(w))])].slice(0,Math.max(1,Math.min(20,count)))}
 function toggleReview(state,word){if(!state.order.includes(word))return false;state.review=state.review||[];const i=state.review.indexOf(word);if(i>=0){state.review.splice(i,1);return false}state.review.push(word);return true}
 function mark(state,words){const done=new Set(state.done);words.forEach(w=>{if(state.order.includes(w))done.add(w)});state.done=[...done]}
 function reset(words){return reconcile(null,words)}
 root.BookProgress={shuffled,reconcile,batch,mark,reset,toggleReview};
 if(typeof module!=='undefined'&&module.exports)module.exports=root.BookProgress;
})(typeof globalThis!=='undefined'?globalThis:this);
