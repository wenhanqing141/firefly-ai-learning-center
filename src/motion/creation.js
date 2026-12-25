/* Content uses the film's 800 x 450 grid. Add the padding before the
   camera zoom, then balance the outer margins for the current frame. */
const lessonPadding=32;
function lessonBounds(width,height){
 return {left:(W-width)/2,top:(H-height)/2,right:(W+width)/2,bottom:(H+height)/2,width,height}
}
function lessonCard(height,zoom,r,opacity,content){
 if(opacity<=.001)return;
 const scale=compositionScale[currentClip]*zoom;
 const width=height+(W-H)/scale;
 const inner=lessonBounds(width,height);
 const outer=lessonBounds(width+2*lessonPadding,height+2*lessonPadding);
 const frame=[outer.left,outer.top,outer.width,outer.height,r];
 camera(W/2,H/2,zoom,()=>{
  alpha(opacity,()=>paper(...frame));
  mask(...frame,()=>content(inner))
 })
}

function promptBox(x,y,w,h,label,s,promptAt=0,n=35){
 const cy=y+h/2,cx=x+w-h/2;
 const tap=hit(time,s,.16);
 lettering(label,x+38,cy,n,promptAt,1.69,graphite,540);
 const r=h*.359;
 scaleAt(cx,cy,1-.085*hit(time,s,.08)+.025*hit(time,s+.175,.12),()=>{
  halo(cx,cy,r*1.62,actionInk,.14*tap);
  circ(cx,cy,r,actionInk);
  glyph('up',cx,cy,1.06*r,white)
 });
 aim(cx+r*.33,cy+r*.33,s,{dx:-108,dy:84})
}
// Keep a light patch under the word and deepen the lower-right edge against the white panel.
function journeyWash(x,y,w,h,r,opacity){
 if(opacity<=0)return;
 alpha(opacity,()=>mask(x+1,y+1,w-2,h-2,r-1,()=>{
  const wash=ctx.createLinearGradient(x,y+h*.58,x+w,y+h*.91);
  const colors=[palette['film-journey-sky'],accentOnSurface(.21),accentOnSurface(.18),accentOnSurface(.19)];
  colors.forEach((color,i)=>wash.addColorStop(i/(colors.length-1),color));
  ctx.fillStyle=wash;ctx.fillRect(x,y,w,h);
  const mist=(u,v,radius,color)=>{
   const cx=x+w*u,cy=y+h*v;
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,w*radius);
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
   ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  };
  mist(.98,.03,.79,accentAt(.045));
  mist(.48,.81,.48,white+'54');
  mist(1,1,.5,accentAt(.20));
 }));
}
function appWordQuestion(t,frame,focus){
 const n=82,x=W/2,when=7.30;
 const {left,right:end,top,bottom}=frame;
 const wrong=t>=5.18&&t<6.18,ok=t>=when+.09,retry=t>6;
 // Only make room below the choices while feedback is visible.
 const notice=part(t,5.15,.34)-part(t,6.01,.34)+part(t,7.39,.34);
 const gap=24,w=(end-left-gap)/2,h=68;
 const headY=top+14,yy=bottom-h/2-44*notice;
 const y=(headY+14+yy-h/2)/2-3*focus;
 controlLabel(left,headY,'game','单词闯关',black,25);
 right(retry?'错词重练':'第 1 题',end,headY+1,24,retry?accent:slate,525);
 scaleAt(x,y,1+.065*hit(t,6.2,.24),()=>{
  mid('journey',x-n*.53,y,n,tint('journey',x-n*2.24,n*3.45,y),710);
  speaker(x+n*1.84,y+4,n*.39,4.03)
 });
 local(wrong?Math.sin(53*t)*7*hit(t,5.3,.16):0,0,()=>{
  choiceUI(left+w/2,yy,w,h,'A','旅程',ok?1:0,when,28);
  choiceUI(end-w/2,yy,w,h,'B','森林',wrong?-1:0,5.09,28);
 });
 alpha(part(notice,.68,.32),()=>{
  if(wrong)mid('再试一次',x,bottom-13,26,'#ce3e52',550);
  if(ok)mid('答对了，重练完成。',x,bottom-13,26,green,550)
 })
}
scenes.create=t=>{
 const expand=range(2.4,1.18),publish=range(9.04,1.29),reset=range(14.77,1.23);
 const step=expand-reset,uploaded=range(12.01,.97);
 const pro=mix(1.012,1.062,range(.14,2.04)-expand);
 const focus=range(4.65,1.36)-range(7.84,1.21);
 const zoom=pro+.064*focus;
 const exerciseH=276,coverH=246;
 const innerH=mix(94-2*lessonPadding,mix(exerciseH,coverH,publish),step);
 lessonCard(innerH,zoom,mix(34,38,publish),part(step,.13,.44),panel=>{
  const open=part(step,.27,.56);
  const quiz=open*(1-part(publish,.015,.36));
  alpha(quiz,()=>{
   const k=panel.height/exerciseH;
   const bounds=lessonBounds(panel.width/k,exerciseH);
   scaleAt(W/2,H/2,k,()=>appWordQuestion(t,bounds,focus))
  });
  const drop=part(publish,.14,.84);
  if(!drop)return;
  const reveal=part(step,.29,.54);
  const w=270,r=24,top=(H-coverH)/2;
  const closeScale=Math.min(1,panel.height/coverH);
  const coverScale=(.91+.09*drop)*closeScale;
  const cx=mix(W/2,panel.left+coverScale*w/2,drop),x=cx-w/2;
  alpha(reveal*part(publish,.32,.36),()=>scaleAt(cx,H/2,coverScale,()=>{
   box(x,top,w,coverH,r,white,black+'10',1);
   journeyWash(x,top,w,coverH,r,1);
   lessonInset('journey',x+16,top+16,w-32,152,15,.84,.33,1.016);
   mid('journey',cx,top+205,46,tint('journey',cx-85,170,top+205),690);
  }));
  const enter=part(publish,.55,.44),copy=reveal*enter;
  const column=300,tx=panel.right-column;
  alpha(copy*(1-part(uploaded,.025,.46)),()=>local(12*(1-enter),-26*uploaded,()=>{
   smallLabel('单词闯关',tx,142);
   solid('七年级（2）班',tx-3,211,39,black,'left',615,column);
   tapPill(t>11.85?'发布成功':'部署并发布',tx+column/2,299,column,60,11.7,25,'send',{done:t>11.85})
  }));
  alpha(copy*part(uploaded,.45,.53),()=>scaleAt(panel.right,H/2,closeScale,()=>{
   const dy=26*(1-uploaded);
   smallLabel('学生端  /  我的任务',tx,148+dy);
   solid('单词闯关',tx-2,217+dy,45,black);
   receiptMark(tx,300+dy,'全班已收到',12.65)
  }))
 });
 const prompt=1-part(step,.02,.36);
 if(prompt>0)alpha(prompt,()=>{
  const age=t>14?t-period:t;
  camera(400,225,pro-.07*(1-prompt),()=>{
   paper(78,178,644,94,47,white,.62,0);
   chromaRim(78,178,644,94,47,age+.14,1-part(step,.015,.26),hit(t,2.36,.16));
   mid('AI 应用创作',400,111,27,slate,530);
   if(t>14)promptBox(78,178,644,94,'把单词变成闯关游戏',99,15.165,35);
   else promptBox(78,178,644,94,'把单词变成闯关游戏',2.36,-.835,35);
   mid('英语  ·  错词可重练',400,337,25,slate,490);
  })
 })
};

