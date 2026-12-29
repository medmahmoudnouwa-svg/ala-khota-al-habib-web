const V=window.VERIFIED,C=window.CONTENT,Q=C.quran, D=C.duas, H=C.hadith, I=C.ibn, CH=C.chapters;
const api='https://api.quranpedia.net';
function digit(n){return Number(n).toLocaleString('ar')}
function asciiDigits(s){return String(s).replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x6f0?0x6f0:0x660)))}
function sq(s){return asciiDigits(norm(s)).replace(/[\u0870-\u0874]/g,'ا').replace(/[\u0875-\u087f]/g,'').replace(/[\u08a0-\u08ff\u06d6-\u06ed]/g,'').replace(/ے/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0621-\u064a\d\s]/g,'').replace(/\s+/g,' ').trim()}
let bookIndex=null;
function searchIndex(){return bookIndex||(bookIndex=Q.map(s=>s.map(sq)))}
function releaseTemporaryMemory(){bookIndex=null}
function extraSearch(items,fn,placeholder,body=[]){el.insertAdjacentHTML('beforeend',searchList(items,fn,placeholder));const inp=document.querySelector('#search'),res=document.querySelector('#results'),cnt=document.querySelector('#resultCount');function update(){const q=sq(inp.value),k=inp.value.trim();const hits=items.map((x,i)=>({x,i})).filter(({x,i})=>!k||sq(x).includes(q)||sq(body[i]||'').includes(q)||k===String(i+1)||k===digit(i+1));cnt.textContent=digit(hits.length)+' نتيجة';res.innerHTML=hits.map(({x,i})=>row(x,fn+'('+i+')',i+1)).join('')||'<p class="empty">لا توجد نتائج</p>'}inp.addEventListener('input',update);update()}
function resume(k,route){const p=load('last-'+k,null),max=route==='iread'?I.length:route==='hread'?H.length:D.length;return Number.isInteger(p)&&p>=0&&p<max?'<button class="btn primary wide" onclick="go(\''+route+'\','+Number(p)+')">متابعة آخر قراءة</button>':''}
function bookmarks(k,route,labels){const a=load('marks-'+k,[]).filter(i=>Number.isInteger(i)&&i>=0&&i<labels.length);return a.length?'<details class="panel"><summary>العلامات المرجعية ('+digit(a.length)+')</summary><div class="list">'+a.map(i=>row(labels[i],"go('"+route+"',"+i+")")).join('')+'</div></details>':''}
// Two distinct short, complete Warsh verses from the existing Quranic dua collection.
const HOME_DUA_POOL=Object.freeze([8,13,29,31,32,33,36,44]);
function pickHomeDuas(){
  const previous=load('home-dua-pair',[]);
  const pool=HOME_DUA_POOL.filter(i=>!Array.isArray(previous)||!previous.includes(i));
  const choices=pool.length>=2?pool:[...HOME_DUA_POOL];
  const pair=[choices.splice(Math.floor(Math.random()*choices.length),1)[0],choices.splice(Math.floor(Math.random()*choices.length),1)[0]];
  save('home-dua-pair',pair);
  return pair;
}
function homeDuaMarkup(pair){
  return pair.map(i=>{
    const [s,a,b]=C.daily[10][i].q[0];
    const verse=Q[s-1].slice(a-1,b).join(' ');
    return '<span class="home-dua" data-dua-index="'+i+'"><span class="warsh-text home-dua-text">'+safe(verse)+'</span><span class="home-dua-ref">'+safe(surahs[s-1])+' · '+digit(a)+'</span></span>';
  }).join('');
}
function refreshHomeDuas(){
  if(state.route!=='home')return;
  const verses=document.querySelector('#home-dua-verses');
  if(verses){verses.innerHTML=homeDuaMarkup(pickHomeDuas());warshFont()}
}
function homeIcon(type){
  const designs={
    quran:'<path d="M32 18C24 12 14 11 6 15v28c9-3 18-1 26 4 8-5 17-7 26-4V15c-8-4-18-3-26 3Z"/><path d="M32 18v29M12 21c5-1 10 0 15 3M12 28c5-1 10 0 15 3M12 35c5-1 10 0 15 3M52 21c-5-1-10 0-15 3M52 28c-5-1-10 0-15 3M52 35c-5-1-10 0-15 3M16 48l34 11M48 48 14 59"/><path d="M32 2v9M27.5 6.5h9" stroke-width="1.8"/>',
    adhkar:'<ellipse cx="32" cy="25" rx="20" ry="20" stroke-width="1.5"/>'+Array.from({length:12},(_,i)=>{let a=Math.PI*2*i/12;return '<circle cx="'+(32+20*Math.sin(a)).toFixed(2)+'" cy="'+(25-20*Math.cos(a)).toFixed(2)+'" r="3.5" fill="currentColor" stroke="#142333" stroke-width="1"/>'}).join('')+'<path d="M32 45v5M28 50h8l-1.5 5h-5ZM29.5 55l-4 7M32 55v7M34.5 55l4 7"/>',
    ibn:'<path d="M14 10h35a7 7 0 0 1 0 14H18v26a6 6 0 0 1-12 0V16a6 6 0 0 1 12 0v4h31M18 50a6 6 0 0 0 6 6h30a6 6 0 0 0 0-12h-4V24M24 50h30"/><path d="M24 30h8m5 0h8M24 36h8m5 0h8M24 42h8m5 0h8" stroke-width="2.5"/><path d="M25 15h14" stroke-width="1.5"/>',
    nawawi:'<path d="M16 6h34a5 5 0 0 1 5 5v43H16a8 8 0 0 1-8-8V14a8 8 0 0 1 8-8ZM16 6v42M8 46a7 7 0 0 1 7-7h40M16 54h39M15 48h34"/><path d="M23 13h25v20H23z" stroke-width="1.5"/><path d="M35.5 17l5.5 6-5.5 6-5.5-6Z" fill="currentColor"/><path d="M23 17h3m19 12h3M23 29h3m19-12h3" stroke-width="1.5"/>'
  };
  return '<svg class="home-section-icon" aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+designs[type]+'</svg>';
}
function home(){
  const tiles=[['quran','القرآن الكريم','رواية ورش عن نافع'],['adhkar','الأذكار والأدعية','11 قسمًا'],['ibn','ابن عاشر','المرشد المعين'],['nawawi','الأربعون النووية','42 حديثًا']];
  el.innerHTML='<div class="home-layout"><button class="home-dua-dashboard" onclick="openCategory(10)"><span class="home-dua-heading"><span>من أدعية القرآن الكريم</span><span class="home-dua-arrow" aria-hidden="true">‹</span></span><span class="fontmsg home-dua-loading">جارٍ تحميل خط ورش…</span><span id="home-dua-verses">'+homeDuaMarkup(pickHomeDuas())+'</span></button><div class="homegrid">'+tiles.map(([type,title,detail])=>'<button class="tile" onclick="go(\''+type+'\')">'+homeIcon(type)+'<strong>'+title+'</strong><small>'+detail+'</small></button>').join('')+'</div><div class="home-footer"><button class="home-info" aria-label="عن التطبيق والمصادر" title="عن التطبيق والمصادر" onclick="go(\'about\')"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 11v6" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none"/></svg></button></div></div>';
  warshFont();
}
function adhkar(){el.innerHTML=head('الأذكار والأدعية')+'<div class="list">'+categories.map((x,i)=>row(x,'openCategory('+i+')')).join('')+'</div>'}
function openCategory(i){if(i===4)go('duas');else if(i===6)go('surahOnly',18);else if(i===8)go('surahOnly',36);else if(i===9)go('surahOnly',67);else openGuided(i)}
function duas(){el.innerHTML=head('الأدعية')+resume('dua','dua'); extraSearch(duaNames,'openDua','البحث عن دعاء...', D.map(d=>[d.text,...(d.variants||[]).map(v=>v.title+' '+v.text)].join(' ')))}
function countView(key,n){if(!n)return '';const val=Math.max(0,Math.min(n,Number(load('count2-'+key,0))||0));return '<div class="dua-repeat"><div class="dua-repeat-top"><span>التكرار</span><span dir="ltr">'+val+' / '+n+'</span></div><button class="dua-count-button '+(val===n?'complete':'')+'" onclick="countUp(\''+key+'\','+n+')" '+(val===n?'disabled':'')+'><strong>'+digit(n-val)+'</strong><span>'+(val===n?'تم الذكر ✓':'اضغط بعد القراءة')+'</span></button><div class="guided-repeat-track"><span style="width:'+(val/n*100)+'%"></span></div><button class="dua-reset" onclick="countReset(\''+key+'\')">إعادة العدّ</button></div>'}
function countUp(key,n){save('count2-'+key,Math.min(n,(Number(load('count2-'+key,0))||0)+1));const pos=window.scrollY;render();window.scrollTo(0,pos)}
function countReset(key){save('count2-'+key,0);const pos=window.scrollY;render();window.scrollTo(0,pos)}
function qBlock(s,a,b){return '<div class="warsh-wrap"><div class="fontmsg">جارٍ تحميل خط رواية ورش… <button class="btn" onclick="warshFont(true)">إعادة المحاولة</button></div><div class="warsh-text dua-quran">'+Q[s-1].slice(a-1,b).map((v,j)=>'<span class="dua-ayah" data-surah="'+s+'" data-ayah="'+(a+j)+'">'+safe(v)+' <span class="ayah-seal">'+digit(a+j)+'</span></span> ').join('')+'</div></div>'}
function dBody(d){return (d.text?'<div class="dua-text">'+safe(d.display||d.text)+'</div>':'')+(d.q?d.q.map(([s,a,b],j)=>'<h3 class="dua-qtitle">سورة '+safe(surahs[s-1])+(d.q.length>1?' · '+(j?'الآيات الأخيرة':'الآيات الأولى'):'')+'</h3>'+qBlock(s,a,b)).join(''):'')}
function duaCard(d,key,title){const tap=d.count&&!d.q?' role="button" tabindex="0" onclick="countUp(\''+key+'\','+d.count+')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();countUp(\''+key+'\','+d.count+')}"':'';return '<article class="dua-paper">'+(title?'<h2>'+safe(title)+'</h2>':'')+'<div class="dua-reading"'+tap+'>'+dBody(d)+'</div>'+(d.note?'<p class="dua-note">'+safe(d.note)+'</p>':'')+(d.count?countView(key,d.count):'')+'</article>'}
function dua(i){const d=D[i];if(!d){go('duas');return}save('last-dua',i);document.body.classList.add('dua-mode');el.innerHTML=head(duaNames[i])+'<div class="dua-progress"><span>الدعاء '+digit(i+1)+' من '+digit(D.length)+'</span></div>'+duaCard(d,'d'+i,'')+(d.variants||[]).map((v,j)=>duaCard(v,'d'+i+'v'+j,v.title)).join('')+'<div class="dua-nav-dock">'+navButtons('dua',i,D.length)+'</div>';if(d.q)warshFont()}
function surahOnly(s){if(![18,36,67].includes(s)){go('adhkar');return}document.body.classList.add('surah-mode');el.innerHTML=head('سورة '+surahs[s-1])+'<div class="surah-only-actions"><span>رواية ورش عن نافع</span><button class="btn speaker-button" aria-label="استماع إلى السورة" onclick="audioPanel('+s+',0)">'+speakerIcon()+'</button></div><article class="surah-only-paper" data-surah="'+s+'"><div class="surah-ornament">سورة '+safe(surahs[s-1])+'</div><div class="fontmsg">جارٍ تحميل خط رواية ورش…</div><div class="warsh-text surah-only-verses"><div class="surah-only-basmala">'+safe(V.basm[s-1]||'')+'</div><p>'+Q[s-1].map((v,j)=>'<span class="surah-only-ayah" data-surah="'+s+'" data-ayah="'+(j+1)+'">'+safe(v)+' <span class="ayah-seal">'+digit(j+1)+'</span></span> ').join('')+'</p></div></article>';warshFont()}
// Guided reading. The session index can advance only via a completed tap count.
const guidedCategories=[0,1,2,3,5,7,10];
let guidedBusy=false,guidedTimer=null;
function guidedDate(){const t=new Date();return t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate()}
function guidedTarget(d){return Number.isInteger(d.count)&&d.count>0?d.count:1}
function freshGuided(i){return {day:guidedDate(),index:0,counts:{},skipped:{}}}
function guidedProgress(i){const arr=C.daily[i]||[],p=load('guided10-'+i,null);if(!p||p.day!==guidedDate()||!Number.isInteger(p.index)||p.index<0||p.index>arr.length||!p.counts||typeof p.counts!=='object')return {...freshGuided(i),taps:0};const counts={};for(let j=0;j<arr.length;j++)counts[j]=Math.max(0,Math.min(guidedTarget(arr[j]),Math.floor(Number(p.counts[j])||0)));return {day:p.day,index:p.index,counts,skipped:p.skipped||{},taps:counts[p.index]||0}}
function saveGuided(i,p){save('guided10-'+i,{day:p.day,index:p.index,counts:p.counts||{},skipped:p.skipped||{}})}
function openGuided(i){if(!guidedCategories.includes(i))return;const p=guidedProgress(i);if(p.index===(C.daily[i]||[]).length){const j=C.daily[i].findIndex((a,j)=>!p.skipped[j]&&p.counts[j]<guidedTarget(a));if(j<0)saveGuided(i,freshGuided(i));else {p.index=j;saveGuided(i,p)}}else saveGuided(i,p);go('guided',i)}
function guidedMove(i,index,delta){if(state.route!=='guided'||state.arg!==i||guidedBusy)return;const p=guidedProgress(i),arr=C.daily[i];if(p.index!==index||!arr)return;const j=index+delta;if(j<0||j>arr.length)return;if(delta>0&&index<arr.length&&!arr[index].count)p.counts[index]=1;p.index=j;saveGuided(i,p);render();window.scrollTo(0,0)}
function guidedNav(i,index,len){return '<div class="guided-nav"><button class="btn" '+(index===0?'disabled':'')+' onclick="guidedMove('+i+','+index+',-1)">السابق</button><button class="btn" '+(index===len?'disabled':'')+' onclick="guidedMove('+i+','+index+',1)">'+(index===len-1?'إنهاء':'التالي')+'</button></div>'}
function legacyGuided(i){if(!guidedCategories.includes(i)){go('adhkar');return}state.route='guided';state.arg=i;history.replaceState({route:'guided',arg:i},'','#guided/'+i);guidedRead(i)}
function category(i){legacyGuided(i)}
function dailyread(k){legacyGuided(Math.floor(k/100))}
function guidedReset(i){closeModal();if(guidedTimer!==null)clearTimeout(guidedTimer);guidedBusy=false;saveGuided(i,freshGuided(i));render();window.scrollTo(0,0)}
function guidedResetAsk(i){modal('إعادة القراءة','<p>هل تريد العودة إلى الذكر الأول وتصفير العدّاد الحالي؟</p><div class="toolbar"><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="guidedReset('+i+')">البدء من جديد</button></div>')}
function guidedQuran(d){return '<div class="fontmsg">جارٍ تحميل خط رواية ورش…</div><div class="warsh-text guided-quran">'+(d.title==='آية الكرسي'?'<p class="guided-invocation">أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ</p>':'')+d.q.map(([s,a,b])=>'<section class="guided-surah">'+(d.q.length>1?'<p class="guided-surahname">سورة '+safe(surahs[s-1])+'</p>':'')+(a===1&&V.basm[s-1]?'<p class="guided-basmala">'+safe(V.basm[s-1])+'</p>':'')+'<p class="guided-verses">'+Q[s-1].slice(a-1,b).map((v,j)=>safe(v)+' <span class="guided-seal">'+digit(a+j)+'</span>').join(' ')+'</p></section>').join('')+'</div>'}
function guidedText(d){return (d.text?'<div class="guided-prayer">'+safe(d.display||d.text)+'</div>':'')+(d.q?guidedQuran(d):'')}
function guidedRead(i){const arr=C.daily[i];if(!arr?.length){go('adhkar');return}document.body.classList.add('guided-mode');const p=guidedProgress(i);
 const complete=arr.every((a,j)=>p.skipped[j]||p.counts[j]>=guidedTarget(a));
 if(p.index>=arr.length){el.innerHTML=head(categories[i])+'<div class="guided-finished"><div class="guided-check">'+(complete?'✓':'•')+'</div><h2>'+(complete?'تمت القراءة':'نهاية القائمة')+'</h2>'+(complete?'':'<p>يمكنك الرجوع إلى الأذكار التي لم تُكمل عدّها.</p>')+'<button class="btn primary wide" onclick="go(\'adhkar\')">العودة إلى الأذكار</button><button class="btn wide" onclick="guidedReset('+i+')">القراءة من جديد</button></div><div class="guided-dock">'+guidedNav(i,p.index,arr.length)+'</div>';return}
 const d=arr[p.index],n=guidedTarget(d),left=Math.max(0,n-p.taps),action='guidedTap('+i+','+p.index+')';
 const title='<div class="guided-topline"><span>الذكر '+digit(p.index+1)+' من '+digit(arr.length)+'</span>'+(d.count?'<span>'+digit(d.count)+' '+(d.count>=3&&d.count<=10?'مرات':'مرة')+'</span>':'')+'</div>';
 const progress='<div class="guided-session-track" role="progressbar" aria-label="تقدم القراءة" aria-valuemin="0" aria-valuemax="'+arr.length+'" aria-valuenow="'+p.index+'"><span style="width:'+(p.index/arr.length*100)+'%"></span></div>';
 const tap=d.count&&left>0?' onclick="'+action+'" role="button" tabindex="0" aria-label="اضغط بعد قراءة الذكر كاملاً" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();'+action+'}"':'';
 const card='<article class="guided-card'+(d.count?' is-counted':'')+'"'+tap+'><h2>'+safe(d.title)+'</h2>'+guidedText(d)+(d.benefit&&i!==10?'<p class="guided-benefit">'+safe(d.benefit)+'</p>':'')+'</article>';
 const foot='<div class="guided-dock">'+(d.count?'<div class="guided-dockhead"><span id="guidedStatus" aria-live="polite">'+(left?'المتبقي من التكرار':'تم الذكر ✓')+'</span><span id="guidedRatio">'+digit(p.taps)+' / '+digit(n)+'</span></div><button id="guidedCounter" class="guided-counter '+(left?'':'complete')+'" '+(left?'':'disabled')+' onclick="'+action+'" aria-label="احتساب قراءة واحدة"><strong id="guidedRemaining">'+(left?digit(left):'✓')+'</strong><span>'+(left?'اضغط بعد القراءة':'تم الذكر')+'</span></button><div class="guided-repeat-track"><span id="guidedRepeatProgress" style="width:'+(p.taps/n*100)+'%"></span></div>':'')+guidedNav(i,p.index,arr.length)+'</div>';
 el.innerHTML=head(categories[i])+title+progress+card+(d.count&&d.q&&d.q.length===3?'<p class="guided-instruction">اقرأ السور الثلاث كاملة، ثم اضغط مرة واحدة.</p>':'')+(d.condition?'<p class="guided-instruction">'+safe(d.condition)+'</p>':'')+(d.condition&&d.dailyTotal?'<button class="btn wide" onclick="guidedNotApplicable('+i+','+p.index+')">أتممت هذا الذكر اليوم</button>':'')+'<button class="guided-restart" onclick="guidedResetAsk('+i+')">إعادة من البداية</button>'+foot;
 if(d.q)warshFont()
}
function updateGuidedCounter(taps,n,done){const status=document.querySelector('#guidedStatus'),ratio=document.querySelector('#guidedRatio'),remaining=document.querySelector('#guidedRemaining'),progress=document.querySelector('#guidedRepeatProgress'),counter=document.querySelector('#guidedCounter');if(status&&done)status.textContent='تم الذكر ✓';if(ratio)ratio.textContent=digit(taps)+' / '+digit(n);if(remaining)remaining.textContent=done?'✓':digit(n-taps);if(progress)progress.style.width=(taps/n*100)+'%';if(counter&&done){counter.disabled=true;counter.classList.add('complete')}}
function guidedNotApplicable(i,index){if(state.route!=='guided'||state.arg!==i||guidedBusy)return;const p=guidedProgress(i),d=C.daily[i]?.[index];if(!d?.condition||!d.dailyTotal||p.index!==index)return;p.skipped[index]=true;p.index=index+1;saveGuided(i,p);render();window.scrollTo(0,0)}
function guidedTap(i,index){if(state.route!=='guided'||state.arg!==i||guidedBusy)return;const arr=C.daily[i],p=guidedProgress(i);if(!arr||p.index!==index||p.index>=arr.length)return;const d=arr[p.index],n=guidedTarget(d);if(!d.count)return;if(d.q&&!fontLoaded){toast('انتظر ظهور نص الآيات');return}if(p.taps>=n)return;const taps=p.taps+1;p.counts[index]=taps;
 if(taps<n){saveGuided(i,p);updateGuidedCounter(taps,n,false);return}
 guidedBusy=true;p.index=index+1;saveGuided(i,p);updateGuidedCounter(n,n,true);
 guidedTimer=setTimeout(()=>{guidedBusy=false;guidedTimer=null;if(state.route==='guided'&&state.arg===i){render();window.scrollTo(0,0)}},280)
}
let fontLoaded=false,fontPromise=null;
function db(){return new Promise((resolve,reject)=>{const req=indexedDB.open('alkhota-media',1);req.onupgradeneeded=()=>req.result.createObjectStore('blobs');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function cacheGet(k){try{const d=await db();return await new Promise((res,rej)=>{const t=d.transaction('blobs'),r=t.objectStore('blobs').get(k);r.onsuccess=()=>{d.close();res(r.result)};r.onerror=()=>{d.close();rej(r.error)}})}catch{return null}}
const AUDIO_FILE_LIMIT=64*1024*1024,AUDIO_CACHE_LIMIT=128*1024*1024;
async function cachePut(k,v){
 if(v.size>AUDIO_FILE_LIMIT)throw Error('audio_size');
 const d=await db();
 return new Promise((resolve,reject)=>{
  const tx=d.transaction('blobs','readwrite'),store=tx.objectStore('blobs'),cur=store.openCursor();let used=0,why=null;
  cur.onsuccess=()=>{const c=cur.result;if(c){if(typeof c.key==='string'&&c.key.startsWith('audio:')&&c.key!==k)used+=Number(c.value?.size)||0;c.continue();return}if(used+v.size>AUDIO_CACHE_LIMIT){why=Error('audio_quota');tx.abort();return}store.put(v,k)};
  tx.oncomplete=()=>{d.close();resolve()};tx.onabort=tx.onerror=()=>{d.close();reject(why||tx.error||Error('audio_cache'))};
 });
}
async function audioStorage(remove=false){
 const d=await db();return new Promise((resolve,reject)=>{let count=0,bytes=0;const tx=d.transaction('blobs',remove?'readwrite':'readonly'),cur=tx.objectStore('blobs').openCursor();
 cur.onsuccess=()=>{const c=cur.result;if(!c)return;if(typeof c.key==='string'&&c.key.startsWith('audio:')){count++;bytes+=Number(c.value?.size)||0;if(remove)c.delete()}c.continue()};
 tx.oncomplete=()=>{d.close();resolve({count,bytes})};tx.onabort=tx.onerror=()=>{d.close();reject(tx.error||Error('audio_cache'))};
 });
}
async function audioStoragePanel(){
 modal('التلاوات المحمّلة','<p id="audioStorageSummary" class="center">جارٍ حساب المساحة…</p><p class="small">حدّ التنزيلات الجديدة 128 ميغابايت، وحدّ التسجيل الواحد 64 ميغابايت. لا تُحذف التنزيلات السابقة تلقائيًا.</p><button class="btn wide" onclick="askClearAudio()">حذف التلاوات المحمّلة…</button>');
 const node=document.querySelector('#audioStorageSummary');try{const r=await audioStorage();if(node?.isConnected)node.textContent=digit(r.count)+' تسجيل · '+(r.bytes/1048576).toFixed(1)+' ميغابايت'}catch{if(node?.isConnected)node.textContent='تعذر قراءة التخزين'}
}
function askClearAudio(){modal('حذف التلاوات المحمّلة','<p>سيُحذف الصوت المحمّل فقط، ولن تتغير العلامات أو عدادات الأذكار أو النصوص.</p><div class="toolbar"><button class="btn" onclick="audioStoragePanel()">إلغاء</button><button class="btn primary" onclick="clearAudio()">تأكيد حذف التلاوات</button></div>')}
async function clearAudio(){try{await audioStorage(true);await audioStoragePanel();toast('تم حذف التلاوات المحمّلة')}catch{toast('تعذر حذف التلاوات')}}
function fontStatus(msg){for(const e of document.querySelectorAll('.fontmsg'))e.innerHTML=safe(msg)+' <button class="btn" onclick="warshFont(true)">إعادة المحاولة</button>'}
function warshFont(retry=false){if(fontLoaded){document.body.classList.add('warsh-ready');return Promise.resolve(true)}if(fontPromise&&!retry)return fontPromise;fontPromise=(async()=>{try{await document.fonts.load('24px WarshReading');if(!document.fonts.check('24px WarshReading'))throw Error();fontLoaded=true;document.body.classList.add('warsh-ready');return true}catch{fontStatus('تعذّر قراءة خط ورش المدمج. أعد محاولة الفتح.');fontPromise=null;return false}})();return fontPromise}
function quran(){el.innerHTML=quranScreenHeader('القرآن الكريم')+'<p class="center gold">رواية ورش عن نافع · 114 سورة</p><input class="search" id="search" type="search" placeholder="البحث عن سورة أو آية..." aria-label="البحث عن سورة أو آية"><div class="list-count" id="resultCount"></div><div class="list" id="results"></div>';const input=document.querySelector('#search'),res=document.querySelector('#results'),cnt=document.querySelector('#resultCount');function update(){let txt=input.value.trim(),q=sq(txt),found=[];let pref=asciiDigits(txt).match(/^(\d+)\s*[:：]\s*(\d+)$/);if(pref){let s=+pref[1],a=+pref[2];if(s>=1&&s<=114&&a>=1&&a<=Q[s-1].length)found.push(row(surahs[s-1]+' · الآية '+digit(a),'openAyah('+s+','+a+')'))}else{surahs.forEach((s,i)=>{if(!txt||sq(s).includes(q)||txt===String(i+1)||txt===digit(i+1))found.push(row(s+' · '+digit(Q[i].length)+' آية','openAyah('+(i+1)+',1)',i+1))});if(txt&&q.length>=2&&!/^\d+$/.test(q)){const idx=searchIndex();for(let i=0;i<114&&found.length<150;i++)for(let j=0;j<Q[i].length&&found.length<150;j++){if(idx[i][j].includes(q))found.push('<div class="entry qresult"><button class="wide" onclick="openAyah('+(i+1)+','+(j+1)+')">'+safe(surahs[i])+' · '+digit(j+1)+' <span class="qpreview warsh-text">'+safe(Q[i][j])+'</span></button></div>')}}}cnt.textContent=digit(found.length)+' نتيجة'+(found.length>=150?' (أول 150)':'');res.innerHTML=found.join('')||'<div class="empty">لا توجد نتائج</div>';if(txt&&found.some(x=>x.includes('qpreview')))warshFont()}input.addEventListener('input',update);update()}
const P=window.MUSHAF_PAGES,versePages=new Map();
// Whole verses are assigned once to their first original mushaf page.
// Keep the source Warsh text intact; this is a reflowed reading layout, not a facsimile.
const R=P;
for(let i=0;i<R.length;i++)for(const [s,a] of R[i])versePages.set(s+':'+a,[i+1]);
let focusAyah=0,focusPage=0,activeQ=-1,activeA=1,activePg=1,shownStart=0,shownEnd=0,pageObserver=null,swipeUntil=0;
function openAyah(s,a){focusAyah=a;focusPage=versePages.get(s+':'+a)?.[0]||V.pages[s-1][a-1];go('qread',s-1)}
function goQPage(s,a){openAyah(s,a)}
function goPrintedPage(n){if(n<1||n>604)return;const [s,a]=R[n-1][0];focusPage=n;focusAyah=a;go('qread',s-1)}
function resumeQ(){const saved=load('last-q',0),s=Number.isInteger(saved)&&saved>=0&&saved<114?saved:0,a=Math.min(Q[s].length,Math.max(1,load('last-qayah',1))),p=load('last-qpage',0);if(versePages.get((s+1)+':'+a)?.includes(p)){focusPage=p;focusAyah=a;go('qread',s)}else openAyah(s+1,a)}
function storePrinted(n,s,a){activePg=n;activeQ=s-1;activeA=a;save('last-qpage',n);save('last-q',s-1);save('last-qayah',a);if(state.route==='qread'){state.arg=s-1;history.replaceState({route:'qread',arg:s-1,page:n,ayah:a},'','#qread/'+(s-1))}}
function printedTitle(n){return [...new Set(R[n-1].map(v=>surahs[v[0]-1]))].join(' · ')}
function pageCard(n){
 const verses=R[n-1].map(([s,a])=>(a===1?'<div class="mushaf-surah-name">سورة '+safe(surahs[s-1])+'</div>'+(V.basm[s-1]?'<div class="mushaf-basmala">'+safe(V.basm[s-1])+'</div>':''):'')+'<span class="ayah-inline mushaf-reading-ayah" data-surah="'+s+'" data-ayah="'+a+'" onclick="mushafTap('+n+','+s+','+a+')" role="button" tabindex="0" aria-label="سورة '+safe(surahs[s-1])+'، الآية '+digit(a)+'" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();mushafTap('+n+','+s+','+a+')}"><span class="verse-text">'+safe(Q[s-1][a-1])+'</span> <span class="ayah-seal">'+digit(a)+'</span></span> ').join('');
 return '<article class="mushaf-page" data-page="'+n+'"><div class="mushaf-pagehead"><span>'+safe(printedTitle(n))+'</span><span>'+digit(n)+'</span></div><div class="mushaf-window"><div class="fontmsg">جارٍ تحميل خط رواية ورش… <button class="btn" onclick="warshFont(true)">إعادة المحاولة</button></div><div class="warsh-text mushaf-reading-text" dir="rtl">'+verses+'</div></div><div class="mushaf-pagefoot"><span>صفحة قراءة</span><b>'+digit(n)+'</b><span>ورش عن نافع</span></div></article>'
}
function mushafTap(n,s,a){if(Date.now()<swipeUntil)return;storePrinted(n,s,a);updatePrintedControls();versePanel(s,a)}
function updatePrintedControls(){const node=document.querySelector('#mushafCurrent');if(node)node.textContent='صفحة '+digit(activePg)+' / ٦٠٤';const previous=document.querySelector('#mushafPrev'),next=document.querySelector('#mushafNext');if(previous)previous.disabled=activePg===1;if(next)next.disabled=activePg===604}
// Keep a rolling window: at most 18 pages, with reversible six-page batches.
const READER_BATCH=6, READER_MAX_PAGES=18;
function pageRangeMarkup(first,last){let markup='';for(let n=first;n<=last;n++)markup+=pageCard(n);return markup}
function updateReaderWindow(first,last,anchorPage){
 const reader=document.querySelector('#reader');if(!reader)return;
 const anchor=reader.querySelector?.('[data-page="'+anchorPage+'"]');
 const before=anchor?.getBoundingClientRect().top;
 if(reader.querySelectorAll){
   for(const page of reader.querySelectorAll('.mushaf-page')){const n=Number(page.dataset.page);if(n<first||n>last)page.remove()}
   if(first<shownStart)reader.insertAdjacentHTML('afterbegin',pageRangeMarkup(first,shownStart-1));
   if(last>shownEnd)reader.insertAdjacentHTML('beforeend',pageRangeMarkup(shownEnd+1,last));
 }else reader.innerHTML=pageRangeMarkup(first,last);
 shownStart=first;shownEnd=last;
 const previous=document.querySelector('#earlierPrinted'),more=document.querySelector('#morePrinted');
 if(previous)previous.hidden=first===1;
 if(more)more.hidden=last===604;
 if(Number.isFinite(before)){const after=reader.querySelector?.('[data-page="'+anchorPage+'"]')?.getBoundingClientRect().top;if(Number.isFinite(after))window.scrollTo(0,Math.max(0,window.scrollY+after-before))}
}
function appendPrinted(){
 if(state.route!=='qread'||state.mode!=='vertical'||shownEnd>=604)return;
 const end=Math.min(604,shownEnd+READER_BATCH),start=Math.max(shownStart,end-READER_MAX_PAGES+1);
 if(start===shownStart){const reader=document.querySelector('#reader');if(!reader)return;reader.insertAdjacentHTML('beforeend',pageRangeMarkup(shownEnd+1,end));shownEnd=end;const more=document.querySelector('#morePrinted');if(more)more.hidden=end===604;return}
 updateReaderWindow(start,end,Math.max(start,Math.min(shownEnd,activePg)));
}
function prependPrinted(){
 if(state.route!=='qread'||state.mode!=='vertical'||shownStart<=1)return;
 const start=Math.max(1,shownStart-READER_BATCH),end=Math.min(shownEnd,start+READER_MAX_PAGES-1);
 updateReaderWindow(start,end,Math.min(end,Math.max(shownStart,activePg)));
 // The explicit previous-batch button should reveal the older pages, not
 // leave the viewport beside the next-batch sentinel where it could reload.
 const first=document.querySelector('#reader')?.querySelector?.('[data-page="'+start+'"]');
 first?.scrollIntoView({block:'start',behavior:'instant'});
 const [s,a]=R[start-1][0];storePrinted(start,s,a);updatePrintedControls();
}
function jumpPrinted(){modal('الانتقال إلى صفحة','<label for="pageJump">رقم الصفحة من ١ إلى ٦٠٤</label><input id="pageJump" class="search" type="number" min="1" max="604" value="'+activePg+'"><button class="btn primary wide" onclick="submitPrintedJump()">انتقال</button>')}
function submitPrintedJump(){const n=Number(document.querySelector('#pageJump')?.value);if(!Number.isInteger(n)||n<1||n>604){toast('أدخل رقمًا بين 1 و604');return}closeModal();goPrintedPage(n)}
function turnPrinted(dir){goPrintedPage(activePg+dir)}
function speakerIcon(){return '<svg aria-hidden="true" focusable="false" class="speaker-icon" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.7 5.7a9 9 0 0 1 0 12.6"/></svg>'}
function quranScreenHeader(title,actions=''){return '<header class="mushaf-header"><div class="mushaf-header-main"><h1>'+safe(title)+'</h1><button class="iconbutton" aria-label="الرئيسية" onclick="go(\'home\')">⌂</button></div>'+(actions?'<div class="mushaf-header-actions">'+actions+'</div>':'')+'</header>'}
function mushafHeader(){return quranScreenHeader('المصحف الشريف','<button class="btn speaker-button" id="mushafAudio" aria-label="استماع" title="استماع" onclick="audioPanel(activeQ+1,0)">'+speakerIcon()+'</button>')}
function qread(i){if(i<0||i>113){go('quran');return}
 if(pageObserver){pageObserver.disconnect();pageObserver=null}
 const a=Math.min(Q[i].length,Math.max(1,focusAyah||(activeQ===i?activeA:1))),match=versePages.get((i+1)+':'+a)||[],n=(focusPage&&match.includes(focusPage))?focusPage:(activeQ===i&&match.includes(activePg)?activePg:match[0]||1);
 focusAyah=0;focusPage=0;storePrinted(n,i+1,a);
 const horiz=state.mode==='horizontal';shownStart=n;shownEnd=horiz?n:Math.min(n+READER_BATCH-1,604);
 let cards='';for(let p=n;p<=shownEnd;p++)cards+=pageCard(p);
 el.innerHTML=mushafHeader()+'<div class="mushaf-controls"><div class="mushaf-mode"><button class="btn '+(horiz?'active':'')+'" onclick="setMode(\'horizontal\')">صفحات</button><button class="btn '+(!horiz?'active':'')+'" onclick="setMode(\'vertical\')">تمرير</button></div><button class="btn mushaf-counter" id="mushafCurrent" onclick="jumpPrinted()">صفحة '+digit(n)+' / ٦٠٤</button></div>'+(!horiz?'<button id="earlierPrinted" class="btn wide" '+(shownStart===1?'hidden':'')+' onclick="prependPrinted()">عرض الصفحات السابقة</button>':'')+'<div id="reader" class="mushaf-reader">'+cards+'</div>'+(!horiz?'<button id="morePrinted" class="btn wide" '+(shownEnd===604?'hidden':'')+' onclick="appendPrinted()">عرض المزيد من الصفحات</button>':'')+'<div class="bottom mushaf-nav"><button id="mushafPrev" class="btn" '+(n===1?'disabled':'')+' onclick="turnPrinted(-1)">‹ السابق</button><button id="mushafNext" class="btn" '+(n===604?'disabled':'')+' onclick="turnPrinted(1)">التالي ›</button></div><p class="small center">اضغط على الآية للتفسير أو الحفظ أو التلاوة</p>';
 warshFont();
 if(horiz){const p=document.querySelector('#reader');let x=0,y=0;p.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;x=e.changedTouches[0].clientX;y=e.changedTouches[0].clientY},{passive:true});p.addEventListener('touchend',e=>{if(!e.changedTouches.length)return;let dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4){swipeUntil=Date.now()+400;turnPrinted(dx>0?1:-1)}},{passive:true})}
 else if(typeof IntersectionObserver!=='undefined'){const more=document.querySelector('#morePrinted');if(more){pageObserver=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&!more.hidden&&more.getBoundingClientRect().top<=window.innerHeight+500&&more.getBoundingClientRect().bottom>=-500)appendPrinted()},{rootMargin:'500px'});pageObserver.observe(more)}}
}
function setMode(m){if(state.route==='qread'){focusAyah=activeA;focusPage=activePg;state.arg=activeQ}state.mode=m;save('read-mode',m);render();if(state.route==='qread')window.scrollTo(0,0)}
let qScrollTimer;
window.addEventListener('scroll',()=>{if(state.route!=='qread'||state.mode!=='vertical')return;clearTimeout(qScrollTimer);qScrollTimer=setTimeout(()=>{if(state.route!=='qread'||state.mode!=='vertical')return;const nodes=[...document.querySelectorAll('.mushaf-page')];const node=nodes.find(v=>v.getBoundingClientRect().bottom>180);if(node){let p=Number(node.dataset.page);if(p!==activePg){const [s,a]=R[p-1][0];storePrinted(p,s,a);updatePrintedControls()}}},150)},{passive:true});
function verseMarks(){return [...new Set(load('verse-marks',[]).filter(k=>typeof k==='string'&&versePages.has(k)))]}
function versePanel(s,a){save('last-q',s-1);save('last-qayah',a);const key=s+':'+a,marks=verseMarks();modal('سورة '+surahs[s-1]+' · الآية '+digit(a),'<div class="warsh-text arabic" style="font-size:'+state.size+'px">'+safe(Q[s-1][a-1])+'</div><div class="toolbar"><button class="btn" onclick="verseMark('+s+','+a+')">'+(marks.includes(key)?'★ محفوظة':'☆ حفظ الآية')+'</button><button class="btn" onclick="audioPanel('+s+','+a+')">▶ استماع</button></div><h3 class="gold">التفسير الميسر</h3><div id="tafsir">جارٍ تحميل التفسير…</div>');warshFont();getTafsir(s,a)}
function verseMark(s,a){const k=s+':'+a;let m=verseMarks();m=m.includes(k)?m.filter(x=>x!==k):[...m,k];save('verse-marks',m);versePanel(s,a);toast(m.includes(k)?'تم حفظ الآية':'تم حذف العلامة')}
function qmarks(){const m=verseMarks();el.innerHTML=quranScreenHeader('الآيات المحفوظة')+'<div class="list">'+m.map(k=>{let [s,a]=k.split(':').map(Number);return row(surahs[s-1]+' · الآية '+digit(a),'openAyah('+s+','+a+')')}).join('')+'</div>'+(m.length?'':'<p class="empty">لا توجد علامات بعد</p>')}
function modal(title,html){closeModal();const panel=document.createElement('div');panel.id='overlay';panel.className='overlay';panel.innerHTML='<section class="sheet" role="dialog" aria-modal="true"><div class="sheethead"><h2>'+safe(title)+'</h2><button class="btn" onclick="closeModal()">إغلاق</button></div>'+html+'</section>';document.body.appendChild(panel)}
let audioRequest=null,audioObjectURL=null;
function releaseAudio(){
 if(audioRequest){audioRequest.abort();audioRequest=null}
 const p=document.querySelector('#player');
 if(p&&typeof p.pause==='function'){p.pause();p.removeAttribute('src');p.load()}
 if(audioObjectURL){URL.revokeObjectURL(audioObjectURL);audioObjectURL=null}
}
function closeModal(){releaseAudio();const o=document.querySelector('#overlay');if(o)o.remove()}
function getTafsir(s,a){const node=document.querySelector('#tafsir'),refs=V.mapping[s+':'+a]||[],texts=[...new Set(refs.map(k=>V.texts[k]).filter(Boolean))];if(node)node.textContent=texts.join('\n\n')||'التفسير غير متاح لهذه الآية.'}
// Fixed selection of verified Warsh recordings requested by the user. Never reload the full catalog or the old saved list.
const reciters=Object.freeze(V.reciters.map(r=>Object.freeze({...r})));
function audioPanel(s,a){window.audioS=s;window.audioA=a;modal('تلاوة '+surahs[s-1]+(a?' · الآية '+digit(a):''),'<p class="gold">رواية ورش عن نافع</p><p class="reciter-name">'+safe(reciters[0].name)+'</p><audio controls id="player" style="width:100%;margin:12px 0"></audio><div class="toolbar"><button class="btn primary" onclick="playAudio(false)">▶ استماع</button><button class="btn" onclick="playAudio(true)">تحميل للاستماع دون إنترنت</button></div><p id="mediaStatus" class="small">يحتاج البث والتحميل أول مرة إلى اتصال بالإنترنت.</p><button class="btn wide" onclick="audioStoragePanel()">إدارة التلاوات المحمّلة</button>')}
function audioBlobSource(p,blob){if(audioObjectURL)URL.revokeObjectURL(audioObjectURL);audioObjectURL=URL.createObjectURL(blob);p.src=audioObjectURL}
async function boundedAudioBlob(response,controller){
 const size=Number(response.headers.get('content-length'));if(size>AUDIO_FILE_LIMIT)throw Error('audio_size');
 if(!response.body?.getReader)throw Error('audio_stream');
 const reader=response.body.getReader(),chunks=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>AUDIO_FILE_LIMIT){controller.abort();throw Error('audio_size')}chunks.push(value)}
 const type=(response.headers.get('content-type')||'').toLowerCase();
 if(total<500||(!type.includes('audio')&&!type.includes('octet-stream')))throw Error('audio_format');
 return new Blob(chunks,{type})}finally{reader.releaseLock()}
}
async function playAudio(download){
 const p=document.querySelector('#player'),m=document.querySelector('#mediaStatus');if(!p||!m)return;
 releaseAudio();const controller=new AbortController();audioRequest=controller;
 const current=()=>audioRequest===controller&&p.isConnected;
 const timer=setTimeout(()=>controller.abort(),90000);
 const r=reciters[0],s=window.audioS,a=window.audioA,id=a?r.ayah:r.surah,k='audio:'+id+':'+s+':'+a;
 try{
  m.textContent='جارٍ التحميل…';const cached=await cacheGet(k);if(!current())return;
  if(cached instanceof Blob){audioBlobSource(p,cached);m.textContent='متاح على الجهاز';if(!download)p.play().catch(()=>{});return}
  let t=a?r.at:r.st,url=t?.replace('{surah:3}',String(s).padStart(3,'0')).replace('{ayah:3}',String(a).padStart(3,'0'));
  if(!url||!url.startsWith('https://')){const rr=await fetch(api+(a?'/v2/ayahs/'+s+':'+a+'?mushaf=warsh&recitation='+id:'/v2/recitations/'+id+'/surahs/'+s),{signal:controller.signal});if(!rr.ok)throw Error('audio_http');const j=await rr.json();url=a?j.data?.audio?.url:j.data?.url}
  if(!current()||!url?.startsWith('https://'))throw Error('audio_url');
  if(download){
   const rr=await fetch(url,{signal:controller.signal});if(!rr.ok)throw Error('audio_http');
   const blob=await boundedAudioBlob(rr,controller);if(!current())return;
   await cachePut(k,blob);if(!current())return;
   audioBlobSource(p,blob);m.textContent='تم الحفظ داخل التطبيق للاستماع دون الإنترنت';
  }else{
   p.src=url;m.textContent='البث عبر الإنترنت';p.onerror=()=>{if(current())m.textContent='تعذر تشغيل هذا التسجيل. تحقق من الاتصال بالإنترنت.'};
   p.play().catch(()=>{if(current())m.textContent='اضغط زر التشغيل في المشغل'});
  }
 }catch(e){if(current())m.textContent=e.message==='audio_size'?'التسجيل كبير جدًا للتحميل المحدود. يمكنك الاستماع عبر الإنترنت.':e.message==='audio_quota'?'امتلأت مساحة التلاوات المحمّلة. حرّر مساحة من إدارة التلاوات.':'تعذر '+(download?'حفظ التسجيل. تحقق من الاتصال ومساحة التخزين.':'تشغيل التسجيل. تحقق من الإنترنت.')}
 finally{clearTimeout(timer);/* Keep the current token until the panel closes, so media events remain scoped. */}
}
function ibn(){el.innerHTML=head('ابن عاشر')+'<div class="readerhead">المرشد المعين</div><p class="small center">النظم · 317 بيتًا بحسب ترقيم الطبعة</p>'+resume('i2','iread')+bookmarks('i2','iread',I.map(v=>'البيت '+digit(v.n)))+'<div class="list">'+CH.map(c=>row(c[1],"go('iread',"+(c[0]-1)+")")).join('')+'</div>'}
function ibnChapter(i){return CH.filter(c=>c[0]<=i+1).at(-1)}
function ibnVerse(v){const base='ibn_'+String(v.n).padStart(3,'0'),d=window.IBN_IMAGE_DIMS[v.n-1],img=(side,i,alt)=>'<img loading="lazy" decoding="async" width="'+d[i][0]+'" height="'+d[i][1]+'" src="'+base+'_'+side+'.png" alt="'+alt+digit(v.n)+'">';return '<div class="ibnverse">'+img('r',0,'الشطر الأول من البيت ')+img('l',1,'الشطر الثاني من البيت ')+'</div>'}
function ibnPage(p){modal('صفحة المتن الأصلية','<img class="ibn-original" src="ibn_page_'+String(p).padStart(2,'0')+'.png" alt="الصفحة الأصلية من نظم ابن عاشر">')}
function ibnSelect(i){save('last-i2',i);state.arg=i;for(const e of document.querySelectorAll('.ibn-verse-row'))e.classList.toggle('selected',Number(e.dataset.index)===i)}
function ibnMark(i){let a=load('marks-i2',[]);a=a.includes(i)?a.filter(x=>x!==i):[...a,i];save('marks-i2',a);const b=document.querySelector('#ibnMark'+i);if(b){b.textContent=a.includes(i)?'★':'☆';b.setAttribute('aria-label',a.includes(i)?'حذف العلامة':'حفظ البيت')}ibnSelect(i)}
function iread(i){const v=I[i];if(!v){go('ibn');return}save('last-i2',i);const c=ibnChapter(i),start=c[0]-1,index=CH.indexOf(c),end=(CH[index+1]?.[0]||318)-1;document.body.classList.add('ibn-mode');el.innerHTML=head(c[1])+'<div class="ibn-chapter-meta">الأبيات '+digit(start+1)+' – '+digit(end)+'</div><section id="reader" class="ibn-verse-list">'+I.slice(start,end).map(v=>{const n=v.n-1;return '<article id="ibnVerse'+n+'" data-index="'+n+'" class="ibn-verse-row '+(n===i?'selected':'')+'"><div class="ibn-verse-header"><span>البيت '+digit(v.n)+'</span><button id="ibnMark'+n+'" class="ibn-mark" aria-label="'+(marked('i2',n)?'حذف العلامة':'حفظ البيت')+'" onclick="ibnMark('+n+')">'+(marked('i2',n)?'★':'☆')+'</button></div><div role="button" tabindex="0" onclick="ibnSelect('+n+')" onkeydown="if(event.key===\'Enter\')ibnSelect('+n+')">'+ibnVerse(v)+'</div></article>'}).join('')+'</section><details class="panel"><summary>شرح موضوع الأبيات</summary><p>'+safe(c[2])+'</p><p class="small">خلاصة تعليمية للباب، وليست شرحًا تفصيليًا لكل بيت.</p></details><button class="btn wide" onclick="ibnPage('+v.page+')">عرض الصفحة الأصلية</button><div class="bottom"><button class="btn" '+(index===0?'disabled':'')+' onclick="go(\'iread\','+(CH[index-1]?.[0]-1||0)+')">الباب السابق</button><button class="btn" '+(index===CH.length-1?'disabled':'')+' onclick="go(\'iread\','+(CH[index+1]?.[0]-1||0)+')">الباب التالي</button></div>';if(i>start)setTimeout(()=>document.querySelector('#ibnVerse'+i)?.scrollIntoView({block:'start'}),80)}
function nawawi(){el.innerHTML=head('الأربعون النووية')+'<p class="small center">42 حديثًا</p>'+resume('h','hread')+bookmarks('h','hread',hadithNames);extraSearch(hadithNames,'openHadith','البحث عن حديث...',H.map(h=>h.text))}
function hread(i){const h=H[i];if(!h){go('nawawi');return}save('last-h',i);el.innerHTML=head('الحديث '+digit(i+1))+modeButtons()+'<div id="reader" class="readerpanel" style="font-size:'+state.size+'px">'+safe(h.text)+'</div>'+navButtons('hread',i,42)+(state.mode==='vertical'?H.slice(i+1).map((x,j)=>{const n=i+j+1;return '<article class="panel hadith-next" data-hadith="'+n+'"><h3 class="gold">الحديث '+digit(n+1)+'</h3><div class="readerpanel" style="font-size:'+state.size+'px">'+safe(x.text)+'</div><button class="btn" onclick="go(\'hread\','+n+')">اختيار الحديث وحفظه</button></article>'}).join(''):'');setupSwipe('hread',i,42)}
function about(){el.innerHTML=head('المصادر والجودة')+'<div class="brand"><div class="logo"></div><h1>على خُطى الحبيب</h1><p>0.19 · نسخة الويب التجريبية للمراجعة</p></div><div class="panel"><h3>القرآن الكريم</h3>النص: موسوعة القرآن الكريم (Quranpedia.net)، المصحف 4: ورش عن نافع بالعد المدني الأخير، 6214 آية، 604 صفحات؛ لم يتغير النص أو العدّ؛ تُعرض الآيات بخط Scheherazade New 4.500 (رخصة OFL) بالنقط المشرقي. تنسيق القراءة معاد التدفق؛ يحتاج عرض الضبط إلى مراجعة مختص قبل النشر. التفسير الميسر: مجمع الملك فهد، بواسطة Quranpedia، إصدار البيانات 25 ديسمبر 2026؛ ربط التفسير مطابق لخريطة أرقام الآيات الخاصة بورش. النص والخط والتفسير متاحة دون اتصال. حُفظت صور المصحف الأصلية في أرشيف المصدر خارج حزمة التطبيق، وتُعرض 604 وحدات قراءة مرتبطة بمواضعها الأصلية دون تكرار الآيات أو حذفها. التلاوات برواية ورش فقط: محمود خليل الحصري، من تسجيلات المصحف المرتل المعتمدة في فهرس Quranpedia وMP3Quran. تحتاج إلى الإنترنت للاستماع الأول أو التحميل.</div><div class="panel"><h3>الأذكار والأدعية</h3>تمت توسعة المحتوى بالاسترشاد بفصول حصن المسلم (رسالة الحرمين وموقع السبيل): 23 ذكرًا للصباح، 21 للمساء، 15 للنوم (فُصلت التسبيحات الثلاث للعدّ)، 4 للاستيقاظ، و13 عقب الصلاة (منها ذكران بحسب وقت الصلاة). 70 عنوانًا للدعاء مع صيغ إضافية، و52 مجموعة آيات تتضمن أدعية قرآنية من نص ورش. مُراجعة النصوص على حصن المسلم المنشور بموقع رسالة الحرمين؛ التخريج محفوظ في بيانات المشروع وليس في واجهة القراءة. ذُكر السياق الضروري لبعض الصيغ. القوائم مختارات، ولا يعني العدد أن هذه الأذكار واجبة أو أن الأدعية محصورة فيها. العدّ حسب العدد المروي، والانتقال التلقائي بعد إتمامه، مع السابق والتالي دون إتلاف العدّ المحفوظ. لا عدّاد للأدعية التي لا يرد لها عدد مخصوص. يظهر بيان مختصر للذكر المرتبط بوقت خاص، مع التنقل المعتاد. ويبقى زر إقرار العدد اليومي للأذكار ذات العدد اليومي فقط. يلزم مراجعة علمية قبل النشر.</div><div class="panel"><h3>ابن عاشر</h3>النظم الأصلي من طبعة صلاح المجذوب (الإصدار الثالث، 1433 هـ) المنشورة عبر English Mahdara، 317 بيتًا بحسب ترقيمها. الأبيات مصوّرة من الصفحات الأصلية حرفيًا دون إعادة كتابة، مع إمكانية عرض الصفحة كاملة. الشرح ملخص للأبواب، ويحتاج شرح كل بيت إلى إضافة ومراجعة.</div><div class="panel"><h3>الأربعون النووية</h3>42 حديثًا بالمتن دون شرح أو تخريج في شاشة القراءة. تمت مقابلة النص مع متن الأربعين النووية المنشور في Islamhouse.com/ar/books/5271، وراجعت اختلافات الألفاظ بالرجوع إلى مصادر الحديث. يلزم اعتماد المراجعة العلمية قبل النشر العام.</div><div class="panel"><h3>حالة الإصدار</h3><button class="btn wide" onclick="audioStoragePanel()">إدارة التلاوات المحمّلة</button>التطبيق قابل للاختبار وليس إصدار نشر نهائيًا. يلزم اختبار الإنترنت والتلاوات والتخزين على أجهزة فعلية، ومراجعة علمية للمحتوى، قبل أي نشر عام. هذه نسخة ويب قابلة للتثبيت من Safari. تعمل القراءة دون إنترنت بعد تجهيزها؛ وتحتاج التلاوات غير المحمّلة إلى الإنترنت.</div>'}
function render(){if(state.route!=='quran')releaseTemporaryMemory();if(guidedTimer!==null){clearTimeout(guidedTimer);guidedTimer=null}guidedBusy=false;document.body.classList.remove('guided-mode','dua-mode','surah-mode','ibn-mode');if(pageObserver){pageObserver.disconnect();pageObserver=null}closeModal();switch(state.route){case'home':home();break;case'adhkar':adhkar();break;case'duas':duas();break;case'dua':dua(state.arg);break;case'guided':guidedRead(state.arg);break;case'category':category(state.arg);break;case'dailyread':dailyread(state.arg);break;case'surahOnly':surahOnly(state.arg);break;case'quran':quran();break;case'qread':qread(state.arg);break;case'qmarks':qmarks();break;case'ibn':ibn();break;case'iread':iread(state.arg);break;case'nawawi':nawawi();break;case'hread':hread(state.arg);break;case'about':about();break;default:home()}}
state.mode=load('read-mode','horizontal')==='vertical'?'vertical':'horizontal';state.size=Math.max(17,Math.min(36,load('size',23)));setTimeout(render,400);
