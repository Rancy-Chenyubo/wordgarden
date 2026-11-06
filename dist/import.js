'use strict';
// Documents stay local. Only explicit lookup sends selected words to public dictionary services.
(()=>{
 const dialog=$('#importDialog');
 dialog.innerHTML=`<form method="dialog"><button class="close" aria-label="关闭">×</button></form>
 <div class="eyebrow">YOUR WORDS, ANY FORMAT</div><h2>带上单词就好。</h2>
 <p class="muted">只粘贴英文也可以，一行一个，或用空格、逗号分隔。每一列、每个单元格都按单词拆分，不再识别原材料里的释义。</p>
 <label class="file">选择词书文件 <small>Excel · Word · PDF · 文本</small><input id="file" type="file" accept=".xlsx,.xls,.docx,.pdf,.csv,.tsv,.txt"></label>
 <p class="muted">支持 .xlsx / .xls、.docx、文字版 PDF 和 CSV / TSV / TXT（最多 10 MB，每本最多 10,000 词）。旧版 .doc 请另存为 .docx；扫描版 PDF 暂不支持。</p>
 <label for="bookName">词书名称</label><input id="bookName" placeholder="给词书起个名字" maxlength="40">
 <textarea id="paste" rows="5" aria-label="粘贴单词或词表" placeholder="apple\ngarden\njourney\n\n也可以粘贴：apple 苹果"></textarea>
 <div class="import-actions"><button id="extract" class="primary">识别单词并预览 →</button><button id="sample" class="quiet">下载示例词表</button></div>
 <p id="importStatus" role="status" aria-live="polite"></p>
 <section id="review" hidden><div class="review-top"><h3>确认你的词表</h3><span id="selectionCount" class="pill"></span></div>
 <p class="muted">所有单词统一查询中英文释义，不沿用材料里的解释。英文标题和句子也会拆成单词，请取消不需要的词。</p>
 <div class="lookup-note">优先查询本站提供的 <a href="https://github.com/skywind3000/ECDICT" target="_blank" rel="noopener">ECDICT 在线双解词库</a>。缺失项才发送给 <a href="https://dictionaryapi.dev/" target="_blank" rel="noopener">Free Dictionary API</a> 或 <a href="https://mymemory.translated.net/" target="_blank" rel="noopener">MyMemory</a>，必要时翻译英文释义。原文件不会上传。可随时停止，重试只查询未完成项。自动释义请核对；免费服务可能限流。</div>
 <div class="import-actions"><button id="lookup">✦ 联网补全全部所选单词</button><button id="cancelLookup" hidden>停止补全</button><label class="selectAll"><input id="selectAll" type="checkbox" checked> 全选</label></div>
 <div class="import-actions"><label><input id="missingOnly" type="checkbox"> 只看缺中文的词</label><button id="deselectMissing" class="quiet">取消勾选缺中文的词</button></div><div class="review-scroll"><table class="review-table"><thead><tr><th>使用</th><th>英文单词</th><th>中文释义</th><th>英文提示（可选）</th><th>来源 / 状态</th></tr></thead><tbody id="reviewRows"></tbody></table></div>
 <div class="import-actions"><button id="prevPage">← 上一页</button><span id="pageInfo" class="muted"></span><button id="nextPage">下一页 →</button></div><button id="saveBook" class="primary">保存词书并开始 →</button></section>`;
 let candidates=[],busy=false,controller=null,readEpoch=0,needsExtract=false,currentPage=0;
 const scriptLoads=new Map();
 function loadScript(path){if(!scriptLoads.has(path))scriptLoads.set(path,new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=path;s.onload=resolve;s.onerror=()=>{scriptLoads.delete(path);s.remove();reject(Error('文件解析组件加载失败，请刷新后重试。'))};document.head.append(s)}));return scriptLoads.get(path)}
 function status(message){$('#importStatus').textContent=message}
 function selected(){return candidates.filter(w=>w.selected)}
 function updateCount(){const list=selected(),missing=list.filter(w=>!w.zh.trim()||!w.en.trim()).length;$('#selectionCount').textContent=`已选 ${list.length} · 待补全 ${missing}`;$('#selectAll').checked=!!list.length&&list.length===candidates.length;$('#selectAll').indeterminate=!!list.length&&list.length<candidates.length}
 function render(){
  const body=$('#reviewRows');body.replaceChildren();
  const rows=candidates.map((w,i)=>({w,i})).filter(({w})=>!$('#missingOnly').checked||!w.zh.trim());const pages=Math.max(1,Math.ceil(rows.length/100));currentPage=Math.min(currentPage,pages-1);$('#pageInfo').textContent=`第 ${currentPage+1} / ${pages} 页 · 共 ${rows.length} 词，每页 100 词`;$('#prevPage').disabled=currentPage===0;$('#nextPage').disabled=currentPage>=pages-1;
  rows.slice(currentPage*100,(currentPage+1)*100).forEach(({w,i})=>{const tr=document.createElement('tr');const cell=()=>{const td=document.createElement('td');tr.append(td);return td};
   const cb=document.createElement('input');cb.type='checkbox';cb.checked=w.selected;cb.setAttribute('aria-label',`选择 ${w.word}`);cb.onchange=()=>{w.selected=cb.checked;updateCount()};cell().append(cb);
   for(const [field,label]of [['word','英文单词'],['zh','中文释义'],['en','英文提示']]){const input=document.createElement('input');input.value=w[field];input.maxLength=field==='word'?18:500;input.setAttribute('aria-label',`${label} ${i+1}`);input.oninput=()=>{const previous=w.word;w[field]=input.value;if(field==='word'){w.word=w.word.trim().toLowerCase();if(previous!==w.word){w.zh='';w.en='';const fields=tr.querySelectorAll('input');fields[2].value='';fields[3].value=''}}w.source='手动编辑';updateCount()};cell().append(input)}
   const tag=cell();tag.className='row-source';tag.textContent=w.source;body.append(tr);
  });$('#review').hidden=!candidates.length;updateCount();
 }
 function setBusy(value){busy=value;for(const id of ['#file','#paste','#extract','#bookName','#lookup','#saveBook','#selectAll','#missingOnly','#deselectMissing'])$(id).disabled=value;$('#reviewRows').querySelectorAll('input').forEach(i=>i.disabled=value);$('#cancelLookup').hidden=!value||!controller;dialog.querySelector('.close').disabled=value;$('#prevPage').disabled=value||currentPage===0;$('#nextPage').disabled=value||(currentPage+1)*100>=candidates.filter(w=>!$('#missingOnly').checked||!w.zh.trim()).length}
 function receive(result,extra=''){
  if(result.words.length>10000)throw Error('每本词书最多 10,000 个不重复单词，超过时请拆分为多个词书。');
  candidates=result.words;currentPage=0;needsExtract=false;render();
  if(!candidates.length)throw Error('没有识别到有效单词。请提供 2–18 个字母的英文单词；扫描图片 PDF 请先转换为文字。');
  status(`识别到 ${candidates.length} 个单词${result.duplicates?`，已合并 ${result.duplicates} 个重复项`:''}。${extra}请取消无关词，再点击联网补全全部所选单词。`);
 }
 $('#extract').onclick=()=>{try{receive(WordImport.parse($('#paste').value))}catch(e){status(e.message)}};
 $('#paste').oninput=()=>{needsExtract=true;$('#review').hidden=true;status('内容已改变，请重新点击“识别单词并预览”。')};
 $('#selectAll').onchange=e=>{candidates.forEach(w=>w.selected=e.target.checked);render()};
 $('#missingOnly').onchange=()=>{currentPage=0;render()};$('#prevPage').onclick=()=>{currentPage--;render()};$('#nextPage').onclick=()=>{currentPage++;render()};$('#deselectMissing').onclick=()=>{candidates.forEach(w=>{if(!w.zh.trim())w.selected=false});render()};
 async function readFile(file){
  if(file.size>10*1024*1024)throw Error('文件超过 10 MB，请按章节拆分后导入。');
  const ext=file.name.split('.').pop().toLowerCase();
  if(ext==='doc')throw Error('旧版 .doc 暂不支持，请用 Word 另存为 .docx。');
  if(['csv','tsv','txt'].includes(ext)){const text=await file.text();$('#paste').value=text;return {result:WordImport.parse(text),note:''}}
  const data=await file.arrayBuffer();
  if(['xlsx','xls'].includes(ext)){
   await loadScript('vendor/xlsx.full.min.js');const wb=XLSX.read(data,{type:'array',dense:true});let rows=[];
   for(const name of wb.SheetNames){const sheet=wb.Sheets[name];if(!sheet['!ref'])continue;const range=XLSX.utils.decode_range(sheet['!ref']);if(range.e.r>20000||range.e.c>100)throw Error('表格范围过大，请只保留单词相关的列，按章节拆分后导入。');rows.push(...XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:false,blankrows:false}))}
   return {result:WordImport.fromRows(rows),note:`已读取 ${wb.SheetNames.length} 个工作表。`};
  }
  if(ext==='docx'){
   await loadScript('vendor/mammoth.browser.min.js');const result=await mammoth.convertToHtml({arrayBuffer:data},{externalFileAccess:false});const doc=new DOMParser().parseFromString(result.value,'text/html');
   const rows=[];for(const node of doc.body.querySelectorAll('p,tr')){if(node.tagName==='TR')rows.push([...node.cells].map(c=>c.textContent.trim()));else if(!node.closest('table'))rows.push([node.textContent.trim()])}
   return {result:WordImport.fromRows(rows),note:'已提取 Word 中的段落与表格，请取消标题等无关词。'};
  }
  if(ext==='pdf'){
   const pdfjs=await import('./vendor/pdf.mjs');pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.mjs',location.href).href;
   const task=pdfjs.getDocument({data:new Uint8Array(data),isEvalSupported:false,cMapUrl:new URL('./vendor/cmaps/',location.href).href,cMapPacked:true});let pdf;try{pdf=await task.promise;if(pdf.numPages>100)throw Error('PDF 超过 100 页，请按章节拆分后导入。');const rows=[];
    for(let n=1;n<=pdf.numPages;n++){status(`正在读取 PDF：${n} / ${pdf.numPages} 页…`);const content=await(await pdf.getPage(n)).getTextContent();let line='',lastY=null;for(const item of content.items){if(!('str'in item))continue;const y=item.transform[5];if(lastY!==null&&Math.abs(y-lastY)>3&&line.trim()){rows.push([line.trim()]);line=''}line+=(line?' ':'')+item.str;lastY=y;if(item.hasEOL&&line.trim()){rows.push([line.trim()]);line='';lastY=null}}if(line.trim())rows.push([line.trim()])}
    if(!rows.some(r=>/[a-zA-Z]{2}/.test(r[0])))throw Error('PDF 没有可提取的英文文字，可能是扫描版。请先做文字识别，或直接粘贴单词。');return {result:WordImport.fromRows(rows),note:'PDF 排版可能造成顺序变化，请检查提取结果。'};
   }finally{await task.destroy()}
  }
  throw Error('请使用 Excel (.xlsx/.xls)、Word (.docx)、文字版 PDF 或 CSV / TSV / TXT。');
 }
 $('#file').onchange=async e=>{const file=e.target.files[0];if(!file)return;const epoch=++readEpoch;setBusy(true);$('#review').hidden=true;candidates=[];needsExtract=true;status('正在本地读取文件…');try{const {result,note}=await readFile(file);if(epoch!==readEpoch)return;$('#bookName').value=file.name.replace(/\.[^.]+$/,'');if(!['csv','tsv','txt'].includes(file.name.split('.').pop().toLowerCase()))$('#paste').value=result.words.map(w=>w.word).join('\n');receive(result,note)}catch(e){status(e.name==='PasswordException'?'PDF 已加密，请先解除文件密码后导入。':e.message||'文件读取失败，请检查格式。')}finally{setBusy(false);e.target.value=''}};
 async function json(url,signal){const timeout=new AbortController();const timer=setTimeout(()=>timeout.abort(),12000);const abort=()=>timeout.abort();signal?.addEventListener('abort',abort,{once:true});try{if(signal?.aborted)throw new DOMException('Aborted','AbortError');const r=await fetch(url,{signal:timeout.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error(`查询服务返回 ${r.status}`);return await r.json()}finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}}
 function redact(text,word){return text.replace(new RegExp(`\\b${word}\\b`,'gi'),'____')}
 async function lookup(w,signal){
  const sources=[],failures=[];
  try{const entry=await WordDictionary.lookup(w.word,signal);if(entry){if(!w.zh&&entry.zh)w.zh=entry.zh;if(!w.en&&entry.en)w.en=redact(entry.en,w.word);sources.push('在线双解词库')}}catch(e){if(signal.aborted)throw e}
  if(!w.en){try{const entries=await json(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w.word)}`,signal);const definition=WordImport.chooseDefinition(entries,w.word);if(!definition)throw Error('未收录');w.en=redact(definition,w.word);sources.push('英文词典')}catch(e){if(signal.aborted)throw e;failures.push('英文未收录或暂不可用')}}
  if(!w.zh){
   const queries=[w.word];if(w.en&&new TextEncoder().encode(w.en).length<=480)queries.push(w.en);
   for(const query of queries){try{const data=await json(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(query)}&langpair=en%7Czh-CN`,signal);const zh=data.responseData?.translatedText;
    if(+data.responseStatus!==200||data.quotaFinished||typeof zh!=='string'||!/[\u3400-\u9fff]/.test(zh)||/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(zh)){if(data.quotaFinished||+data.responseStatus===429||+data.responseStatus===403)break;continue}
    w.zh=zh;sources.push(query===w.word?'机器翻译':'英文释义转中文');break
   }catch(e){if(signal.aborted)throw e}}
   if(!w.zh)failures.push('中文未收录或服务限流，可重试');
  }
  w.source=[...sources,...failures].join(' · ')||'待重试';
 }
 $('#lookup').onclick=async()=>{
  if(needsExtract){status('请先重新识别词表。');return}
  if(!selected().length){status('请先勾选要查询的单词。');return}const list=selected().filter(w=>!w.zh.trim()||!w.en.trim());if(!list.length){status('所选单词的中英文释义已经齐全。');return}
  if(list.some(w=>!WordImport.valid(w.word))){status('请先修正英文单词，只支持 2–18 个字母。');return}
  controller=new AbortController();setBusy(true);let done=0,index=0;status(`正在联网补全 0 / ${list.length} 个单词…`);
  async function worker(){while(index<list.length&&!controller.signal.aborted){const w=list[index++];try{await lookup(w,controller.signal)}catch(e){w.source='已停止 / 可重试'}done++;status(`正在补全 ${done} / ${list.length}：${w.word}`)}}
  try{await Promise.all([worker(),worker()]);const stopped=controller.signal.aborted;render();const remaining=selected().filter(w=>!w.zh.trim()||!w.en.trim()).length;status(`${stopped?'已停止，保留已完成结果。':'补全结束。'}${remaining?`${remaining} 个所选单词的中英文释义尚未齐全，可筛选缺中文的词、手动填写或重试。`:'全部所选单词的中英文释义已补全。'}请核对后保存。`)}finally{controller=null;setBusy(false)}
 };
 $('#cancelLookup').onclick=()=>controller?.abort();dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 $('#saveBook').onclick=()=>{
  if(busy)return;if(needsExtract){status('内容已改变，请重新识别。');return}const list=selected();
  if(list.length<2){status('请至少选择两个单词。');return}if(list.some(w=>!WordImport.valid(w.word))){status('请修正无效英文单词：只支持 2–18 个英文字母。');return}if(new Set(list.map(w=>w.word)).size!==list.length){status('编辑后出现重复单词，请取消重复项。');return}
  const missing=list.filter(w=>!w.zh.trim());if(missing.length){status(`还有 ${missing.length} 个单词缺中文释义，请点击联网补全、手动填写或取消勾选。`);return}
  const words=list.map(w=>({word:w.word,zh:w.zh.trim(),en:w.en.trim()}));const next=[...books,{name:$('#bookName').value.trim()||'我的词书',words}];
  try{localStorage.setItem('wordgarden-books',JSON.stringify(next.slice(1)))}catch{status('浏览器存储空间不足，请缩小词书后重试。');return}
  books=next;refreshBooks();$('#difficulty').value='easy';dialog.close();generate();$('#status').textContent=`已导入 ${words.length} 个单词，本局连接 ${placements.length} 个。词书已保存在当前浏览器。`;
 };
 $('#sample').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['apple\ngarden\njourney\ncurious\nbright\nwonder'],{type:'text/plain;charset=utf-8'}));a.download='wordgarden-words.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
})();
