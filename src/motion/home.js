/* Center the whole card with its specified right inset. Keep
   image, content and controls at their original sizes in the 600 × 300 grid. */
const homeInset=24;
function deliveryLayout(size,body,gap,rightInset=homeInset){
 const width=size+gap+body+homeInset+rightInset,height=size+2*homeInset;
 const x=(600-width)*.5,y=(300-height)*.5;
 const left=x+homeInset,top=y+homeInset,right=x+width-rightInset;
 return {surface:[x,y,width,height,Math.min(34,homeInset+9)],left,top,size,
  textX:left+size+gap,right,body}
}
const shipDelivery=deliveryLayout(174,202,24,160),gameDelivery=deliveryLayout(80,394,22);
// Center the 198 px question area with the same inset as the delivery card.
const quizHeight=198+2*homeInset;
const ideaQuiz=[53,(300-quizHeight)/2,494,quizHeight,33];
function deliveredPill(label,left,cy,width,s){
 const h=58,midX=left+width/2,n=24;
 const labelWidth=screenTextWidth(label,n,570);
 const x=midX-(32+10+labelWidth)/2;
 box(left,cy-h/2,width,h,h/2,'#e4f8f0');
 scaleAt(x+16,cy,.97+.08*hit(time,s,.13),()=>tick(x+16,cy,'#078464',16));
 text(label,x+42,cy+.5,n,'#007757',570)
}
function receiptMark(x,y,s,start){
 const q=motion(start,.79),v=range(start-.15,.41);
 alpha(v,()=>{scaleAt(x+13,y,.78+q*.22,()=>ticked(x+16,y,s,.91))})
}
scenes.teach=t=>{
 const fold=range(2.68,1.1),out=range(9.35,1.15),k=fold-out;
 const {surface,left,top,size,textX,body}=shipDelivery;
 const [tx,ty,tw,th,tr]=shift([96,34,175,114,22],[left,top,size,size,22],k);
 if(k>0)alpha(k,()=>{
  paper(...shift([78,31,444,208,40],surface,k),white,.67);
 });
 alpha(1-part(k,.02,.47),()=>{
  text('物理  ·  任务编排',300,62,22,slate,520);
  const dir=t>9?out:null, steps=[['book','新知学习','#1679e2'],['practice','巩固练习',accent],['tasks','应用检测','#09836f']];
  const stepW=176,stepH=62,pitch=stepW+32;
  const spread=range(.05,.97)-range(9.26,1.24);
  steps.forEach(([ico,s,c],i)=>{
   const v=dir===null?(i===0?1:motion(.42+.27*i,.63)):i===0?out:0;
   if(!v)return;
   const x=300+pitch*(i===0?-spread:i-1),y=215+23*(1-v);
   alpha(v,()=>scaleAt(x,y,.91+.09*v,()=>{
    if(i)glyph('arrow',x-pitch/2,y,25,ash);
    paper(x-stepW/2,y-stepH/2,stepW,stepH,stepH/2,white,.44);
    glyph(ico,x-52,y,26.5,c);
    mid(s,x+17,y+1,23.5,black,560)
   }))
  })
 });
 alpha(part(k,.46,.51),()=>{
  const v=range(5.91,.79),cy=top+size-29;
  const before=1-part(v,0,.53),after=part(v,.42,.58);
  alpha(before,()=>local(0,-12*(1-before),()=>{
   solid('七年级（2）班',textX-1,135,32,black,'left',615,body+2);
   tapPill(t>5.55?'已发布':'发布任务',textX+body/2,cy,body,58,5.36,24,'send',{done:t>5.55})
  }));
  alpha(after,()=>local(0,12*(1-after),()=>{
   solid('学生的任务',textX-1,135,41,black,'left',620,body+2);
   deliveredPill('全班已收到',textX,cy,body,6.55)
  }))
 });
 shadow(()=>box(tx,ty,tw,th,tr,white),.135,15,6);
 // Ease the crop out as the cover becomes square so the entire hull stays visible.
 const shipZoom=1+(1-k)*(.024+.012*(1-Math.cos(phase)));
 lessonInset('ship',tx,ty,tw,th,tr,.54,.34,shipZoom);
 solid('浮力探究',mix(296,textX,k),mix(112,top+13,k),mix(49,25,k),k>.72?slate:black,'left',Math.round(mix(665,510,k)));
};
/* The suggested step is emphasized in place. The same panel opens the
   chosen exercise, then settles into the second row in My Tasks. */
