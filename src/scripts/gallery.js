(() => {
  const full = document.body.classList.contains('square-page');
  const {apps,courses,covers} = window.learningCatalog;
  const params=new URLSearchParams(location.search);
  const subjects=['语文','数学','英语','物理','化学','生物学','思想政治','历史','地理'];
  const kinds=['交互课件','虚拟仿真','网页应用'];
  const root=document.querySelector('#apps');
  const context=window.fireflySquareContext||{};
  const unitId=String(context.unitId||window.fireflyPortalSession?.unitId||'preview-unit');
  let role;
  try{role=sessionStorage.getItem('firefly-demo-role')==='1'?'student':'teacher'}catch{}
  const canManage=context.canManage ?? (params.get('previewRole')||window.fireflyPortalSession?.role||role)!=='student';
  const storageKey='firefly-app-square-v3:'+unitId;
  const create = (tag,name,text)=>{
    const node=document.createElement(tag);
    if(name)node.className=name;
    if(text)node.textContent=text;
    return node;
  };
  const safeLink=value=>{try{return ['http:','https:'].includes(new URL(value).protocol)}catch{return false}};
  let state={custom:[],order:[],hidden:[]};
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved&&Array.isArray(saved.custom)&&Array.isArray(saved.hidden)&&Array.isArray(saved.order))state=saved;
  }catch{}
  function squareItems(){
    const published=state.custom.filter(x=>x?.unitId===unitId&&x.source==='unit'&&typeof x.title==='string'&&typeof x.description==='string'&&safeLink(x.url))
      .sort((a,b)=>b.publishedAt-a.publishedAt)
      .map(item=>({...item,href:item.url,sub:item.description,key:'published',tile:5}));
    const platform=apps.slice(0,6).map((x,i)=>({...x,id:'platform-'+i}));
    const examples=window.squareExamples.items.map(item=>{
      const url=new URL(location.pathname,location.href);
      url.searchParams.set('page','app-square');
      url.searchParams.set('example',item.id);
      return {...item,key:'example',href:url.href};
    });
    return [...published,...platform,...examples].filter(x=>!state.hidden.includes(x.id));
  }
  function artwork(item){
    const img=create('img','artwork');
    img.alt='';
    img.decoding='async';
    const uploaded=item.key==='published' && /^data:image\/(webp|jpeg|png);base64,/.test(item.cover);
    img.src=uploaded || item.key==='example' ? item.cover : covers[item.tile];
    return img;
  }
  const descriptionText=item=>item.sub.replace(/。$/u,'');
  const preview=document.querySelector('.resource-preview-dialog');
  const stage=preview.querySelector('.resource-preview-body');
  const cta=preview.querySelector('.preview-enter');
  const assign=create('button','square-use-task','加入教学任务');
  cta.before(assign);
  const info=create('p','preview-description');stage.after(info);
  preview.querySelector('.resource-preview-close').onclick=()=>preview.close();
  preview.addEventListener('close',()=>stage.replaceChildren());
  preview.addEventListener('click',e=>{if(e.target===preview)preview.close()});
  function wordDemo(){
    const words=[['journey','旅程','森林','勇气','清晨'],['forest','休息','森林','河流','星空'],['courage','梦想','勇气','目标','启发'],['dawn','晚安','星星','黎明','日落'],['explore','探索','出发','变化','加速'],['planet','书籍','卫星','风景','行星'],['create','联系','创造','唱歌','询问'],['science','科学','方向','世界','时间'],['practice','回家','公式','练习','上课'],['firefly','蜻蜓','蝴蝶','蜜蜂','萤火虫']];
    const correct=[1,2,2,3,1,4,2,1,3,4], demo=create('div','quiz');
    let index=0,missed=new Set(),queue=words.map((_,i)=>i);
    function draw(){
      const wordId=queue[index],word=words[wordId];
      const round=create('p','round','第 '+(index+1)+' 关 / '+queue.length);
      const name=create('strong','',word[0]);
      const choices=create('div','options');
      const status=create('p','feedback','选择正确的中文释义');
      status.setAttribute('role','status');
      demo.replaceChildren(round,name,choices,status);
      word.slice(1).forEach((answer,i)=>{
        const b=create('button','',answer);
        b.onclick=()=>{
          if(i+1!==correct[wordId]){b.className='miss';missed.add(wordId);status.textContent='再试一次，答错的单词可以重练。';return}
          choices.querySelectorAll('button').forEach(choice=>choice.disabled=true);
          b.className='right';status.textContent='答对了！';
          const next=create('button','quiz-next',index+1<queue.length?'下一关':missed.size?'重练错词':'再来一次');
          next.onclick=()=>{
            if(++index===queue.length){queue=missed.size?[...missed]:words.map((_,i)=>i);missed.clear();index=0}
            draw();demo.querySelector('button').focus();
          };
          status.append(next);next.focus();
        };
        choices.append(b);
      });
    }
    draw();return demo;
  }
  function openPreview(item){
    preview.querySelector('h2').textContent=item.title;
    stage.replaceChildren();
    info.textContent=descriptionText(item);
    const word=item.key==='word';
    preview.classList.toggle('is-game',word);
    if(word)stage.append(wordDemo());
    else if(item.key==='example')stage.append(window.squareExamples.render(item));
    else if(item.preview){
      const img=create('img','full-preview');img.alt=item.title+'产品预览';img.src=item.preview;stage.append(img);
    }else{
      const wrap=create('div','large-cover');wrap.append(artwork(item));stage.append(wrap);
    }
    assign.hidden=!canManage||word;
    assign.textContent='加入教学任务';
    assign.onclick=()=>{
      try{window.assignPortalSquareResource({...item,id:'apps-'+(item.id||item.tile),description:item.sub,url:item.href||''});preview.close()}
      catch{assign.textContent='添加失败，点击重试'}
    };
    cta.hidden=word||item.key==='example';
    cta.textContent=item.href?'体验作品':'进入AI应用创作';
    cta.onclick=()=>item.href?window.open(item.href,'_blank','noopener'):document.querySelector('.making [data-open="creation"]').click();
    preview.showModal();
  }
  function card(item){
    const lesson=item.key==='classroom';
    const el=create(lesson?'a':'button','lib resource-card');
    el.dataset.group=lesson?item.subject:item.category;
    el.setAttribute('aria-label',(lesson?'打开课堂：':'预览应用：')+item.title);
    if(lesson){el.href=item.href;el.target='_blank';el.rel='noopener'}
    else el.onclick=()=>openPreview(item);
    const media=create('div','lib-cover');media.append(artwork(item));
    const badge=create('span','folder-tab');
    badge.append(create('span','folder-label',lesson?item.subject:item.customLabel||item.category));
    const title=create('h3','',item.title);
    const copy=create('div','resource-copy');
    if(!lesson&&item.subject){
      const heading=create('div','resource-heading');
      heading.append(title,create('span','subject',item.subject));
      copy.append(heading);
    }else{
      copy.append(title);
    }
    const description=create('p','',descriptionText(item));
    el.append(media,badge);
    copy.append(description);
    el.append(copy);
    return el;
  }
  if(full){
    document.title='AI应用广场 · 萤火虫';
    const nav=document.querySelector('.topnav');
    nav.querySelector('.logo').href=location.pathname+'#hero';
    const back=create('a','plaza-back','返回应用创作');
    back.insertAdjacentHTML('afterbegin','{{icon:arrow-left-line}}');back.href=location.pathname+'#apps';
    const banner=create('div','plaza-banner');
    banner.innerHTML='<div><div lang="en" class="kicker">{{icon:shining-fill}} AI APP GALLERY {{icon:shining-fill}}</div><h1>AI应用广场</h1></div>';
    banner.prepend(back);
    root.prepend(banner);
  }
  function initGallery(section,lesson){
    const list=section.querySelector('.resource-gallery');
    const tools=section.querySelector('.tools'),tabs=section.querySelector('.filter');
    let selected='全部', query='',offset=0;
    const buttons=[];
    const search=create('input');
    const pager=create('div','page-ctrl');
    const prev=create('button','arr'),next=create('button','arr'),count=create('span');
    const size=full?16:6;
    if(full){
      const searchBox=create('label','square-search');
      search.type='search';search.placeholder='搜索应用';search.setAttribute('aria-label','搜索应用');
      searchBox.innerHTML='{{icon:search-line}}';
      searchBox.append(search);tools.append(searchBox);
      search.oninput=()=>{query=search.value.trim().toLowerCase();offset=0;render()};
      const upload=create('button','square-manage');
      upload.innerHTML='{{icon:upload-2-line}}上传作品';
      const add=create('button','portal-action pill plaza-create');
      add.dataset.open='creation';add.innerHTML='开始创作 {{icon:arrow-right-up-line}}';
      if(canManage){
        tools.append(upload);
        window.mountPortalAppUpload(upload,{
          subjects:[...subjects,'道德与法治','科学','信息科技','音乐','美术','体育与健康','综合实践活动'],categories:kinds,
          isListed:entry=>squareItems().some(x=>x.url===entry.url),
          publish:entry=>{
            const id='unit-'+(crypto.randomUUID?.()||Date.now());
            const updated={...state,custom:[{...entry,id,publishedAt:Date.now(),source:'unit',unitId},...state.custom],order:[id,...state.order]};
            localStorage.setItem(storageKey,JSON.stringify(updated));state=updated;reset();
          }
        });
      }
      tools.append(add);list.after(pager);
      prev.setAttribute('aria-label','上一页');next.setAttribute('aria-label','下一页');
      [prev,next].forEach((b,i)=>{b.innerHTML='{{icon:arrow-right-line}}';b.onclick=()=>{offset+=i?size:-size;render();tools.scrollIntoView({block:'start'})}});
      pager.append(prev,count,next);
    }
    for(const type of ['全部',...(lesson?subjects:kinds)]){
      const tab=create('button','',type);tab.onclick=()=>{selected=type;offset=0;render()};
      buttons.push(tab);tabs.append(tab);
    }
    function reset(){selected='全部';search.value=query='';offset=0;render()}
    function render(){
      buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.textContent===selected)));
      const all=lesson?courses:full?squareItems():[1,4,5,0,2,6].map(i=>apps[i]);
      const items=all.filter(x=>(selected==='全部'||(lesson?x.subject:x.category)===selected)&&
        [x.title,x.sub,x.subject,x.category,x.customLabel].join(' ').toLowerCase().includes(query));
      list.replaceChildren(...items.slice(offset,offset+size).map(card));
      pager.hidden=items.length<=size;
      prev.disabled=offset===0;next.disabled=offset+size>=items.length;
      count.textContent=(offset/size+1)+' / '+Math.ceil(items.length/size);
      if(!items.length){
        const empty=create('div','nothing');
        empty.innerHTML='{{icon:book-open-line}}';
        const title=lesson?'这个学科暂时没有课堂':query?'没有找到相关应用':'这个分类暂时没有应用';
        const clear=create('button','pill tint',lesson?'查看全部课堂':'查看全部应用');
        clear.onclick=()=>{reset();(full?search:buttons[0]).focus({preventScroll:true})};
        empty.append(create('h3','',title),create('p','',query?'试试更短的关键词，或切换应用类型':'可以切换到其他分类看看'),clear);
        list.append(empty);
      }
    }
    render();
  }
  initGallery(root,false);
  if(full && params.has('example')){
    const example=squareItems().find(item=>item.key==='example' && item.id===params.get('example'));
    if(example)openPreview(example);
  }
  if(!full)initGallery(document.querySelector('#classroom'),true);
})();
