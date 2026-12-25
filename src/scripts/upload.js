/* Local prototype: selecting a published example and adding it to this browser's square. */
window.mountPortalAppUpload=(trigger,adapter)=>{
const noun=adapter.noun||'应用',isClassroom=noun==='课堂';
const closeIcon='{{icon:close-line}}';
// A standalone SVG image cannot inherit web fonts from the upload dialog.
function wordCover(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 canvas.width=800;canvas.height=480;
 const style=getComputedStyle(document.body),type=style.fontFamily;
 const color=name=>style.getPropertyValue('--'+name).trim();
 ctx.fillStyle=color('accent-subtle');ctx.fillRect(0,0,800,480);
 ctx.fillStyle=color('deep');ctx.font='700 76px '+type;ctx.textAlign='center';
 ctx.fillText('journey',400,220);
 ctx.font='24px '+type;ctx.textAlign='left';ctx.fillStyle=color('accent-ink');
 ctx.fillText('单词闯关',45,62);ctx.strokeStyle=color('accent-border');ctx.lineWidth=2;
 ['A 旅程','B 森林','C 勇气','D 清晨'].forEach((text,i)=>{
  const x=85+i%2*330,y=285+Math.floor(i/2)*80;
  ctx.beginPath();ctx.roundRect(x,y,300,60,8);ctx.stroke();ctx.fillText(text,x+25,y+39);
 });
 return canvas.toDataURL('image/png');
}
const candidates=adapter.candidates||[{id:'word-challenge',title:'单词闯关',description:'把英语单词变成闯关游戏，答错的单词可以反复练习',category:'网页应用',subject:'英语',cover:'',url:'https://robot-hs.chaoxing.com/coder/aiWorkspace?projectId=6ac00f84b54cf495714aa4e26c8a2687&conversationId=6b11950cec418efb16c9a2eb77dde3c8',scope:'示例实验学校',creator:'林老师'}];
const dialog=document.createElement('dialog');dialog.className='app-upload-dialog';const titleId='upload-title-'+(isClassroom?'classroom':'apps');dialog.setAttribute('aria-labelledby',titleId);dialog.innerHTML='<header><h2 id="'+titleId+'">选择要上传到广场的应用</h2><button type="button" class="upload-close" aria-label="关闭上传">'+closeIcon+'</button></header><div class="upload-select-stage"><div class="upload-candidates"></div></div><form class="upload-details-stage" hidden><div class="upload-details-grid"><div class="upload-presentation"><div class="upload-cover-preview"><img alt="应用封面"></div><label class="upload-change-cover">{{icon:upload-2-line}}更换封面<input type="file" accept="image/png,image/jpeg,image/webp" name="cover"></label><label>应用名称<input name="title" maxlength="40" required></label><label>应用简介<textarea name="description" rows="3" maxlength="100" required></textarea></label></div><div class="upload-classification"><fieldset><legend>应用类型</legend><div class="upload-category-options">'+adapter.categories.map((x,i)=>'<label><input type="radio" name="category" value="'+x+'" '+(i===0?'checked':'')+'><span>'+x+'</span></label>').join('')+'</div></fieldset><label>学科<span class="upload-select-control"><select name="subject" required>'+adapter.subjects.map(x=>'<option>'+x+'</option>').join('')+'</select>{{icon:arrow-down-s-line}}</span></label><fieldset class="upload-visibility"><legend>公开范围</legend><div class="upload-category-options"><label><input type="radio" name="visibility" value="unit" checked><span>本单位</span></label><label><input type="radio" name="visibility" value="all"><span>全部</span></label></div></fieldset></div></div></form><footer><p class="upload-error" role="alert"></p><button type="button" class="upload-back" hidden>上一步</button><button type="button" class="upload-cancel">取消</button><button type="button" class="upload-confirm" disabled>下一步</button></footer>';
if(isClassroom){dialog.innerHTML=dialog.innerHTML.replaceAll('应用','课堂');dialog.querySelector('.upload-classification>fieldset').hidden=true}
document.body.append(dialog);const select=dialog.querySelector('.upload-select-stage'),details=dialog.querySelector('form'),confirm=dialog.querySelector('.upload-confirm'),back=dialog.querySelector('.upload-back'),error=dialog.querySelector('.upload-error'),preview=dialog.querySelector('.upload-cover-preview img');let selected=null,step=0,currentCover='',busy=false;
if(!isClassroom){
  const group=details.querySelector('.upload-category-options');
  group.closest('fieldset').querySelector('legend').textContent='应用标签';
  group.insertAdjacentHTML('beforeend','<label><input type="radio" name="category" value="custom"><span>自定义</span></label>');
  const input=document.createElement('input');
  input.name='customLabel';
  input.placeholder='请输入应用标签';
  input.setAttribute('aria-label','自定义应用标签');
  input.style.marginTop='10px';
  group.after(input);
  function syncLabel(){
    const custom=details.elements.category.value==='custom';
    input.hidden=input.disabled=!custom;
    input.required=custom;
    input.setCustomValidity('');
    if(custom)input.focus();
  }
  input.oninput=()=>input.setCustomValidity(input.value.trim()?'':'请输入应用标签');
  group.addEventListener('change',syncLabel);
  syncLabel();
}
function selection(){step=0;select.hidden=false;details.hidden=true;back.hidden=true;confirm.textContent='下一步';confirm.disabled=!selected;error.textContent='';dialog.querySelector('h2').textContent='选择要上传到广场的'+noun}
function renderCandidates(){const host=dialog.querySelector('.upload-candidates');host.replaceChildren();const available=candidates.filter(item=>!adapter.isListed(item));if(!available.length){const empty=document.createElement('div');empty.className='upload-empty';empty.innerHTML='{{icon:inbox-line}}<p>暂无可上传的'+noun+'</p><a href="https://cxoa.chaoxing.com/aibase/" target="_blank" rel="noopener">前往创建应用</a>';if(isClassroom){empty.querySelector('p').textContent='暂无可上传的课堂';empty.querySelector('a').textContent='前往创建课堂';empty.querySelector('a').href=candidates[0].url}host.append(empty)}for(const item of available){const card=document.createElement('button');card.type='button';card.className='upload-candidate';card.setAttribute('role','checkbox');card.setAttribute('aria-checked','false');card.innerHTML='<div class="upload-candidate-cover"><img alt=""></div><div class="upload-candidate-heading"><strong></strong><span class="upload-selection-marker" aria-hidden="true">{{icon:check-line}}</span></div><p></p>';card.querySelector('img').src=item.cover;card.querySelector('strong').textContent=item.title;card.querySelector('p').textContent=item.description;const tags=document.createElement('div');tags.className='square-card-tags';const kind=isClassroom?'AI课堂':item.category;const type=document.createElement('span');type.className='square-card-type';type.dataset.kind=kind;type.innerHTML=kind==='网页应用'?'{{icon:apps-line}}':kind==='虚拟仿真'?'{{icon:flask-line}}':'{{icon:book-open-line}}';type.append(document.createTextNode(kind));const subject=document.createElement('span');subject.className='square-card-subject';subject.textContent=item.subject;tags.append(type,subject);card.querySelector('.upload-candidate-cover').append(tags);card.onclick=()=>{selected=selected===item?null:item;host.querySelectorAll('button').forEach(b=>b.setAttribute('aria-checked',String(selected===item&&b===card)));confirm.disabled=!selected};host.append(card)}}
trigger.onclick=()=>{if(!adapter.candidates)candidates[0].cover=wordCover();selected=null;details.reset();currentCover='';renderCandidates();selection();dialog.showModal()};
function close(){if(!busy)dialog.close()}
dialog.querySelector('.upload-close').onclick=close;dialog.querySelector('.upload-cancel').onclick=close;dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault()});dialog.addEventListener('close',()=>trigger.focus());back.onclick=selection;
confirm.onclick=()=>{if(!selected||busy)return;if(step===0){step=1;select.hidden=true;details.hidden=false;back.hidden=false;confirm.textContent='上传'+noun;dialog.querySelector('h2').textContent='上传'+noun;details.elements.title.value=selected.title;details.elements.description.value=selected.description;details.elements.category.value=selected.category;if(!isClassroom)details.querySelector('.upload-category-options').dispatchEvent(new Event('change'));details.elements.subject.value=selected.subject;currentCover=selected.cover;preview.src=currentCover;details.elements.title.focus();return}details.requestSubmit()};
details.elements.cover.onchange=async()=>{const file=details.elements.cover.files[0];error.textContent='';if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2*1024*1024){error.textContent='请选择 2 MB 以内的 PNG、JPEG 或 WebP 图片';details.elements.cover.value='';return}confirm.disabled=true;busy=true;try{const result=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('封面读取失败，请重新选择'));reader.readAsDataURL(file)});currentCover=result;preview.src=result}catch(e){error.textContent=e.message}finally{confirm.disabled=false;busy=false}};
details.onsubmit=event=>{event.preventDefault();if(busy||!selected)return;error.textContent='';const title=details.elements.title.value.trim(),description=details.elements.description.value.trim();if(!title||!description){error.textContent='请填写应用名称和简介';return}busy=true;confirm.disabled=true;try{adapter.publish({...selected,title,description,category:details.elements.category.value==='custom'?selected.category:details.elements.category.value,customLabel:details.elements.customLabel?.disabled===false?details.elements.customLabel.value.trim():undefined,subject:details.elements.subject.value,visibility:details.elements.visibility.value,cover:currentCover});dialog.close()}catch{error.textContent='上传失败，已保留当前内容，请重试。'}finally{busy=false;confirm.disabled=false}};
};
