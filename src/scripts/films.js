/* Single clips loop. Scene lists advance on playback completion while visible. */
(()=>{
 if(document.body.classList.contains('square-page'))return;
 const films={{films:catalog}};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const urls=new Map(),states=new Set();
 const playerIcons={
  play:'{{icon:play-fill}}',pause:'{{icon:pause-fill}}',
  expand:'{{icon:fullscreen-line}}',collapse:'{{icon:fullscreen-exit-line}}',
  muted:'{{icon:volume-mute-line}}',sound:'{{icon:volume-up-line}}',close:'{{icon:close-line}}'
 };
 const icon=name=>playerIcons[name];
 const expand=icon('expand');
 function source(id){
  if(films[id].url)return films[id].url;
  if(!urls.has(id)){
   const base=document.getElementById('motion-'+id).textContent;
   let bytes;
   if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(base);
   else{
    const raw=atob(base);
    bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   }
   urls.set(id,URL.createObjectURL(new Blob([bytes],{type:'video/mp4'})));
  }
  return urls.get(id);
 }
 function control(name,cls,content){
  const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML=content;
  if(name){b.title=name;b.setAttribute('aria-label',name)}
  return b;
 }
 const lightbox=document.createElement('dialog');
 lightbox.className='film-dialog home-film';
 lightbox.setAttribute('aria-labelledby','film-title');
 lightbox.setAttribute('aria-describedby','film-description');
 lightbox.innerHTML='<h2 id="film-title" class="film-sr"></h2><div class="film-theater"><video playsinline muted loop></video><div class="wide-tools"></div><button type="button" class="film-close" aria-label="关闭演示">'+icon('close')+'</button></div><p class="film-sr" id="film-description"></p>';
 document.body.append(lightbox);
 const zoom=lightbox.querySelector('video'),theater=lightbox.querySelector('.film-theater');
 const tools=lightbox.querySelector('.wide-tools');
 const resume=control('暂停视频','film-dialog-play',icon('pause'));
 const sound=control('开启声音','film-sound','');
 const full=control('全屏播放','film-dialog-full',expand);
 tools.append(resume,sound,full);
 function soundState(){
  const quiet=zoom.muted||zoom.volume===0;
  sound.innerHTML=icon(quiet?'muted':'sound');
  sound.title=quiet?'开启声音':'静音';
  sound.setAttribute('aria-label',sound.title);
  sound.setAttribute('aria-pressed',String(!quiet));
 }
 sound.onclick=()=>{
  if(!zoom.volume){zoom.volume=1;zoom.muted=false}
  else zoom.muted=!zoom.muted;
  soundState();
 };
 zoom.addEventListener('volumechange',soundState);
 function updateWide(){
  resume.innerHTML=icon(zoom.paused?'play':'pause');
  resume.title=zoom.paused?'继续播放':'暂停视频';
  resume.setAttribute('aria-label',resume.title);
 }
 for(const event of ['play','pause'])zoom.addEventListener(event,updateWide);
 resume.onclick=()=>{if(zoom.paused)zoom.play().catch(updateWide);else zoom.pause()};
 zoom.onclick=()=>resume.click();
 // Fullscreen the presentation, keeping its own controls in place.
 const expanded=()=>document.fullscreenElement===theater||lightbox.classList.contains('cinema');
 let idleTimer;
 function revealTools(){
  clearTimeout(idleTimer);
  theater.classList.remove('idle');
  if(lightbox.open&&!reduce.matches&&!zoom.paused){
   idleTimer=setTimeout(()=>{
    if(lightbox.open&&!zoom.paused&&!theater.querySelector('button:focus-visible'))theater.classList.add('idle')
   },2200)
  }
 }
 for(const event of ['pointermove','pointerdown','focusin','keydown'])theater.addEventListener(event,revealTools);
 for(const event of ['play','pause'])zoom.addEventListener(event,revealTools);
 function fullState(){
  revealTools();
  full.title=expanded()?'退出全屏':'全屏播放';
  full.setAttribute('aria-label',full.title);
  full.setAttribute('aria-pressed',String(expanded()));
  full.innerHTML=expanded()?icon('collapse'):expand;
 }
 async function leaveFull(){
  if(document.fullscreenElement===theater)await document.exitFullscreen().catch(()=>{});
  lightbox.classList.remove('cinema');fullState();
 }
 full.onclick=async()=>{
  if(expanded())return leaveFull();
  try{await theater.requestFullscreen()}
  catch{lightbox.classList.add('cinema')}
  fullState();
 };
 document.addEventListener('fullscreenchange',fullState);
 let current=null;
 lightbox.querySelector('.film-close').onclick=async()=>{
  if(expanded())await leaveFull();
  lightbox.close();
 };
 lightbox.addEventListener('cancel',e=>{if(expanded()){e.preventDefault();leaveFull()}});
 lightbox.onclick=e=>{if(e.target===lightbox)lightbox.close()};
 lightbox.onclose=()=>{
  const position=zoom.currentTime,playing=!zoom.paused;
  leaveFull();zoom.pause();zoom.muted=true;
  if(current)current.follow(position,playing);
  current=null;zoom.removeAttribute('src');zoom.load();
  states.forEach(sync=>sync());
 };
 const players=new Map();
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(e=>players.get(e.target)?.setVisible(e.isIntersecting&&e.intersectionRatio>=.31));
 },{threshold:[0,.31,.62]});
 function mount(root){
  const mini=root.hasAttribute('data-story');
  const holder=mini?root.querySelector('.mini'):document.createElement('div');
  const clip=document.createElement('video');
  clip.className='film-clip';clip.preload='none';clip.playsInline=true;clip.muted=true;clip.defaultMuted=true;clip.disablePictureInPicture=true;
  const toggle=control('',mini?'story-toggle':'film-toggle','');
  const section=root.closest('.portal-section');
  const frame=mini?root.querySelector('.story-frame'):holder;
  const tools=document.createElement('div');
  tools.className='film-tools';
  let key,info,visible=false,requested=!reduce.matches,inFlight=0;
  const start=mini?(root.dataset.story==='make'?'idea':root.dataset.story):root.dataset.film;
  const tabs=section?[...section.querySelectorAll('.module-tabs [data-clip]')]:[];
  clip.loop=!tabs.length;
  let activeTab,progressFrame=0;
  function paintProgress(){
   if(!activeTab)return;
   const duration=Number.isFinite(clip.duration)&&clip.duration>0?clip.duration:info.duration;
   const fraction=Math.max(0,Math.min(1,clip.currentTime/duration));
   const fixed=reduce.matches||(!requested&&!fraction);
   activeTab.style.setProperty('--scene-progress',fixed?'1':fraction.toFixed(5));
  }
  function followProgress(){
   cancelAnimationFrame(progressFrame);
   paintProgress();
   if(!clip.paused&&!clip.ended&&!reduce.matches&&visible){
    progressFrame=requestAnimationFrame(followProgress);
   }
  }
  function selectTab(id){
   cancelAnimationFrame(progressFrame);
   activeTab=tabs.find(tab=>tab.dataset.clip===id);
   for(const tab of tabs){
    const selected=tab===activeTab;
    tab.setAttribute('aria-selected',String(selected));
    tab.tabIndex=selected?0:-1;
    tab.style.removeProperty('--scene-progress');
   }
   root.setAttribute('aria-labelledby',activeTab.id);
  }
  // Keep one opaque frame over the player until the next scene can actually paint.
  const poster=tabs.length?new Image():null;
  let outgoing,fade,sharpen,posterTimer;
  function stopBlend(){
   clearTimeout(posterTimer);
   if(fade){fade.onfinish=null;fade.cancel();fade=null}
   sharpen?.cancel();sharpen=null;
  }
  function clearTransition(){
   stopBlend();
   outgoing?.remove();outgoing=null;
  }
  function holdScene(){
   if(outgoing&&!fade)return; // Still waiting for a frame. Keep the last visible scene.
   const image=clip.readyState>=2&&clip.videoWidth?clip:poster;
   if(image===poster&&!poster.naturalWidth)return;
   const layer=outgoing||document.createElement('canvas');
   if(!outgoing){
    layer.width=clip.videoWidth||poster.naturalWidth;
    layer.height=clip.videoHeight||poster.naturalHeight;
    layer.className='film-outgoing';layer.setAttribute('aria-hidden','true');
   }
   const ctx=layer.getContext('2d');
   if(!ctx)return;
   // On rapid clicks, continue from the blend on screen instead of jumping to either clip.
   if(fade){
    ctx.globalAlpha=1-Number(getComputedStyle(layer).opacity);
    stopBlend();
   }
   ctx.drawImage(image,0,0,layer.width,layer.height);
   if(!outgoing){outgoing=layer;holder.insertBefore(layer,tools)}
  }
  function revealScene(){
   if(!outgoing||fade)return;
   clearTimeout(posterTimer);
   // Keep the incoming layer opaque. Stagger focus so the two sets of text don't compete.
   sharpen=clip.animate([{filter:'blur(2px)'},{filter:'blur(0px)'}],{duration:350,easing:'ease-in-out'});
   fade=outgoing.animate([
    {opacity:1,filter:'blur(0px)'},
    {opacity:.65,filter:'blur(2.5px)',offset:.35},
    {opacity:0,filter:'blur(3px)'}
   ],{duration:520,easing:'cubic-bezier(.36,0,.22,1)',fill:'forwards'});
   fade.onfinish=clearTransition;
  }
  function revealPoster(){
   if(poster?.complete&&(!requested||clip.error||!posterTimer))revealScene();
  }
  if(mini){
   holder.append(clip);holder.onclick=showWide;
   clip.setAttribute('aria-hidden','true');
  }else{
   holder.className='film-stage';
   holder.append(clip);root.prepend(holder);
   clip.onclick=()=>toggle.click();
  }
  tools.append(toggle);
  frame.append(tools);
  // Buttons overlay the image only on interaction and never reserve a row.
  let hideTimer;
  function showButtons(){
   clearTimeout(hideTimer);frame.classList.add('show-buttons');
   hideTimer=setTimeout(()=>frame.classList.remove('show-buttons'),1800);
  }
  frame.addEventListener('pointermove',showButtons);
  frame.addEventListener('pointerenter',showButtons);
  frame.addEventListener('pointerdown',showButtons);
  frame.addEventListener('pointerleave',()=>frame.classList.remove('show-buttons'));
  function ensureSource(){if(!clip.hasAttribute('src'))clip.src=source(key)}
  function controls(){
   const state=requested?'暂停':'播放';
   const svg=requested?'pause':'play';
   if(toggle.dataset.icon!==svg){toggle.dataset.icon=svg;toggle.innerHTML=icon(svg)}
   toggle.title=state+'演示';toggle.setAttribute('aria-label',info.title+'，'+toggle.title);
   root.classList.toggle('film-stopped',!requested);
  }
  function sync(){
   controls();paintProgress();
   const onscreen=visible&&!document.hidden&&!current;
   if(outgoing&&(!onscreen||reduce.matches))clearTransition();
   const seq=++inFlight;
   if(!requested||!onscreen){if(!clip.paused)clip.pause();revealPoster();return}
   if(activeTab&&clip.ended&&!reduce.matches){
    const next=tabs[(tabs.indexOf(activeTab)+1)%tabs.length];
    choose(next.dataset.clip);
    return;
   }
   ensureSource();
   if(clip.paused)clip.play().catch(err=>{
    if(seq!==inFlight||err.name==='AbortError')return;
    requested=false;controls();paintProgress();revealPoster();
   });
  }
  toggle.onclick=()=>{
   if(!requested&&clip.ended)clip.currentTime=0;
   requested=!requested;sync();
  };
  function showWide(){
   if(current)return;
   current={follow(position,playing){
    ensureSource();clip.currentTime=position;
    requested=playing&&(!reduce.matches||requested);
   }};
   states.forEach(fn=>fn());
   lightbox.querySelector('h2').textContent=info.title;
   lightbox.querySelector('p').textContent=info.alt;
   zoom.poster=info.poster;zoom.src=source(key);zoom.setAttribute('aria-label',info.alt);zoom.muted=true;soundState();
   zoom.currentTime=clip.currentTime;lightbox.showModal();updateWide();fullState();zoom.play().catch(updateWide);
  }
  function choose(id){
   if(tabs.length){
    if(activeTab&&key!==id&&visible&&!reduce.matches&&!document.hidden&&!current)holdScene();
    selectTab(id);
    // Paused scenes use their still. On slow connections, avoid holding a stale frame indefinitely.
    clearTimeout(posterTimer);
    if(outgoing)posterTimer=setTimeout(()=>{posterTimer=0;revealPoster()},1200);
    poster.src=films[id].poster;
   }
   ++inFlight;clip.pause();key=id;info=films[id];
   root.dataset.film=id;clip.removeAttribute('src');clip.poster=info.poster;clip.load();
   if(mini)holder.setAttribute('aria-label','放大观看'+info.title+'。'+info.alt);
   else clip.setAttribute('aria-label',info.alt);
   sync();
  }
  for(const tab of tabs){
   const label=tab.querySelector('.scene-title'),note=tab.querySelector('.scene-note');
   label.id=tab.id+'-title';note.id=tab.id+'-note';
   tab.setAttribute('aria-labelledby',label.id);
   tab.setAttribute('aria-describedby',note.id);
   tab.addEventListener('click',()=>{
    if(tab!==activeTab)choose(tab.dataset.clip);
   });
  }
  if(tabs.length){
   poster.onload=poster.onerror=revealPoster;
   clip.addEventListener('error',revealPoster);
   clip.addEventListener('playing',()=>{
    if(!clip.paused&&clip.readyState>=2)revealScene();
    followProgress();
   });
   clip.addEventListener('pause',followProgress);
   clip.addEventListener('seeked',paintProgress);
   clip.addEventListener('ended',()=>{
    if(!clip.ended)return;
    if(reduce.matches)requested=false;
    sync();
   });
  }
  reduce.addEventListener('change',()=>{
   if(reduce.matches)requested=false;
   sync();
  });
  choose(start);states.add(sync);
  players.set(root,{setVisible(on){visible=on;sync()}});
  observer.observe(root);
 }
 // Extra diffuse surround in the three larger panels lets us match the
 // apparent type size in App Creation across responsive layouts.
 const sample=document.querySelector('#apps .module-heading');
 const panels=[...document.querySelectorAll(':is(#superboard,#research,#evaluation) .feature-media')];
 if(sample&&panels.length){
  const fitPanels=()=>{
   const base=sample.getBoundingClientRect().width;
   for(const panel of panels){
    const width=panel.getBoundingClientRect().width;
    if(width>0&&base>0){
     const limit=panel.closest('#superboard')?1.625:1.57;
     const factor=Math.min(limit,Math.max(1,base/width*(.90*25)/(.63*22)));
     panel.style.setProperty('--panel-scale',factor.toFixed(4))
    }
   }
  };
  const sizeWatcher=new ResizeObserver(fitPanels);
  for(const panel of panels){panel.dataset.adaptive='';sizeWatcher.observe(panel)}
  sizeWatcher.observe(sample);fitPanels()
 }
 // Only the outer white card follows the video height. The frame has a fixed radius.
 const storyCorners=new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries){
   if(contentRect.height>0)target.closest('.story').style.setProperty('--story-curve',(contentRect.height*.145).toFixed(2)+'px');
  }
 });
 document.querySelectorAll('.story-frame').forEach(frame=>storyCorners.observe(frame));
 document.querySelectorAll('[data-story],.feature-media').forEach(mount);
 document.addEventListener('visibilitychange',()=>states.forEach(sync=>sync()));
 window.addEventListener('pageshow',()=>states.forEach(sync=>sync()));
})();
