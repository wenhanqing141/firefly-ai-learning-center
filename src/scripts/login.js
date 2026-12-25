(()=>{
 const nav=document.querySelector('nav[aria-label="主导航"]'),auth=nav?.querySelector('.portal-auth');
 if(!auth||window.__teacherPageLoading||document.body.classList.contains("square-page"))return;
 const login=document.createElement('dialog');
 login.id='ffLogin';
 login.setAttribute('aria-labelledby','ffLoginTitle');
 login.innerHTML=`
 <form autocomplete="off">
     <div class="ff-title"><span class="ff-brand"></span><h1 id="ffLoginTitle">账号登录</h1><button type="button" class="ff-back" aria-label="关闭">{{icon:close-line}}</button></div>
     <p class="account-note">选择教师或学生演示账号，体验对应的个人空间</p>
     <label id="ffLabel" for="ffAccount">账号</label>
     <div class="ff-picker">
      <button id="ffAccount" type="button" aria-haspopup="listbox" aria-controls="ffList" aria-expanded="false" aria-labelledby="ffLabel ffValue">
       {{icon:user-line}}<span id="ffValue">请选择账号</span>{{icon:arrow-down-s-line}}
      </button>
      <div id="ffList" role="listbox" aria-label="选择账号" hidden></div>
     </div>
     <label for="ffPass">密码</label>
     <div class="ff-password">{{icon:lock-line}}<input id="ffPass" type="password" placeholder="选择账号后自动填入" readonly autocomplete="off"></div>
     <button class="ff-submit" disabled>登录</button>
   </form>`;
 const q=s=>login.querySelector(s),form=q('form'),picker=q('#ffAccount'),list=q('#ffList'),pass=q('input'),submit=q('.ff-submit');
 q('.ff-brand').append(nav.querySelector('.brand-firefly').cloneNode(true));
 document.body.append(login);
 const accounts=[['teacher','教师','teacher01'],['student','学生','student01']];
 let selection=null,role=null;
 const options=accounts.map(([key,name,id],index)=>{
   const option=document.createElement('button');
   option.type='button';option.setAttribute('role','option');option.setAttribute('aria-selected','false');
   const icon=document.querySelector('[data-space="'+key+'"] svg').cloneNode(true);
   option.append(icon,name);
   const identifier=document.createElement('span');identifier.textContent=id;option.append(identifier);
   option.onclick=()=>{
     selection=index;
     options.forEach((b,i)=>b.setAttribute('aria-selected',String(index===i)));
     q('#ffValue').textContent=name+'　'+id;
     picker.classList.add('chosen');pass.value='demo000'+(index+1);submit.disabled=false;
     hide();submit.focus();
   };
   list.append(option);return option;
 });
 function hide(){list.hidden=true;picker.setAttribute('aria-expanded','false')}
 function openList(){list.hidden=false;picker.setAttribute('aria-expanded','true');options[selection??0].focus({preventScroll:true})}
 picker.onclick=()=>list.hidden?openList():hide();
 q('.ff-picker').onkeydown=e=>{
   if(e.key==='Escape'&&!list.hidden){e.preventDefault();hide();picker.focus()}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault();if(list.hidden)return openList();
     options[(options.indexOf(document.activeElement)+1)%2].focus();
   }
 };
 login.addEventListener('click',e=>{if(!e.target.closest('.ff-picker'))hide()});
 login.addEventListener('focusin',e=>{if(!e.target.closest('.ff-picker'))hide()});
 login.addEventListener('close',hide);
 q('.ff-back').onclick=()=>login.close();
 const menu=document.createElement('div');
 menu.id='ffMenu';menu.hidden=true;document.body.append(menu);
 const names=['林老师','林同学'];
 const signedOut=auth.innerHTML;
 const arrow='{{icon:arrow-down-s-line}}';
 const items=[
  ['个人空间','{{icon:home-2-line}}'],
  ['切换角色','{{icon:swap-line}}'],
  ['退出登录','{{icon:logout-box-r-line}}']
 ];
 function closeMenu(){
   menu.hidden=true;auth.setAttribute('aria-expanded','false');
 }
 function update(index,focus=true){
   try{if(index===null)sessionStorage.removeItem('firefly-demo-role');else sessionStorage.setItem('firefly-demo-role',String(index))}catch{}
   closeMenu();role=index;
   auth.classList.toggle('ff-signed-out',index===null);
   auth.classList.toggle('ff-user',index!==null);
   auth.classList.toggle('ff-student',index===1);
   auth.setAttribute('aria-label',names[index]||'登录');
   auth.setAttribute('aria-haspopup',index===null?'dialog':'true');
   auth.innerHTML=index===null?signedOut:'<span>'+names[index][0]+'</span><b class="account-name">'+names[index]+'</b>'+arrow;
   if(focus)auth.focus({preventScroll:true});
 }
 function renderMenu(switching=false){
   menu.replaceChildren();
   const add=(text,image,action)=>{
     const btn=document.createElement('button');btn.innerHTML=image+text;
     btn.onclick=action;menu.append(btn);return btn;
   };
   if(switching){
     accounts.forEach(([key,name],i)=>{
       const btn=add(name,document.querySelector('[data-space="'+key+'"] svg').outerHTML,()=>update(i));
       if(i===role){btn.className='active';btn.innerHTML+='{{icon:check-line}}'}
     });
   }else{
     const actions=[()=>{closeMenu();document.querySelector('#space-choice-dialog [data-space="'+accounts[role][0]+'"]').click()},()=>renderMenu(true),()=>update(null)];
     items.forEach(([name,markup],i)=>add(name,markup,actions[i]));
   }
   positionMenu();
   menu.hidden=false;auth.setAttribute('aria-expanded','true');
   menu.firstChild.focus({preventScroll:true});
 }
 form.onsubmit=e=>{
   e.preventDefault();if(selection===null)return;
   login.close();update(selection);
 };
 auth.classList.add('ff-signed-out');auth.setAttribute('aria-label','登录');
 try{const i=sessionStorage.getItem('firefly-demo-role');if(i==='0'||i==='1')update(Number(i),false)}catch{}
 auth.addEventListener('click',e=>{
   e.stopImmediatePropagation();
   if(role!==null)return menu.hidden?renderMenu():closeMenu();
   selection=null;pass.value='';submit.disabled=true;picker.classList.remove('chosen');
   q('#ffValue').textContent='请选择账号';options.forEach(b=>b.setAttribute('aria-selected','false'));
   login.showModal();
 },true);
 login.addEventListener('click',e=>{if(e.target===login)login.close()});
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!auth.contains(e.target))closeMenu()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();auth.focus()}});
 function positionMenu(){
   const r=auth.getBoundingClientRect();
   menu.style.right=Math.max(10,innerWidth-r.right)+'px';menu.style.top=(r.bottom+10)+'px';
 }
 new ResizeObserver(()=>{if(!menu.hidden)positionMenu()}).observe(nav);
})();
