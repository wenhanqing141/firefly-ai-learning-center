(() => {
  const square=document.body.classList.contains('square-page');
  const nav=document.querySelector('.topnav'),menu=nav.querySelector('.mobile-menu');
  const links=[...nav.querySelectorAll('.nav-links a')];
  const targets=links.map(link=>document.querySelector(link.hash));
  const closeMenu=()=>{
    nav.classList.remove('nav-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','展开导航');
  };
  document.addEventListener('click',e=>{if(!menu.contains(e.target))closeMenu()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('nav-open')){closeMenu();menu.focus()}});
  let pending=false;
  function update(){
    pending=false;nav.classList.toggle('raised',scrollY>8);
    if(square)return;
    const top=nav.getBoundingClientRect().bottom + Math.min(120,innerHeight*.22);
    let active=0;
    targets.forEach((section,i)=>{if(section.getBoundingClientRect().top<=top)active=i});
    if(scrollY>1&&scrollY+innerHeight>=document.documentElement.scrollHeight-5)active=targets.length-1;
    links.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
  for(const event of ['scroll','resize','pageshow','hashchange']){
    window.addEventListener(event,()=>{if(!pending){pending=true;requestAnimationFrame(update)}},{passive:true});
  }
  update();
  for(const group of document.querySelectorAll('.module-tabs,.filter')){
    group.addEventListener('keydown',e=>{
      const vertical=group.getAttribute('aria-orientation')==='vertical';
      const key=vertical?({ArrowUp:'ArrowLeft',ArrowDown:'ArrowRight'}[e.key]||e.key):e.key;
      if(!['ArrowRight','ArrowLeft','Home','End'].includes(key))return;
      const options=[...group.querySelectorAll('button')],i=options.indexOf(e.target);
      if(i<0)return;
      e.preventDefault();
      const next=key==='End'?options.length-1:key==='Home'?0:(i+(key==='ArrowLeft'?-1:1)+options.length)%options.length;
      options[next].focus({preventScroll:true});options[next].click();
    });
  }
  if(square){window.dispatchEvent(new Event('scroll'));return}
  document.querySelectorAll('.portal-action').forEach(button=>{
    button.classList.add('pill');
    if(!button.querySelector('svg'))button.insertAdjacentHTML('beforeend','{{icon:arrow-right-up-line}}');
  });
})();

// Animate only the first scroll into view. The initial viewport and filter results stay ready to use.
(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches || !('IntersectionObserver' in window))return;

  // Some text columns switch to display:contents, so observe their visible groups.
  const items=document.querySelectorAll(`
    .entry-scenes > .story, .portal-module-name,
    .library > .section-copy, .collection > .tools, .resource-gallery > .resource-card,
    .module-upgrade > .feature-media, .module-upgrade :is(.section-copy,.a4-copy) > :is(.module-heading,h2,.module-tabs,.module-actions)
  `);
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting,boundingClientRect} of entries){
      if(!isIntersecting && target.isConnected)continue;
      observer.unobserve(target);
      if(!isIntersecting || boundingClientRect.top<0 || target.matches(':focus-within')){
        delete target.dataset.reveal;
        continue;
      }
      target.dataset.reveal='enter';
    }
  });

  const belowFold=[...items].filter(el=>el.getBoundingClientRect().top>=innerHeight);
  for(const el of belowFold){
    el.dataset.reveal='pending';
    observer.observe(el);
  }
  document.addEventListener('focusin',event=>{
    const el=event.target.closest('[data-reveal]');
    if(!el)return;
    observer.unobserve(el);
    delete el.dataset.reveal;
  });
  document.addEventListener('animationend',event=>{
    if(event.animationName==='portal-reveal')delete event.target.dataset.reveal;
  });
  reduced.addEventListener('change',()=>{
    observer.disconnect();
    document.querySelectorAll('[data-reveal]').forEach(el=>delete el.dataset.reveal);
  },{once:true});
})();
