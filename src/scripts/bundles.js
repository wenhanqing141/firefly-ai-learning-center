/* Each 4.0 sample is stored inline or loaded from the same static directory on demand. */
(async()=>{
async function unpack(id) {
 const node=document.getElementById(id);
 if(node.dataset.src){
  await new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.onload=resolve;
   script.onerror=()=>reject(new Error('无法读取本地演示文件 '+node.dataset.src));
   script.src=node.dataset.src;
   document.head.append(script);
  });
 }
 const source=atob(node.textContent);
 const bytes=new Uint8Array(source.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=source.charCodeAt(i);
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return window.fireflyFonts.apply(await new Response(stream).text());
}
function replacePage(page){
 document.open();document.write(page);document.close();
}
if(window.__teacherPageLoading){
 replacePage(await unpack('teacher-app-data'));return;
}
const portalURL=new URL(location.href);portalURL.search='';portalURL.hash='';const portal=portalURL.href;
const titles={path:'个性化学习路径',simulation:'AI虚拟仿真',practice:'AI实践',tasks:'我的任务',space:'学生·个人空间',classroom:'AI课堂',superboard:'超级黑板'};
window.__shareRoute=(key,source='hero')=>{if(!titles[key])return null;const url=new URL(portal);url.searchParams.set('shareProduct',key);url.searchParams.set('shareReturn',source);return url.href};
window.fireflyPortalRoutes=Object.fromEntries(Object.keys(titles).map(key=>[key,'#']));
window.__shareTeacherRoute=(view='',method='')=>{const url=new URL(location.href);url.search='?bundle=space';if(view)url.searchParams.set('view',view);if(method)url.searchParams.set('method',method);url.hash='space';return url.href};

if(!titles[new URLSearchParams(location.search).get('shareProduct')]) return;
const payload={wrapperStyle:"*{box-sizing:border-box}body{margin:0;font-family:var(--type);color:var(--deep);background:var(--bg)}header{height:56px;display:flex;align-items:center;gap:24px;padding:0 24px;border-bottom:1px solid var(--line);background:var(--surface)}a{color:var(--deep);font-size:14px;text-decoration:none;display:inline-flex;align-items:center;gap:8px}#return .ri{width:20px;height:20px;flex:none}a:focus-visible{outline:3px solid var(--focus-ring);outline-offset:5px}h1{font-size:15px;font-weight:500;margin:0;color:var(--soft)}iframe{width:100%;height:calc(100dvh - 56px);border:0;display:block}iframe[hidden],#status[hidden]{display:none}#status{padding:28px;line-height:1.8;color:var(--soft)}#status a{margin-left:12px}@media(max-width:500px){header{padding:0 16px;gap:18px}h1,a{font-size:13px}}"};
const shareParams=new URLSearchParams(location.search),shareProduct=shareParams.get('shareProduct');
const student=shareProduct==='superboard'?'':await unpack('app-student');
// In a srcdoc, location.origin is "null". Report height changes after fonts
// settle to the inherited origin (or directly to the file:// parent).
const board=shareProduct==='superboard'?(await unpack('app-board')).replace(
 "height},location.origin)", "height},window.origin==='null'?'*':window.origin)"):'';
const blob=html=>URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
let classroomURL='#',practiceURL='';
function studentDoc(query){const config='<script>window.__portalShareSearch='+JSON.stringify(query)+';window.__fireflyPortalHome='+JSON.stringify(portal)+';<\/script>';return student.replace('<head>','<head>'+config).replaceAll('__SHARE_CLASSROOM__',classroomURL).replaceAll('__SHARE_PRACTICE__',practiceURL||'#')}
function studentURL(query){return blob(studentDoc(query))}
classroomURL=studentURL('?app=classroom');practiceURL=studentURL('?app=practice');
if(['space','path','tasks'].includes(shareProduct)){
 replacePage(studentDoc('?portalEntry='+shareProduct));return;
}
if(titles[shareProduct]){
 const key=shareProduct,source=shareParams.get('shareReturn')||'hero',back=portal+'#'+encodeURIComponent(source),targetHTML=key==='classroom'?studentDoc('?app=classroom'):key==='superboard'?board:studentDoc('?embed=1&product='+key);
 const code='document.querySelector("#return").href='+JSON.stringify(back)+';const frame=document.querySelector("iframe");window.addEventListener("message",e=>{if(e.source!==frame.contentWindow)return;if(e.data?.type==="portal-app-ready")frame.hidden=false;if(e.data?.type==="firefly-classroom-close")location.href='+JSON.stringify(back)+'});if('+JSON.stringify(key)+'==="superboard")frame.addEventListener("load",()=>frame.hidden=false);frame.srcdoc='+JSON.stringify(targetHTML).split(String.fromCharCode(60)).join(String.fromCharCode(92)+'u003c')+';';
 const page='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+titles[key]+' · 萤火虫</title><style>'+payload.wrapperStyle+`{{style:palette}}
{{style:text-actions}}`+'</style><header><a id="return">{{icon:arrow-left-line}} 返回共同门户</a><h1>'+titles[key]+'</h1></header><iframe hidden title="'+titles[key]+'"></iframe><script>'+code+'<'+ '/script></html>';
 replacePage(window.fireflyFonts.apply(page));
}
})().catch(error=>{
 document.documentElement.removeAttribute('data-share-app-loading');
 document.documentElement.removeAttribute('data-teacher-loading');
 document.body.replaceChildren();
 const msg=document.createElement('p'),back=document.createElement('a');
 msg.textContent='演示页面未能加载，请检查文件是否完整，并使用近期版本的 Chrome 或 Edge 重试。';
 back.href=location.pathname;back.textContent='返回学习支持中心';
 document.body.append(msg,back);
 console.error(error);
});
