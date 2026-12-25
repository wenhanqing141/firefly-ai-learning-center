(()=>{'use strict';const d=document.querySelector('#portal-entry-dialog'),title=d.querySelector('h2'),body=d.querySelector('.dialog-description'),question=d.querySelector('blockquote'),auth=document.querySelector('.portal-auth');let returnFocus=null;const previewRole=new URLSearchParams(location.search).get('previewRole');function session(){if(['student','teacher'].includes(previewRole))return {role:previewRole,preview:true};const s=window.fireflyPortalSession;return s?.authenticated&&['student','teacher'].includes(s.role)?s:null}function render(){auth.setAttribute('aria-label','选择个人空间')}function show(head,copy,value=''){returnFocus=document.activeElement;title.textContent=head;body.textContent=copy;question.textContent=value;question.hidden=!value;if(!d.open)d.showModal()}function close(){d.close();returnFocus?.focus()}d.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',close));d.addEventListener('cancel',()=>setTimeout(()=>returnFocus?.focus(),0));const choice=document.querySelector('#space-choice-dialog');
function closeChoice(){choice.close();auth.focus()}
auth.addEventListener('click',()=>choice.showModal());
choice.querySelector('.space-choice-close').addEventListener('click',closeChoice);
choice.addEventListener('cancel',()=>setTimeout(()=>auth.focus(),0));
choice.querySelectorAll('[data-space]').forEach(button=>button.addEventListener('click',()=>{
 const role=button.dataset.space;
 const routes=window.fireflyPortalRoutes||{};
 const target=role==='student'?(window.__shareRoute('space','hero')):(routes.teacherSpace||(session()?.role==='teacher'?session()?.spaceUrl:null));
 if(target){if(role==='teacher'&&button.tagName==='A'){button.href=target;closeChoice();return}window.open(target,'_blank','noopener');closeChoice();return}
 choice.close();returnFocus=auth;show('教师·个人空间','教师个人空间的目标页面尚待接入');returnFocus=auth;
}));
// Board naming and themed copy are owned by 黑板方案切换.js.
const menu=document.querySelector('.mobile-menu');menu.addEventListener('click',()=>{const open=document.querySelector('nav').classList.toggle('nav-open');menu.setAttribute('aria-label',open?'收起导航':'展开导航');menu.setAttribute('aria-expanded',String(open))});document.querySelectorAll('.nav-links a').forEach(a=>a.addEventListener('click',()=>{document.querySelector('nav').classList.remove('nav-open');menu.setAttribute('aria-expanded','false')}));window.addEventListener('firefly-session-change',render);render();if(new URLSearchParams(location.search).get('chooseRole')==='1'){choice.showModal();const url=new URL(location.href);url.searchParams.delete('chooseRole');try{history.replaceState(history.state,'',url.href)}catch{}}})();
