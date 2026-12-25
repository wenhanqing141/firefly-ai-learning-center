(() => {
  // The four product destinations come from the supplied portal.
  const destinations = {
    classroom:'https://qk-course.chaoxing.com/front/interactive-create',
    creation:'https://cxoa.chaoxing.com/aibase/',
    research:'https://aijy.mh.chaoxing.com/',
    superboard:'https://k1.chaoxing.com/front/ktmeet/pages/download.html'
  };
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-open]');
    if(!trigger || event.defaultPrevented)return;
    const key=trigger.dataset.open;
    const target=destinations[key] || window.__shareRoute(key,trigger.closest('section[id]')?.id||'hero') || window.fireflyPortalRoutes?.[key];
    if(target && target!=='#')return window.open(target,'_blank','noopener');
    const modal=document.querySelector('#portal-entry-dialog');
    modal.querySelector('h2').textContent='AI评价';
    modal.querySelector('.dialog-description').textContent='评价系统尚未接入。你可以在本页切换场景，查看教师、学生和课堂的评价示例';
    modal.querySelector('blockquote').hidden=true;
    modal.showModal();
  });
})();
