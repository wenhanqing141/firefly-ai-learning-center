(()=>{'use strict';const root=document.querySelector('#evaluation');if(!root)return;
const visual=root.querySelector('#eqa-visual');
const svg=(body,view='0 0 320 150',label='')=>`<svg class="diagram" viewBox="${view}" role="img" aria-label="${label}">${body}</svg>`;
const panel=(name,sub,body)=>`<section><div class="panel-title"><h3>${name}</h3><span>${sub}</span></div>${body}</section>`;
const canvas=(title,meta,body)=>`<article class="canvas"><header class="canvas-head"><h2>${title}</h2><span>${meta}</span></header><div class="body">${body}</div></article>`;
const scene=(feed,result)=>`<div class="eqa-composition"><aside class="feed">${feed}</aside><span class="bridge" aria-hidden="true">{{icon:arrow-right-long-line}}</span>${result}</div>`;
// Share one coordinate space so each white-centered point follows the line beneath it.
function chartGradient(id,x1,y1,x2,y2){
 return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
  <stop stop-color="var(--eval-blue)"/><stop offset=".5" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--eval-violet)"/>
 </linearGradient></defs>`;
}
function trend(label='学习变化',multi=false){
 const points=[[22,80],[80,65],[142,69],[203,30]];
 return svg(`${chartGradient('eqa-trend',22,0,203,0)}
  <path d="M22 12V95H211M22 53H211" stroke="var(--accent-border)" fill="none"/>
  <g stroke="url(#eqa-trend)" fill="var(--surface)" stroke-width="2.5">
   <polyline points="${points.join(' ')}" fill="none"/>
   ${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.8"/>`).join('')}
  </g>
  <text x="22" y="116">${multi?'第1课':'第1周'}</text><text x="174" y="116">${multi?'第4课':'第4周'}</text><text x="22" y="8" style="font-size:9px">${multi?'互动时间占比':'可检验作答正确率'}</text>`,'0 0 230 125',label+'示意，非掌握分数');
}
function student(){const tasks=[['语文','教师发布',6,8,18],['数学','自主创建',4,5,24],['英语','教师发布',5,6,16],['物理','自主创建',3,4,12]];const feed=`<div class="feed-head"><h2>学习记录</h2><span>多学科</span></div><div class="tasks-grid">${tasks.map(([s,o,n,total,a])=>`<div class="task"><div class="task-head"><b>${s}</b><span class="tag ${o==='自主创建'?'self':''}">${o}</span></div><div class="task-data"><span>任务 ${n}/${total}</span><span>作答 ${a}</span></div><div class="track"><i style="width:${n/total*100}%"></i></div></div>`).join('')}</div><div class="feed-bottom"><span>任务完成<b>18 / 23</b></span><span>可检验作答<b>70 条</b></span></div>`;
studentResult(feed);}
function radar(){
 const grid=r=>Array.from({length:5},(_,i)=>{
  const a=(-90+i*72)*Math.PI/180;
  return [120+Math.cos(a)*r,100+Math.sin(a)*r];
 });
 const tips=[[120,45],[175,82],[150,142],[88,144],[66,82]];
 return svg(`${chartGradient('eqa-radar',66,73,175,127)}
  <g fill="none" stroke="var(--accent-border)">
   ${[25,50,75].map(r=>`<polygon points="${grid(r).join(' ')}"/>`).join('')}
   ${grid(75).map(([x,y])=>`<path d="M120 100L${x} ${y}"/>`).join('')}
  </g>
  <g stroke="url(#eqa-radar)" stroke-width="2.4" fill="var(--surface)">
   <polygon points="${tips.join(' ')}" fill="url(#eqa-radar)" fill-opacity=".16"/>
   ${tips.map(([x,y])=>`<circle class="radar-vertex" cx="${x}" cy="${y}" r="4.5"/>`).join('')}
  </g>
  <text x="120" y="14" text-anchor="middle">德育</text><text x="206" y="80">智育</text><text x="168" y="190">体育</text><text x="51" y="190">美育</text><text x="4" y="80">劳动</text>`,'0 0 240 205','综合素质证据覆盖示意，不代表能力评分');
}
function report(lesson){
 const title=lesson?'浮力从哪里来':'教师评价';
 const groups=lesson?['评课反馈']:['学生评教','教研室'];
 const rows=lesson?[['实验演示清晰',4.8],['浮沉原理讲解清楚',4.2],['动手验证时间充足',3.6]]:[['讲解清晰',4.7,4.5],['课堂互动',4.3,4.5],['作业反馈',4.1,4]];
 const feed=`<div class="feed-head"><h2>${lesson?'课堂评议':'评分问卷'}</h2><span>评分示例</span></div>`+groups.map((g,i)=>`<div class="task"><div class="task-head"><b>${g}</b><span class="tag">${lesson?'5 份':i?'1 份':'36 份'}</span></div><div class="task-data">${lesson?'实验演示是否清晰？':i?'教师是否及时反馈作业问题？':'老师能把难点讲清楚吗？'}</div><div class="marks" aria-label="示例评分 4 分">①　②　③　❹　⑤</div></div>`).join('');
 const series=['blue','violet','coral'];
 const scores=rows.map(([label,...values],row)=>`<div class="score-row"><b>${label}</b>${values.map((n,i)=>`
  <div><span>${groups[i]}</span><div class="track" data-series="${series[lesson?row:i]}"><i style="width:${n*20}%"></i></div><strong>${n.toFixed(1)}</strong></div>`).join('')}</div>`).join('');
 visual.innerHTML=scene(feed,canvas(title,lesson?'课堂评价 · 示例':'本学期 · 示例',panel('分项评分','满分 5 分',scores)+`<div class="outcome"><b>改进建议</b><span>${lesson?'留出时间，让每组学生动手验证预测':'批改作业时，标出易错步骤并给出修改示例'}</span></div>`));
}
function studentResult(feed){
 visual.innerHTML=scene(feed,canvas('学生评价','本阶段 · 示例',panel('学习分析','近四周',trend())+
 panel('五育评价','评价引擎 · 综合素质',`<div class="radar-wrap">${radar()}<div class="radar-labels"><span>德育 · 小组协作</span><span>智育 · 数学探究</span><span>体育 · 耐力跑</span><span>美育 · 绘画创作</span><span>劳动教育 · 校园种植</span></div></div>`)+
 '<div class="outcome"><b>五育记录</b><button class="reference" id="eqa-expand">查看学生画像</button></div>'));
 root.querySelector('#eqa-expand').onclick=()=>root.querySelector('#eqa-original').showModal();
}
const renderers=[()=>report(false),student,()=>report(true)];
function show(i){
 visual.dataset.evaluationScene=['teacher','student','lesson'][i];
 renderers[i]();
}
root.addEventListener('manualscene',e=>show(Number(e.detail.scene)));
root.querySelector('#eqa-close').onclick=()=>root.querySelector('#eqa-original').close();
show(0);

/* Single, replayable evidence-to-overview sequence. No timed scene changes. */
(()=>{'use strict';
const host=root.querySelector('#eqa-visual');
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let frame=0,inView=true;
function prepare(){
 host.querySelectorAll('.knowledge-links path,.diagram polyline').forEach(el=>el.setAttribute('pathLength','1'));
 if(!host.querySelector('.motion-toolbar')){
  const toolbar=document.createElement('div');toolbar.className='motion-toolbar';
  const button=document.createElement('button');button.className='replay';button.type='button';button.setAttribute('aria-label','重播评价展示动效');button.title='重播';
  button.innerHTML='{{icon:restart-line}}';
  button.addEventListener('click',play);toolbar.append(button);host.append(toolbar);
 }
 play();
}
function play(){
 cancelAnimationFrame(frame);host.classList.remove('is-playing');
 if(reduce.matches)return;
 frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>host.classList.add('is-playing'));});
}
function syncPause(){host.classList.toggle('is-paused',document.hidden||!inView);}
new MutationObserver(records=>{if(records.some(r=>r.target===host&&[...r.addedNodes].some(n=>n.nodeType===1&&n.classList.contains('eqa-composition'))))prepare();}).observe(host,{childList:true});
// Range switches replace chart markup without recreating the scene.
host.addEventListener('click',event=>{if(event.target.closest('[data-range]'))prepare();});
document.addEventListener('visibilitychange',syncPause);
reduce.addEventListener('change',()=>{if(reduce.matches)host.classList.remove('is-playing');else play();});
if('IntersectionObserver'in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;syncPause();},{threshold:.15}).observe(host);
prepare();syncPause();
})();

})();
