/* Adapt the existing two assistants to the supplied shared dialogue design. */
(()=>{'use strict';
const portal=document.querySelector('#firefly-chat-dialog'),space=document.querySelector('#assistantPanel'),panel=portal||space;if(!panel)return;
const isPortal=!!portal,find=s=>panel.querySelector(s),add=(el,cls)=>{el?.classList.add(cls);return el};
const chatIcon='{{icon:chat-3-line}}';
const editIcon='{{icon:edit-box-line}}';
const collapseIcon='{{icon:sidebar-fold-line}}';
const expandIcon='{{icon:expand-diagonal-line}}';
const sendIcon='{{icon:send-plane-fill}}';
function button(cls,label,svg){const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',label);b.innerHTML=svg;return b}
add(panel,'ff-dialog');const layout=add(find(isPortal?'.firefly-chat-layout':'.v5-ai-layout'),'ff-layout'),sidebar=add(find(isPortal?'.firefly-chat-history':'.v5-ai-records'),'ff-sidebar'),main=add(find(isPortal?'.firefly-chat-shell':'.v5-ai-main'),'ff-main'),toolbar=add(find(isPortal?'.firefly-chat-header':'.assistant-title'),'ff-toolbar'),composer=add(find(isPortal?'.firefly-chat-compose':'#assistantComposer'),'ff-composer');
add(find(isPortal?'.firefly-compose-box':'.v5-ai-composer-box'),'ff-compose-box');add(find(isPortal?'.firefly-chat-messages':'#aiHistory'),'ff-messages');
const brand=document.createElement('div');brand.className='ff-brand';
if(isPortal){const image=find('.firefly-chat-header>img'),copy=find('.firefly-chat-header>div');const subtitle=document.createElement('p');subtitle.textContent='超级学习智能体';copy.append(subtitle);brand.append(image,copy);find('.firefly-history-heading').replaceChildren(brand);sidebar.prepend(brand);find('.firefly-history-heading').remove();}
else{const identity=find('.assistant-identity');brand.append(...identity.childNodes);identity.remove();main.prepend(toolbar);sidebar.prepend(brand);find('.assistant-name').textContent='萤火虫';find('.assistant-identity-copy p').textContent='超级学习智能体';add(find('.v5-ai-recommend'),'ff-learning-tools');}
const close=add(find(isPortal?'.firefly-chat-close':'#closeAI'),'ff-close');const oldHistory=find(isPortal?'.firefly-history-toggle':'#historyAI');add(oldHistory,'ff-history-toggle');oldHistory.innerHTML=collapseIcon;oldHistory.setAttribute('aria-label','展开对话历史');
const collapse=button('ff-sidebar-toggle','收起对话历史',collapseIcon),fullscreen=button('ff-fullscreen','收起对话',expandIcon);
brand.append(collapse);toolbar.append(fullscreen,close);toolbar.prepend(oldHistory);
const mobileBrand=brand.cloneNode(true);mobileBrand.className='ff-mobile-brand';mobileBrand.querySelector('button')?.remove();mobileBrand.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));toolbar.insertBefore(mobileBrand,fullscreen);
let collapsed=false;
function sidebarState(hidden){collapsed=hidden;panel.classList.toggle('ff-sidebar-collapsed',hidden);panel.classList.remove('history-open','v5-history-open');main.inert=false;toggle.setAttribute('aria-expanded','false');if(!hidden&&innerWidth<=700){panel.classList.add(isPortal?'history-open':'v5-history-open');toggle.setAttribute('aria-expanded','true')}toggle.focus({preventScroll:true})}
collapse.addEventListener('click',()=>sidebarState(true));
// Replace the old toggle target so desktop collapse and narrow-screen history share one state.
const toggle=oldHistory.cloneNode(true);oldHistory.replaceWith(toggle);toggle.removeAttribute('onclick');toggle.addEventListener('click',()=>{if(innerWidth>700){collapsed=false;panel.classList.remove('ff-sidebar-collapsed');collapse.focus()}else{const name=isPortal?'history-open':'v5-history-open',open=panel.classList.toggle(name);toggle.setAttribute('aria-expanded',String(open));main.inert=false;if(open)sidebar.querySelector('.ff-new').focus()}});
fullscreen.addEventListener('click',()=>close.click());
const fresh=add(find(isPortal?'.firefly-chat-new':'.v5-ai-new'),'ff-new');fresh.innerHTML=editIcon+'<span>新对话</span>';
if(!isPortal)sidebar.insertBefore(fresh,brand.nextSibling);
let heading=find(isPortal?'.ff-section-label':'.v5-ai-records>h2');if(!heading){heading=document.createElement('h3');sidebar.insertBefore(heading,find('.firefly-history-list'))}heading.className='ff-section-label';heading.textContent='最近';
const list=add(find(isPortal?'.firefly-history-list':'#v5AIRecords'),'ff-thread-list');
function decorateThreads(){for(const node of list.querySelectorAll('button')){if(!isPortal&&node.getAttribute('onclick')==='newConversation()'){node.remove();continue}add(node,'ff-thread');if(!node.querySelector('.ff-thread-icon')){const span=document.createElement('span');span.className='ff-thread-icon';span.innerHTML=chatIcon;node.prepend(span)}}}
decorateThreads();new MutationObserver(decorateThreads).observe(list,{childList:true});
const send=find(isPortal?'.firefly-chat-compose button[type=submit]':'#assistantComposer .send');add(send,'ff-submit');send.innerHTML=sendIcon;
if(!isPortal){const originalRender=renderAI;renderAI=function(){originalRender();find('#assistantComposer .send').innerHTML=sendIcon;decorateThreads()};
 const tools=find('.ff-learning-tools');tools?.remove();const toolsButton=button('ff-tools-toggle','上传本地资源','{{icon:add-line}}');find('.ff-compose-box').append(toolsButton);toolsButton.addEventListener('click',()=>window.ffPickAttachment(find('.ff-compose-box')));
 const oldNew=newConversation;newConversation=function(){oldNew();panel.classList.remove('v5-history-open','ff-tools-open')};const oldResume=resumeConversation;resumeConversation=function(id){oldResume(id);panel.classList.remove('v5-history-open','ff-tools-open')};
}
const modelIcon='{{icon:cpu-line}}';
const micIcon='{{icon:mic-line}}';
window.ffModelMenu=function(anchor){const parent=anchor.closest('.ff-compose-box,.sw-composer');let menu=parent.querySelector('.ff-model-menu');if(menu){menu.remove();anchor.setAttribute('aria-expanded','false');return}anchor.setAttribute('aria-expanded','true');menu=document.createElement('div');menu.className='ff-model-menu';const current=button('','汇雅大模型，当前模型',modelIcon+'<span>汇雅大模型</span>{{icon:check-line}}');current.addEventListener('click',()=>{menu.remove();anchor.setAttribute('aria-expanded','false')});menu.append(current);parent.append(menu)};
window.ffVoicePending=function(){if(typeof toast==='function')toast('语音输入待接入');};
window.ffHomeTools=function(){window.ffPickAttachment(document.querySelector('.sw-composer'))};
// Attachment selection stays local; the prototype records names, without claiming model ingestion.
const attachmentSets=new WeakMap();
const homeTray=document.querySelector('.chat-input-wrapper .hero-attachments');
const homeFiles=homeTray && setupHomeAttachments(homeTray);

function setupHomeAttachments(tray){
 const list=tray.querySelector('.hero-attachment-list');
 const previous=tray.querySelector('.previous');
 const next=tray.querySelector('.next');
 const container=tray.closest('.ff-compose-box');
 const entries=[];

 function updateEdges(){
  const max=list.scrollWidth-list.clientWidth;
  previous.hidden=list.scrollLeft<=1;
  next.hidden=list.scrollLeft>=max-1;
  for(const [edge,other] of [[previous,next],[next,previous]]){
   if(edge.hidden && edge.contains(document.activeElement)){
    (other.hidden?container.querySelector('.hero-add'):other.firstElementChild).focus({preventScroll:true});
   }
  }
 }
 function turn(direction){
  const distance=Math.max(54,list.clientWidth-64);
  list.scrollBy({left:direction*distance,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 previous.firstElementChild.onclick=()=>turn(-1);
 next.firstElementChild.onclick=()=>turn(1);
 list.addEventListener('scroll',updateEdges,{passive:true});
 new ResizeObserver(updateEdges).observe(list);

 function makeCard(file){
  const item=document.createElement('div');
  item.className='hero-attachment';
  item.setAttribute('role','listitem');
  const remove=button('hero-attachment-remove','移除附件：'+file.name,'{{icon:close-line}}');
  const extension=file.name.split('.').pop().toLowerCase();
  const type=({md:'Markdown',markdown:'Markdown',doc:'Word',docx:'Word',xls:'Excel',xlsx:'Excel',ppt:'PowerPoint',pptx:'PowerPoint'})[extension] ||
   (file.name.includes('.') && extension?extension.toUpperCase():'文件');
  const unit=file.size<1024?'B':file.size<1048576?'KB':'MB';
  const amount=unit==='B'?file.size:file.size/(unit==='KB'?1024:1048576);
  const copy=document.createElement('div');
  copy.className='hero-file-copy';
  const name=document.createElement('span');
  name.className='hero-file-name';name.textContent=file.name;
  const meta=document.createElement('span');
  meta.className='hero-file-meta';meta.textContent=type+' · '+Number(amount.toFixed(1))+unit;
  copy.append(name,meta);
  function showDocument(){
   item.classList.remove('is-image');item.removeAttribute('title');
   item.innerHTML='{{icon:file-text-line}}';
   item.append(copy,remove);
  }
  const entry={file,item};
  if(file.type.startsWith('image/') || /\.(png|jpe?g|gif|webp|avif|bmp|svg|ico)$/i.test(file.name)){
   const image=document.createElement('img');
   image.alt=file.name;
   entry.url=URL.createObjectURL(file);
   image.onerror=()=>{showDocument();updateEdges()};
   image.src=entry.url;
   item.classList.add('is-image');item.title=file.name;
   item.append(image,remove);
  }else showDocument();
  remove.onclick=()=>{
   const index=entries.indexOf(entry);
   const files=attachmentSets.get(container);
   files.splice(index,1);
   render(files);
   const target=list.children[Math.min(index,files.length-1)]?.querySelector('button')||container.querySelector('.hero-add');
   target.focus({preventScroll:true});
  };
  return entry;
 }
 function render(files){
  let common=0;
  while(common<files.length && entries[common]?.file===files[common])common++;
  for(const entry of entries.splice(common)){
   entry.item.remove();
   if(entry.url)URL.revokeObjectURL(entry.url);
  }
  for(const file of files.slice(common)){
   const entry=makeCard(file);
   entries.push(entry);
   list.append(entry.item);
  }
  tray.hidden=!files.length;
  updateEdges();
 }
 return render;
}
window.ffPickAttachment=function(container){
 if(!container)return;const input=document.createElement('input');input.type='file';input.multiple=true;input.hidden=true;input.setAttribute('aria-label','选择本地资源');container.append(input);
 input.addEventListener('change',()=>{const previous=attachmentSets.get(container)||[];attachmentSets.set(container,[...previous,...input.files]);drawAttachments(container);input.remove()},{once:true});input.addEventListener('cancel',()=>input.remove(),{once:true});input.click();
};
function drawAttachments(container){
 if(homeFiles && container===homeTray.parentElement){
  homeFiles(attachmentSets.get(container)||[]);
  return;
 }
 let tray=container.querySelector('.ff-attachments');const files=attachmentSets.get(container)||[];if(!files.length){tray?.remove();return}if(!tray){tray=document.createElement('div');tray.className='ff-attachments';container.prepend(tray)}tray.replaceChildren();files.forEach((file,index)=>{const item=document.createElement('span');item.className='ff-attachment';const name=document.createElement('span');name.textContent=file.name;const remove=button('ff-attachment-remove','移除附件：'+file.name,'{{icon:close-line}}');remove.addEventListener('click',()=>{files.splice(index,1);attachmentSets.set(container,files);drawAttachments(container)});item.append(name,remove);tray.append(item)});const submit=container.querySelector('button[type=submit],.send');if(submit)submit.disabled=false;}
document.addEventListener('submit',event=>{const container=event.target.querySelector('.ff-compose-box')||event.target.closest('.sw-composer');if(!container)return;const files=attachmentSets.get(container);if(!files?.length)return;const field=container.querySelector('textarea');if(field){field.value+=(field.value.trim()?'\n':'')+'[附件：'+files.map(f=>f.name).join('、')+']';field.dispatchEvent(new Event('input',{bubbles:true}))}attachmentSets.delete(container);drawAttachments(container)},true);
const footer=document.createElement('div');footer.className='ff-compose-footer';
let plus=find('.ff-tools-toggle');if(!plus){plus=button('ff-tools-toggle','添加内容','{{icon:add-line}}');plus.setAttribute('aria-label','上传本地资源');plus.addEventListener('click',()=>window.ffPickAttachment(find('.ff-compose-box')));}footer.append(plus);
const actions=document.createElement('div');actions.className='ff-compose-actions';const model=button('ff-model-button','选择模型',modelIcon+'<span>汇雅大模型</span>{{icon:arrow-down-s-line}}');model.addEventListener('click',()=>window.ffModelMenu(model));const microphone=button('ff-mic-button','语音输入',micIcon);microphone.title='语音输入待接入';microphone.addEventListener('click',()=>window.ffVoicePending());actions.append(model,microphone,send);footer.append(actions);find('.ff-compose-box').append(footer);
// Close the mobile history drawer before closing the conversation itself.
panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&(panel.classList.contains('history-open')||panel.classList.contains('v5-history-open')||panel.classList.contains('ff-tools-open'))){e.preventDefault();e.stopImmediatePropagation();panel.classList.remove('history-open','v5-history-open','ff-tools-open');main.inert=false;toggle.setAttribute('aria-expanded','false');toggle.focus()}},true);
window.addEventListener('resize',()=>{if(innerWidth>700){panel.classList.remove('history-open','v5-history-open');main.inert=false}});
})();
