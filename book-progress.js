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
  return {order,done,rounds:Number.isInteger(state.rounds)&&state.rounds>=0?state.rounds:0,session};
 }
 function batch(state,count){const done=new Set(state.done);return state.order.filter(w=>!done.has(w)).slice(0,Math.max(1,Math.min(20,count)))}
 function mark(state,words){const done=new Set(state.done);words.forEach(w=>{if(state.order.includes(w))done.add(w)});state.done=[...done]}
 function reset(words){return reconcile(null,words)}
 root.BookProgress={shuffled,reconcile,batch,mark,reset};
 if(typeof module!=='undefined'&&module.exports)module.exports=root.BookProgress;
})(typeof globalThis!=='undefined'?globalThis:this);
