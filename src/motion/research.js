/* A highlighted phrase moves from the plan to the shared document and review.
   One book icon identifies the same lesson at every size. */
function lessonBook(x,y,w,h){
 appGlyph(x+w/2,y+h/2,Math.min(w,h),'notes','book');
}
function noteStack(cx,cy,scale,focus=1){
 pose(cx,cy,scale,0,()=>{
  for(const [a,b] of [[-.135,'#ffdadb'],[.112,accentOnSurface(.14)]]){
   pose(0,0,1,a*focus,()=>paper(-132,-135,264,270,28,b,.32))
  }
  paper(-132,-135,264,270,28,white,.49,0);
  lessonInset('clouds',-115,-118,230,103,15,.49,.54,1.02);
  for(const [i,word,tag,color,bg,marker] of [
   [0,'红彤彤','颜色','#c53b51',withOpacity('#e54761',.115),'#ffd1da'],
   [1,'一匹马','形状',accent,accentAt(.10),accentAt(.16)]]){
   const y=17+i*65;
   const reveal=range(.18+.49*i,.97)-range(10.83-.23*i,1.07);
   box(-101,y+4,80*reveal,11,4,marker);
   text(word,-99,y,uiType.body,black,585);
   const x=21+6*(1-reveal);
   badge(tag,x,y-20,77,40,bg,color,uiType.caption);
  }
 })
}
function designCover(q){
 const z=.925+.022*Math.sin(phase);
 const a=1-part(q,.04,.54);
 alpha(a,()=>{
  controlLabel(91,110,'book','三年级  ·  语文',accent,uiType.label);
  solid('火烧云',88,184,uiType.metric,tint('fire',88,127,184),'left',690);
  text('观察颜色和形状的变化',91,249,uiType.body,graphite,515);
  tapPill('生成教案',185,332,188,57,2.22,uiType.label,'spark')
 });
 const k=part(time,.16,1.77)-range(10.62,1.38);
 const angle=(1-k)*.063,cy=225-4*Math.sin(phase),cx=577;
 alpha(1-part(q,.02,.63),()=>pose(cx,cy,1-.17*q,angle,()=>noteStack(0,0,z,.65+.35*k)));
 const [ix,iy,size]=shift([cx+66*z*Math.sin(angle),cy-66*z*Math.cos(angle),81*z],[137,100,66],q);
 alpha(part(q,.24,.39),()=>appGlyph(ix,iy,size,'notes','book',angle*(1-q)-.11*Math.sin(PI*q)))
}
function colorTab(x,y,w,h,values,active,shade=white){
 const each=(w-10)/values.length;
 box(x,y,w,h,h/2,black+'13');
 const sx=x+5+each*active;
 paper(sx,y+5,each,h-10,(h-10)/2,shade,.16);
 values.forEach((label,i)=>mid(label,x+5+each*(i+.5),y+h/2+1,uiType.label,Math.abs(active-i)<.5?black:slate,Math.abs(active-i)<.5?610:485))
}
scenes.prepare=t=>{
 const enter=range(2.31,1.16),exit=range(10.53,1.47),q=enter-exit;
 const a=motion(5.44,.76),b=motion(7.28,.75),c=motion(8.79,.76),active=a+b+c;
 const left=58,top=35;
 const zoom=1+.036*range(3.64,1.94)-.036*range(9.76,.89);
 camera(400,225+28*(zoom-1),zoom,()=>{
  const [x,y,w,h,r]=shift([20,18,760,413,41],[left,top,684,380,36],q);
  paper(x,y,w,h,r,white,.96);

  alpha(part(q,.67,.33),()=>{
   text('三年级语文',193,82,uiType.caption,slate,510);
   solid('《火烧云》教学设计',179,120,uiType.section);
   ticked(596,100,'已保存',.754);
   const start=160;
   colorTab(103,start,594,54,['教案','课件','资料','习题'],active);
   for(let i=0;i<3;i++)aim(360+i*146,193,[5.4,7.26,8.75][i],{group:'tabs',dx:-86,dy:60});
   mask(102,227,596,166,13,()=>{
    const page=(i,fn)=>{if(Math.abs(active-i)<1.04)local((i-active)*629,0,fn)};
    page(0,()=>{
     titleLift(3.17,'观察与表达',106,266,uiType.section,black,'left',615);
     entrance(3.5,12,()=>text('找出描写颜色和形状的词语。',106,316,uiType.body,graphite,490),24);
     entrance(3.9,12,()=>text('用自己的话说说云是怎样变化的。',106,362,uiType.body,slate,470),20);
    });
    page(1,()=>{
     text('哪些词写出了颜色的变化？',106,269,uiType.section,black,570);
     for(const [i,label,fg,bg] of [[0,'红彤彤','#ba3043','#ffe1e7'],[1,'金灿灿','#905319','#fff0c6'],[2,'半紫半黄',accent,accentAt(.09)]]){
      const xx=104+197*i;
      badge(label,xx,315,182,56,bg,fg,uiType.body)
     }
    });
    page(2,()=>{
     glyph('book',123,270,30,'#cf486f');
     text('描写颜色的词语表',159,271,uiType.body,black,550);
     glyph('mic',123,349,30,accent);
     text('课文朗读音频',159,350,uiType.body,black,550);
     line(159,310,693,310,palette.line,1.7)
    });
    page(3,()=>{
     text('随堂练习',105,264,uiType.label,azure,540);
     text('哪些词句写出了火烧云',105,315,uiType.section,black,540);
     text('变化得特别快？',105,359,uiType.section,black,540);
    })
   });
  });
  designCover(q)
 });
};
function editorHeader(word,peers=true){
 lessonBook(75,59,61,50);
 text('火烧云',148,84,uiType.section,black,610);
 text(word,250,84,uiType.caption,slate,510);
 if(peers)for(let i=0;i<3;i++)faceDot(635+34*i,84,['周','陈','李'][i],[2,0,1][i],21);
 line(77,132,719,132,palette.line,1.42)
}
scenes.together=t=>{
 const reset=range(9.75,1.25),highlight=range(.78,1.14)-range(5.43,.47);
 const closeup=range(.03,2.08)-range(4.92,1.6),replace=range(5.43,.51)-reset;
 const boxy=range(2.11,.89)-range(5.34,.57);
 camera(400-3*closeup,225+8*closeup,1+.048*closeup,()=>{
  paper(39,25,722,400,37);
  editorHeader('集体磨课',false);
  const shared=range(7.21,.87)-range(9.73,1.21);
  for(let j=0;j<3;j++)faceDot(mix(635+34*j,587+41*j,shared),mix(84,346,shared),['周','陈','李'][j],[2,0,1][j],21+3*shared);
  text('课堂活动',88,181,uiType.caption,slate,520);
  const start=88,end=screenTextWidth('读课文，说说云的变化。',uiType.title,535);
  if(highlight>0)box(79,217,highlight*(end+17),49,9,'#d8e9ff');
  const rev=range(5.85,1.34);
  if(replace<1)alpha(1-replace,()=>text('读课文，说说云的变化。',start,241,uiType.title,black,535));
  if(replace>0)alpha(replace,()=>{
   const s='圈出写颜色和形状变化的词。';
   lettering(s,88,241,uiType.title,5.75,1.44,black,550);
   if(t<8.28)box(88,267,rev*screenTextWidth(s,uiType.title,550),2,1,'#39af86');
  });
  alpha((1-boxy)*(1-replace),()=>{
   text('和同桌分享你看到的画面。',88,335,uiType.body,slate,480)
  });
  aim(88+highlight*end,254,.78,{until:1.92,name:'陈老师',color:'#2377e8',dx:87,dy:8,lead:.70,linger:.37});
  if(boxy>0)pose(402,296,.25+.75*boxy,0,()=>alpha(boxy,()=>{
   lens(-284,0,568,78,29,.62);
   faceDot(-240,39,'李',1,20);
   text('能先圈出写颜色和形状的词吗？',-204,40,uiType.body,black,510);
   tapPill('采纳',211,39,103,46,5.22,uiType.caption)
  }));
  entrance(7.58,10.03,()=>{ticked(104,341,'已同步到备课组',.86);});
 });
};
function screenTextWidth(s,n,w){ctx.font=w+' '+n+'px '+letters;return ctx.measureText(s).width}
function voice(x,y,w,h,t,n=70,ink=azure){
 for(let i=0;i<n;i++){
  const f=i/(n-1),step=w/n;
  const r=3+h*(.26+.74*Math.sin(f*PI))*(.12+.88*Math.abs(Math.sin(12*f-2.3*t)*Math.cos(32*f+4.88*t)));
  box(x+i*step,y-r,step*.54,2*r,step*.27,ink)
 }
}
scenes.observe=t=>{
 const unfold=range(2.31,1.09),fold=range(10.63,1.37),u=unfold-fold;
 const second=range(5.06,1.09)-range(10.7,1.1);
 const into=range(8.32,.89)-range(10.68,1.15);
 
 camera(400,225,1+.036*(range(.05,2.1)-range(2.36,1.33)),()=>{
  const [x1,y1,w,h]=shift([63,63,674,324],[42,29,716,392],u);
  paper(x1,y1,w,h,38);
  const [x,y2,dx,dy,r]=shift([85,85,276,280,27],[77,57,60,53,13],u);
  const focus=1-part(u,0,.58);
  alpha(focus,()=>pose(x+dx*.5,y2+dy*.5,.89*(1-u*.21),0,()=>{
   noteStack(0,0,1);
  }));
  const [ix,iy,sz]=shift([223,166.26,72.09],[107,83.5,53],u);
  alpha(part(u,.24,.39),()=>appGlyph(ix,iy,sz,'notes','book',-.14*Math.sin(u*PI)));
  alpha(1-part(u,.1,.67),()=>{
   text('听课记录',407,129,uiType.label,slate,550);
   solid('火烧云',404,191,uiType.heading,black);
   voice(408,266,240,29,t-12*range(7.01,2),46,filmColor(400,241,276));
   circ(414,329,7,'#fd4851');text('记录中',435,330,uiType.caption,slate,500)
  });
  alpha(part(u,.58,.42),()=>{
   text('火烧云',150,84,uiType.section,black,620);
   text('听课评课',252,84,uiType.caption,slate,530);
   for(let j=0;j<3;j++)faceDot(623+36*j,84,['李','陈','周'][j],[1,0,2][j],21);
   line(74,133,722,133,palette.line,1.45);
   const k=second;
   text('学生发言',88,184-k*12,uiType.caption,slate,515);
   alpha(1-second,()=>voice(81,344,605,24,t,93,filmColor(81,585,341)));
   const q=range(3.69,.85)-range(10.55,.9);
   const quote='我看见云变成了一匹马。',size=uiType.title-3*k;
   box(79,220-29*k,q*(screenTextWidth(quote,size,540)+18),46,9,'#ffecad');
   text(quote,88,243-k*29,size,black,540);
   aim(88+q*screenTextWidth(quote,size,540),254-k*29,3.69,{until:4.54,dx:75,dy:63,lead:.60});
   alpha(k,()=>local(0,51*(1-k),()=>{
    box(82,262,636,121,25,palette['film-review-bg']);
    alpha(1-into,()=>{
     faceDot(128,299,'陈',0,18);text('陈老师的评课意见',161,299,uiType.caption,slate,510);
     text('请学生找一句原文，说说理由。',110,348,uiType.body,black,535);
    });
    alpha(into,()=>{
     ticked(126,299,'已加入下一次备课',.79);
     text('追问「你从哪句话看出来的？」',110,348,uiType.body,black,555);
    });
    alpha(1-into,()=>{circ(670,322,22,actionInk);glyph('plus',670,322,23,white)});
    aim(675,327,8.25)
   }));
  });
 });
};
/* The title expands into the teaching plan and closes on the same frame. */
function researchTitle(k){
 const z=1-.45*k;
 alpha(1-part(k,.33,.4),()=>pose(400,225-214*k,z,0,()=>{
  const wave=.5+.5*Math.cos(phase*2);
  const c=spectrum(-154,-42+17*wave,308,[accentAt(.80),accent,'#c83d9a','#ed6749'],.2);
  mid('AI 教研',0,0,77,c,710);
 }))
}
function chapterScene(id,t,duration){
 const previous=[time,phase,period];
 time=t;period=duration;phase=TAU*t/duration;
 scenes[id](t);
 [time,phase,period]=previous
}
function relay(v,first){
 const a=first?[58,35,684,380,36]:[39,25,722,400,37];
 const b=first?[39,25,722,400,37]:[63,63,674,324,38];
 const begin=first?[137,100,66]:[105.5,84,50],end=first?[105.5,84,50]:[223,166.26,72.09];
 const pop=smoother((v-.12)/.31),settle=smoother((v-.58)/.30);
 const dwell=pop-settle;
 const [x,y,w,h,r]=shift(shift(a,[132,48,536,354,58],pop),b,settle);
 const hide=part(v,0,.16)-part(v,.85,.15);
 // Crossfade the two translucent surfaces without an opaque flash at the cut.
 if(v<.16)alpha(1-hide,()=>chapterScene(...(first?['prepare',10.5,12]:['together',9.5,11])));
 if(v>.85)alpha(1-hide,()=>chapterScene(...(first?['together',0,11]:['observe',0,12])));
 alpha(hide,()=>paper(x,y,w,h,r));
 const [ix,iy,u]=shift(shift(begin,[400,165,111],pop),end,settle);
 alpha(first?1:1-part(v,.85,.15),()=>appGlyph(ix,iy,u,'notes','book',-.08*Math.sin(TAU*pop)-.08*Math.sin(TAU*settle)));
 alpha(part(dwell,.34,.66),()=>mid(first?'集体磨课':'听课评课',400,275+23*(1-dwell),uiType.heading,filmColor(300,207,286),670))
}
// Keep every line on the sheet legible as the complete panel rises and settles.
function researchCut(k,fn){
 if(k<.74)researchTitle(k);
 if(k>0)alpha(part(k,.1,.32),()=>local(0,171*(1-k),()=>{
  scaleAt(400,225,.24+.76*k,fn)
 }))
}
scenes.research=t=>{
 if(t<2.5)return researchCut(range(.94,1.35),()=>chapterScene('prepare',0,12));
 if(t<13)return chapterScene('prepare',t-2.5,12);
 if(t<14.25)return relay((t-13)/1.25,true);
 if(t<23.75)return chapterScene('together',t-14.25,11);
 if(t<25)return relay((t-23.75)/1.25,false);
 if(t<35.5)return chapterScene('observe',t-25,12);
 researchCut(1-range(35.67,1.43),()=>chapterScene('observe',10.5,12));
};