/* A single, instrumented simulation panel moves between question, experiment
   and explanation. Its waterline, depth ruler and force arrows share a scale. */
function waterPane(x,y,w,h,v,lab,forces){
 const f=time>=20?time-21:time;
 const drift=3*Math.sin(2*phase),waveT=3*phase;
 const surface=159+drift*(1-lab);
 mask(x,y,w,h,27,()=>{
  local(x,y,()=>{
   ctx.scale(w/316,h/316);
   box(0,0,316,316,0,gradient(0,0,265,293,accentOnSurface(.08),'#e2fbff','#f0f7ff'));
   for(let n=0;n<9;n++){
    const xy=32*n+30;
    line(0,xy,316,xy,'#6189d01d',1.05);
    line(xy,0,xy,316,'#6189d01d',1.05)
   }
   const water=()=>{
    ctx.beginPath();ctx.moveTo(-8,329);
    for(let i=-8;i<=324;i+=2)ctx.lineTo(i,surface+(1-lab*.83)*(3*Math.sin(i*.034+waveT)+1.9*Math.cos(i*.053-waveT)));
    ctx.lineTo(324,329);ctx.closePath()
   };
   water();fill(gradient(0,surface,0,316,'#93e8ff','#6493f6','#89c9ff'));
   // Show the hull as a cross section. Equal opposing arrows appear only at equilibrium.
   alpha(1-part(lab,.06,.62),()=>local(152,surface,()=>{
    const angle=.025*Math.sin(phase*3)*(1-forces);
    pose(0,-1,1,angle,()=>{
     const hull=new Path2D('M-102-38Q-108-38-104-31L-76 20Q-67 37-47 37H47Q67 37 76 20L104-31Q108-38 102-38Z');
     ctx.fillStyle=gradient(-20,-38,7,42,accentOnSurface(.62),accent,accentOnSurface(.86));ctx.fill(hull);ctx.strokeStyle=white+'ea';ctx.lineWidth=3;ctx.stroke(hull);
     line(-91,-28,91,-28,accentOnSurface(.32),2.5);
     for(let i=-2;i<=2;i++)circ(i*29,-13,4,white+'dc');
     const a=part(f,.11,1.21),b=part(f,.42,1.36);
     alpha((1-forces)*(1-part(f,2.67,.51))*part(f,.05,.67),()=>{
      for(const [cx,p,col] of [[-34,a,'#74b4ff'],[32,b,'#ffa775']]){
       const k=1-p;
       box(cx-30,-81-21*k,60,42,6,gradient(cx,-95,cx+25,-45,col,col+'ed'),white,2);
       for(let i=-1;i<=1;i++)line(cx+13*i,-72-21*k,cx+13*i,-49-21*k,white+'71',2.5)
      }
     })
    })
   }));
   alpha(part(lab,.38,.62),()=>{
    const depth=v*.44,bottom=surface+depth,top=bottom-132;
    line(132,-1,132,top+2,ash+'cf',3);
    box(89,top,86,132,13,gradient(94,top,169,bottom,accentOnSurface(.55),accent,accentOnSurface(.82)),white,2.5);
    for(let i=1;i<=4;i++)line(99,top+i*26.4,112,top+i*26.4,white+'ba',2.5);
    circ(132,top+12,5,white+'cc');
   });
   water();fill(gradient(10,surface,29,316,'#37d5ff41','#4d81ff45'));
   stroke(white+'fa',3.6);
   if(lab>.001)alpha(part(lab,.35,.65),()=>{
    for(let j=0;j<13;j++)line(20,surface+j*10,j%3===0?41:32,surface+j*10,white+'cc',2.6);
    const top=266-v*.46;
    arrow(219,266,219,top,'#123cbe',5.6,15);
    mid('浮力',224,top-25,23,'#133e99',590)
   });
   if(forces>0)alpha(forces,()=>{
    const k=motion(8.45,1.06);
    for(const d of [-1,1]){
     const col=d===1?'#b94611':'#1261cd',target=surface+d*112*k;
     if(k>0)arrow(152,surface,152,target,col,6.2,14*k);
     alpha(part(k,.16,.56),()=>{
      box(168,target-21,85,43,21,white+'eb');
      mid(d===1?'重力':'浮力',210,target+1,23,col,590)
     })
    }
    circ(152,surface,6,white,accent,2.5);
   });
  })
 });
 box(x,y,w,h,27,null,accentAt(.065),1.5)
}
function waterControls(v,frame){
 const force=(v*.0098).toFixed(2);
 const x=frame.left+frame.height+44,end=frame.right;
 const volumeY=frame.top+76,rail=volumeY+36,sx=x+(end-x)*v/300;
 const noteY=frame.bottom-14,showNote=5.92;
 controlLabel(x,frame.top+14,'flask','互动实验',accent,26);
 text('排水体积',x,volumeY,25,slate,545);
 right(v+' cm³',end,volumeY,29,black,640);
 box(x,rail-4.5,end-x,9,4.5,palette.line);
 box(x,rail-4.5,sx-x,9,4.5,tint('blue',x,end-x,rail));
 shadow(()=>circ(sx,rail,15,white,accentAt(.20),1.5),.17,9,2);
 circ(sx,rail,6,accent);
 aim(sx+2,rail+1,4.12,{until:6.28,dx:-74,dy:71,lead:.57});
 // Center the readout between the thumb and the space above the conclusion.
 const resultBottom=mix(frame.bottom,noteY-12,range(showNote,.55));
 const forceY=(rail+15+resultBottom)/2;
 text('浮力',x,forceY,25,slate,540);
 right(force+' N',end,forceY,57,tint('blue',end-200,200,forceY),670);
 entrance(showNote,8.36,()=>solid('排水越多，浮力越大。',x-1,noteY,27,black,'left',550,end-x),12);
}
scenes.classroom=t=>{
 const demo=range(2.84,1.06)-range(7.68,1.14),explain=range(7.95,.96)-range(11.06,.92);
 const toQuiz=range(15.77,.96),reset=range(19.98,1.02);
 const follow=range(11.08,.87);
 const intro=1-part(t,2.74,.49)+part(reset,.47,.53);
 const v=Math.round(100+140*range(4.12,2.16));
 const push=range(.18,1.94)-range(2.62,1.13);
 const innerH=mix(270,220,follow-toQuiz);
 lessonCard(innerH,1+.053*push,36,1,frame=>{
  const {left,right:end,top,bottom,width,height}=frame;
  const travel=height+2*lessonPadding;
  alpha(intro,()=>local(-27*demo,0,()=>{
   controlLabel(left,top+14,'book','物理  ·  15 分钟',accent,24);
   solid('钢铁巨轮',left-2,175,46);
   solid('为何能漂浮？',left-2,235,46);
   tapPill('生成课堂',left+102,bottom-30,204,60,2.53,25,'spark');
  }));
  alpha(part(demo,.87,.125),()=>local(32*(1-demo),0,()=>waterControls(v,frame)));
  alpha(part(explain,.43,.55),()=>{
   controlLabel(left,top+14,'flask','受力分析',accent,25);
   solid('巨轮漂浮时',left-2,175,43);
   solid('浮力 = 重力',left-2,235,46,tint('blue',left,252,235));
   tapPill('随时追问',left+102,bottom-30,204,60,10.98,25,'ask')
  });
  alpha(1-part(follow-reset,0,.58),()=>{
   const cover=1-part(t,2.62,.65)+part(t,19.26,.55);
   const w=mix(height,328,cover);
   const media=[mix(end-w,left,demo),top,w,height];
   if(cover<1)waterPane(...media,v,demo,explain);
   alpha(cover,()=>lessonInset('ship',...media,23,.52,.31,1+cover*(.07+.036*(1-Math.cos(phase*2)))))
  });
  alpha(part(follow,.5,.45)*(1-part(toQuiz,.12,.72)),()=>local(0,28*(1-follow)-travel*toQuiz,()=>{
   controlLabel(left,top+14,'ask','课堂追问',accent,24);
   solid('铁块会沉，钢船为什么能浮？',left-2,top+77,38,black);
   alpha(1-part(time,12.83,.46),()=>{
    const y=bottom-42;
    box(left,y-42,width,84,42,white,palette.border,1.35);
    chromaRim(left,y-42,width,84,42,(t-11.61)*1.63,onstage(11.64,13.15,.32)*.82);
    glyph('mic',left+44,y,32,accent);
    voice(left+84,y,width-124,28,t,66,filmColor(left+84,width-124,y))
   });
   titleLift(13.10,'空心船体能排开更多的水，',left-2,bottom-65,34,black,'left',515);
   titleLift(13.33,'浮力就能托住整艘船。',left-2,bottom-17,34,black,'left',515)
  }));
  alpha(part(toQuiz,.03,.69)*(1-part(reset,0,.53)),()=>local(0,travel*(1-toQuiz)+30*reset,()=>{
   const gap=24,w=(width-gap)/2;
   const feedback=part(t,18.13,.36),y=bottom-34-54*feedback;
   controlLabel(left,top+14,'practice','随堂测验',accent,26);
   solid('货物增加，船身会怎样？',left-2,top+104-22*feedback,41,black);
   choiceUI(left+w/2,y,w,68,'A','吃水更深',t>=18.11?1:0,18.04,28);
   choiceUI(end-w/2,y,w,68,'B','吃水变浅',0,99,28);
   alpha(part(feedback,.69,.31),()=>receiptMark(left+1,bottom-18,'载重增加，需要排开更多的水。',18.36))
  }))
 });
};
