(function(root){
 const shards=new Map();
 async function lookup(word,signal){
  if(!/^[a-z]{2,18}$/.test(word))return null;
  if(signal?.aborted)throw new DOMException('Aborted','AbortError');
  const letter=word[0];
  if(!shards.has(letter))shards.set(letter,(async()=>{
   const timeout=new AbortController(),timer=setTimeout(()=>timeout.abort(),20000);
   try{const r=await fetch(`dictionary/${letter}.json`,{signal:timeout.signal});if(!r.ok)throw Error('备用词库暂不可用');return await r.json()}
   catch(e){shards.delete(letter);throw e}finally{clearTimeout(timer)}
  })());
  const data=await shards.get(letter);if(signal?.aborted)throw new DOMException('Aborted','AbortError');
  const entry=Object.hasOwn(data,word)?data[word]:null;
  return entry?{zh:entry[0],en:entry[1],source:'ECDICT 在线双解词库'}:null;
 }
 root.WordDictionary={lookup};
})(globalThis);
