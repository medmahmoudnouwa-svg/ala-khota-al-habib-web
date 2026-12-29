'use strict';
(()=>{
  let ready=false, failed=false;
  const installed=()=>window.navigator.standalone===true||window.matchMedia('(display-mode: standalone)').matches;
  const message=()=>ready?'القراءة جاهزة دون إنترنت':failed?'تعذر تجهيز القراءة؛ أعد المحاولة عند توفر الاتصال':'جارٍ تجهيز القراءة دون إنترنت…';
  function refresh(){document.querySelectorAll('[data-pwa-state]').forEach(n=>n.textContent=message())}
  function help(){
    let d=document.querySelector('#pwa-dialog');
    if(!d){
      d=document.createElement('dialog');d.id='pwa-dialog';d.dir='rtl';
      d.innerHTML='<h2>تثبيت التطبيق</h2><p>على iPhone: افتح الرابط في Safari، واضغط مشاركة، ثم «إضافة إلى الشاشة الرئيسية» (واختر الفتح كتطبيق ويب إذا ظهر الخيار).</p><p data-pwa-state role="status"></p><p>اترك التطبيق مفتوحًا حتى تكتمل القراءة دون إنترنت. التلاوات غير المحمّلة تحتاج إلى الإنترنت. قد يحذف النظام بعض بيانات المواقع عند انخفاض مساحة التخزين.</p><button class="pwa-help" id="pwa-retry">إعادة المحاولة</button><button class="pwa-help" id="pwa-close">إغلاق</button>';
      document.body.append(d);d.querySelector('#pwa-close').onclick=()=>d.close();
      d.querySelector('#pwa-retry').onclick=()=>{location.reload()};
    }
    refresh();d.showModal();
  }
  const originalHome=home, originalAbout=about;
  home=function(){originalHome();const f=document.querySelector('.home-footer');if(!f)return;
    const box=document.createElement('div');box.style.width='100%';
    const b=document.createElement('button');b.className='pwa-help';b.textContent=installed()?'القراءة دون إنترنت':'تثبيت التطبيق';b.onclick=help;
    const s=document.createElement('span');s.className='pwa-status';s.setAttribute('data-pwa-state','');s.setAttribute('role','status');box.append(b,s);f.append(box);refresh();
  };
  about=function(){originalAbout();const b=document.createElement('button');b.className='pwa-help';b.textContent='التثبيت والقراءة دون إنترنت';b.onclick=help;el.append(b)};
  if(!('serviceWorker' in navigator)){failed=true;refresh();return}
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(reg=>{
    function observe(w){if(!w)return;w.addEventListener('statechange',()=>{if(w.state==='redundant'&&!ready){failed=true;refresh()}})}
    observe(reg.installing);reg.addEventListener('updatefound',()=>observe(reg.installing));
    return navigator.serviceWorker.ready;
  }).then(()=>{ready=true;failed=false;refresh()}).catch(()=>{failed=true;refresh()});
})();