const taskList={x:37,width:526,height:80,inset:12,firstY:129,secondY:225};
function taskRowContent(cy,personal){
 const {x,width,height,inset}=taskList;
 const size=height-2*inset,left=x+inset,center=left+size/2;
 if(personal)appGlyph(center,cy,size,'game','spark',0,50);
 else lessonInset('ship',left,cy-size/2,size,size,size/2,.54,.34);
 if(!personal)text('浮力探究',left+size+20,cy+1,26,black,550);
 right(personal?'专属任务':'教师任务',x+width-29,cy+1,22,personal?accent:slate,personal?550:510)
}
scenes.study=t=>{
 const enter=range(2.94,1.14),add=range(5.96,1.04);
 const {x,width,height,inset,firstY,secondY}=taskList;
 const detail=[54,38,492,224,34],row=[x,secondY-height/2,width,height,height/2];
 const panel=shift(shift(practiceTile,detail,enter),row,add);
 const cx=panel[0]+panel[2]/2,cy=panel[1]+panel[3]/2;
 const showList=part(add,.84,.155);
 const close=range(9.55,.79),back=range(10,1);
 alpha(1-close,()=>local(0,29*close,()=>{
  alpha(showList,()=>local(0,-17*(1-showList),()=>{
   text('我的任务',x+8,49,32,black,630);
   paper(x,firstY-height/2,width,height,height/2,white,.71);
   taskRowContent(firstY,false)
  }));
  pathway(t,enter,panel);
  const nameIn=part(enter,.26,.37),intro=part(enter,.54,.4);
  alpha(intro*(1-part(add,0,.25)),()=>pose(cx,cy,.82+.18*intro,0,()=>{
   mid('根据学情推荐',0,-70,22,slate,480);
   const action='加入我的任务',success='已加入',n=24,confirmAt=5.65;
   const before=pillMetrics(action,n,'plus').contentWidth+2*homeInset;
   const after=pillMetrics(success,n,'check').contentWidth+2*homeInset;
   // Keep the click ripple in place while both ends move toward the center.
   const done=t>confirmAt,w=mix(before,after,part(t,confirmAt,.16));
   tapPill(done?success:action,0,58,w,58,5.53,n,'plus',{done,aimWidth:before})
  }));
  alpha(nameIn,()=>{
   const textX=x+height-inset+20,n=Math.min(36,(panel[2]-42)/8);
   const left=mix(cx-4*n,textX,add),top=cy-16*nameIn*(1-add)+add;
   text('浮沉条件专项练习',left,top,mix(n,26,add),black,560);
   alpha(part(add,.82,.17),()=>taskRowContent(cy,true))
  })
 }));
 alpha(back,()=>local(0,-27*(1-back),()=>pathway(t-period,0,practiceTile)))
};
scenes.idea=t=>{
 const take=range(1.26,.77),make=range(2.13,1.25),publish=range(5.75,1.06),arrive=range(9.18,.82),reset=range(11.82,1.18);
 const p=make-reset,q=publish-reset;
 const choices=[['搭个电路实验台',199,52],['自动整理错题',402,251]];
 alpha(1-part(take-reset,0,1),()=>choices.forEach(([v,x,y],i)=>{
  const yy=y+4*Math.cos(phase*2+i);
  paper(x-126,yy-28,252,56,28,white,.35);
  mid(v,x,yy+1,24,slate,500)
 }));
 const {surface,left,top,size,textX,right}=gameDelivery;
 const [x,y,w,h,r]=shift(shift([92,106,416,88,44],ideaQuiz,p),surface,q);
 scaleAt(300,150,1+.066*(take-make)-.052*hit(t,1.52),()=>{
  // Restore the quiz card's glass only after the input rim has faded out.
  paper(x,y,w,h,r,white,.83,part(p,.34,.2));
  alpha(1-part(p,.1,.59),()=>{
   mid('单词变成闯关游戏',278,151,34,black,580);
   circ(464,150,30,actionInk);glyph('up',464,150,31,white);
   aim(472,160,1.5,{dx:-84,dy:63});
  });
  chromaRim(x,y,w,h,r,((t>11?t-period:t)+.16)*1.27,1-part(p,.015,.32),hit(t,1.52,.18));
 });
 mask(x,y,w,h,r,()=>{
  alpha(part(p,.52,.48)*(1-part(q,0,.5)),()=>local(0,20*(1-p),()=>wordQuestion(true,t,ideaQuiz[0]+homeInset)));
  alpha(part(q,.42,.53),()=>{
   const f=arrive-reset,before=1-part(f,0,.54),after=part(f,.42,.58);
   const buttonW=190,action=right-buttonW,room=action-22-textX;
   appGlyph(left+size/2,top+size/2,size,'game','game');
   alpha(before,()=>local(0,-10*(1-before),()=>{
    text('单词闯关',textX,128,22,slate,540);
    solid('七年级（2）班',textX-1,172,27,black,'left',580,room+1);
    tapPill(t>8.86?'已发布':'部署并发布',action+buttonW/2,150,buttonW,58,8.74,23,'send',{done:t>8.86})
   }));
   alpha(after,()=>local(0,10*(1-after),()=>{
    text('学生端  /  我的任务',textX,128,21,slate,510,'left',room);
    solid('单词闯关',textX-1,172,32);
    deliveredPill('已送达',action,150,buttonW,9.91)
   }))
  })
 })
};
