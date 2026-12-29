'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium,webkit,devices}=require('playwright');
const root=path.join(__dirname,'_site'),assets=JSON.parse(fs.readFileSync(path.join(__dirname,'offline-assets.json')));
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.ttf':'font/ttf'};
let blocked=false;
const basePath='/habib-web/';
const server=http.createServer((req,res)=>{
 if(blocked){res.writeHead(503);return res.end('Offline')}
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(basePath)){res.writeHead(404);return res.end()}
 const n=decodeURIComponent(u.pathname.slice(basePath.length))||'index.html';
 if(!assets.includes(n)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',types[path.extname(n)]||'text/plain');res.setHeader('Cache-Control','no-store');fs.createReadStream(path.join(root,n)).pipe(res)
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+basePath;
 try{
  for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
   if(process.env.BROWSER && process.env.BROWSER!==name)continue;
   const browser=await engine.launch(name==='chromium'&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}:{});
   const context=await browser.newContext(name==='webkit'?{...devices['iPhone 13']}:{...devices['Pixel 7']});
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000);
   let passes=0;
   async function check(label,fn){await fn();passes++;console.log('PASS '+name+' | '+label)}
   const route=async js=>{await page.evaluate(js);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(r)))};
   const q=s=>page.locator(s);
   try{
    await check('Home and mobile RTL',async()=>{await page.goto(url);await q('.home-dua-text').first().waitFor();assert.equal(await q('.tile').count(),4);assert.equal(await q('html').getAttribute('dir'),'rtl');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2))});
    await check('Install manifest and icons',async()=>{const manifest=await page.evaluate(async()=>await (await fetch('manifest.webmanifest')).json());assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'./');assert.equal(manifest.icons.length,2);for(const i of manifest.icons){assert.equal((await page.request.get(new URL(i.src,url).href)).status(),200)}await page.getByRole('button',{name:'تثبيت التطبيق'}).click();assert(await q('#pwa-dialog').isVisible());await page.getByRole('button',{name:'إغلاق',exact:true}).click()});
    await check('All offline cache assets',async()=>{await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:120000});const keys=await page.evaluate(async()=>{const c=await caches.open('habib-pwa-0.19-v1');return (await c.keys()).map(x=>new URL(x.url).pathname.split('/').at(-1)).sort()});assert.deepEqual(keys,[...assets].sort());assert((await q('[data-pwa-state]').first().innerText()).includes('جاهزة'))});
    await check('Quran search, reading, tafsir',async()=>{await route("go('quran')");assert.equal(await q('#results .entry').count(),114);for(const x of ['2:254','٢:٢٥٤','۲:۲۵۴']){await q('#search').fill(x);assert((await q('#results').innerHTML()).includes('openAyah(2,254)'))}await route('goPrintedPage(1)');assert.equal(await q('.mushaf-reading-ayah').count(),7);await q('.mushaf-reading-ayah').first().click();assert((await q('#tafsir').innerText()).length>12);await route('closeModal()')});
    await check('Recitation counter and no removed skip control',async()=>{await route("go('adhkar')");assert.equal(await q('.entry').count(),11);await route('openCategory(0);guidedReset(0)');await q('#guidedCounter').click();await page.waitForFunction(()=>guidedProgress(0).index===1);assert.equal(await page.getByText('لا ينطبق هذا الوقت الآن',{exact:true}).count(),0)});
    await check('70 duas, Ibn Ashir, 42 hadiths',async()=>{await route("go('duas')");assert.equal(await q('#results .entry').count(),70);await route("go('iread',0)");await page.waitForFunction(()=>{const i=document.querySelector('.ibnverse img');return i?.complete&&i.naturalWidth>0});await route("go('nawawi')");assert.equal(await q('#results .entry').count(),42)});
    await check('Offline reload, Quran, Ibn images and progress',async()=>{blocked=true;if(name==='chromium'){await context.setOffline(true);await page.reload({waitUntil:'load'})}else{await page.goto(url+'index.html?offline-test=1',{waitUntil:'load'})};await route("go('quran');goPrintedPage(1)");assert.equal(await q('.mushaf-reading-ayah').count(),7);await route("go('iread',0)");await page.waitForFunction(()=>{const i=document.querySelector('.ibnverse img');return i?.complete&&i.naturalWidth>0});assert.equal(await page.evaluate('guidedProgress(0).index'),1);await route("go('nawawi')");assert.equal(await q('#results .entry').count(),42);assert.deepEqual(errors,[])});
    console.log(name+': '+passes+'/7 passed');
   }finally{blocked=false;await browser.close()}
  }
 }finally{server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
