const tones=[
 [palette['eval-blue'],palette['eval-sky']],
 [palette['eval-violet'],palette['eval-lilac']],
 [palette['eval-coral'],palette['eval-apricot']]
];
function dataArc(x,y,r,width,value,index,base=black+'10'){
 const [ink,bright]=tones[index],a=-PI/2,p=clamp(value);
 circ(x,y,r,null,base,width);
 if(p<=.002)return;
 // Keep both round caps in the legend color as the visible sweep changes.
 const g=ctx.createConicGradient(a,x,y);
 g.addColorStop(0,ink);g.addColorStop(.44*p,bright);g.addColorStop(.96*p,ink);
 ctx.beginPath();ctx.arc(x,y,r,a,a+TAU*p);stroke(g,width);
}
const evaluationInk=(x,y,w,slope=0)=>spectrum(x,y,w,[tones[0][0],accent,tones[1][0]],slope);
scenes.faculty=t=>{
 const q=range(2.04,1.21)-range(8.78,1.22),focus=range(5.4,.83)-range(8.6,1.07);
 const z=range(.09,1.93)-range(2.13,1.16)+focus;
 camera(400+5*z,225+4*focus,1+.029*z,()=>{
  paper(...shift([85,53,630,344,46],[50,32,700,384,37],q));
  alpha(1-part(q,.05,.6),()=>{
   mid('教学反馈',400,128,uiType.title);
   line(400,188,400,322,palette.line,1.6);
  });
  const y=mix(282,94,q)-7*focus;
  [0,1].forEach(i=>{
   const x=mix(i?549:245,i?604:388,q),c=tones[i][0];
   alpha(1-part(q,.05,.63),()=>{
    const k=range(.06+i*.14,.64)-range(9.19,.81);
    const value=i?'1':'36',sz=uiType.metric+2*k,wide=screenTextWidth(value,sz,695);
    mid(value,x-14,y-61,sz,c,695);
    text('份',x+wide/2-6,y-55,uiType.caption,c,540);
   });
   const head=part(q,.36,.34);
   alpha(1-head,()=>mid(i?'教研室评价':'学生评价',x,y+8,uiType.body,slate,525));
   alpha(head,()=>mid(i?'教研室':'学生评教',x,y,uiType.label,c,600));
   
  });
  const exit=1-range(8.72,.37);
  alpha(part(q,.55,.45),()=>{
   text('满分 5 分',103,y,uiType.caption,slate,510);
   line(99,y+35,701,y+35,palette.line,1.6);
   [[4.7,4.5],[4.3,4.5],[4.1,4]].forEach((vals,i)=>{
    const row=y+85+i*(84-20*focus)-11*focus;

    if(i===2)alpha(part(t,5.13,.19),()=>{
     box(83,row-28,634,56,17,accentAt(mix(.065,.085,focus)),accentAt(.09*(1-focus)),1.1);
    });
    alpha(part(time,2.72+i*.32,.35)*exit,()=>{
     text(['讲解清晰','课堂互动','作业反馈'][i],103,row,uiType.body,black,i===2?590:505);
     vals.forEach((v,j)=>{
      const x=388+216*j,a=motion(2.92+i*.39+j*.14,1.14);
      dataArc(x-30,row,16,6.75,v/5*a,j,palette.border);
      solid((v*a).toFixed(1),x+4,row+1,uiType.section,black,'left',615);
     })
    })
   });
   aim(664,y+253-51*focus+6,5.4,{dy:-72});
   alpha(focus,()=>entrance(5.96,8.98,()=>{
    glyph('spark',112,359,28,accent);
    text('批改作业时，标出易错步骤并给出修改示例。',140,360,uiType.label,black,530,'left',554)
   },17));
  })
 })
};
function trendLine(f){
 const points=[[115,302],[305,217],[490,249],[680,158]];
 points.forEach(([x,y],i)=>{
  dash(()=>line(x,152,x,317,black+'30',1.45),[3,7]);mid('第 '+(i+1)+' 周',x,359,uiType.caption,slate,530);
 });
 mask(84,126,639*f,208,0,()=>{
  const line=new Path2D('M115 302 C185 302 235 217 305 217 S414 249 490 249 S604 158 680 158');
  const area=new Path2D(line);area.lineTo(680,329);area.lineTo(115,329);area.closePath();
  const ink=evaluationInk(115,0,565);
  ctx.fillStyle=gradient(0,152,0,330,tones[1][0]+'36',tones[0][0]+'00',tones[0][0]+'20');ctx.fill(area);
  ctx.lineWidth=7;ctx.strokeStyle=ink;ctx.stroke(line);
  points.forEach(([x,y])=>circ(x,y,9.8,white,ink,5.6))
 })
}
function radarChart(k){
 const x=240,y=231,r=111,indices=[0,1,2,3,4];
 const xy=(i,s)=>[x+s*Math.sin(TAU*i/5),y-s*Math.cos(TAU*i/5)];
 for(const n of [.25,.5,.75,1])path(indices.map(i=>xy(i,r*n)),palette.border,1.6,true);
 for(let i of indices)line(x,y,...xy(i,r),palette.border,1.3);
 const tips=[85,96,76,80,89].map((s,i)=>xy(i,s*motion(6.97+.11*i,1.07)*k));
 const ink=evaluationInk(x-80,y-40,160,.5);
 path(tips,ink,4.4,true,gradient(x-80,y-40,x+80,y+40,tones[0][1]+'55',tones[1][0]+'36',accentAt(.20)));
 tips.forEach(([a,b])=>circ(a,b,9,white,ink,4.2));
 ['德','智','体','美','劳'].forEach((s,i)=>mid(s,...xy(i,141),uiType.caption,black,580));
}
scenes.student=t=>{
 const q=range(2.42,1.03),r=range(6.08,1.19),out=range(10.79,1.21);
 const z=range(.07,2.32)-q+range(3.9,2.13)-r+range(7.84,2.89)-out;
 const k=range(.05,1.22)-range(10.98,1.02);
 camera(400,225+4*z,1+.034*z,()=>{
  paper(47,34,706,382,39);
  const exit=1-q+out;
  alpha(exit,()=>{
   const [x,y,s]=shift([237,222,1],[134,277,.16],q-out);
   pose(x,y,s,0,()=>{
    dataArc(0,0,111,26,(12+6*k)/23,0);
    mid(Math.round(12+6*k)+' / 23',0,-14,uiType.title,black,680);
    mid('任务完成',0,28,uiType.label,slate,555)
   });
   alpha(exit,()=>local(50*(1-exit),0,()=>{
    controlLabel(430,130,'chart','多学科学习记录',accent,uiType.label);
    const count=String(Math.round(56+14*k));
    solid(count,427,216,uiType.metric,tint('blue',426,60,216));
    text('条有效作答',489,219,uiType.body,black,560);
    tapPill('查看趋势',524,309,190,55,2.38,uiType.label,'trend')
   }))
  });
  alpha(q-r,()=>{
   local(0,(1-q)*31-r*38,()=>{
    solid('作答正确率',96,95,uiType.title);text('近四周',273,96,uiType.caption,slate,520);
    tapPill('五育评价',611,95,177,49,6.04,uiType.caption,'arrow');
    trendLine(range(2.97,2.41))
   });
  });
  alpha(r-out,()=>{
   scaleAt(245,225,.72+.28*(r-out),()=>radarChart(1-out));
   solid('五育评价',448,98,uiType.title);
   ['小组协作','数学探究','耐力跑','绘画创作','校园种植'].forEach((s,i)=>{
    entrance(6.95+.35*i,11.38,()=>{
     const y=162+i*49;
     text(['德育','智育','体育','美育','劳动'][i],450,y,uiType.caption,slate,505);
     text(s,544,y,uiType.body,black,580)
    },16)
   })
  })
 })
};
scenes.lesson=t=>{
 const q=range(1.94,1.26)-range(8.75,1.25),tip=range(5.75,1.02)-range(8.58,1.06);
 const z=range(0,1.9)-range(1.93,1.24)+range(3.42,2.3)-range(5.77,1.18)+range(6.83,1.67)-range(8.54,1.46);
 camera(400,225+2*tip,1+.032*z,()=>{
  const [x,y,w,h,r]=shift([26,20,748,410,44],[46,30,708,390,38],q);
  paper(x,y,w,h,r);
  const [cx,cy]=shift([566,225],[245,225],q);
  const alphaScore=part(q,.65,.35);
  alpha(alphaScore,()=>{
   [4.8,4.2,3.6].forEach((v,i)=>{
    const u=motion(2.75+.28*i,1.71);
    const sh=i===2?1:1-.61*tip;
    alpha(sh,()=>dataArc(cx,cy,132-i*27,21,v/5*u,i));
    alpha(sh,()=>entrance(2.86+i*.24,9.3,()=>{
     const y=161+76*i-(64+15*i)*tip;
     if(i===2)alpha(part(t,5.26,.21)*(1-tip),()=>{
      box(426,y-29,289,58,17,palette['eval-highlight'],palette['eval-highlight-edge'],1.1)
     });
     circ(451,y,7,tones[i][0]);text(['实验演示','原理讲解','动手验证'][i],470,y,uiType.body,black,535);
     right((u*v).toFixed(1),692,y,uiType.title,tones[i][0],650)
    },17));
   });
   alpha(1-tip,()=>text('课堂评价  /  满分 5 分',445,94,uiType.caption,slate,510));
   alpha(tip,()=>entrance(6.17,9,()=>{
    box(426,253,283,133,22,palette['eval-highlight']);
    text('改进建议',450,284,uiType.caption,'#b94222',575);
    solid('多留一点时间，',449,323,uiType.body,black,'left',545);
    solid('让每组动手验证。',449,357,uiType.body,black,'left',545)
   }));
   aim(612,322-94*tip,5.55,{dx:-74,dy:-67});
  });
  // The lesson symbol becomes the shared origin of the three component scores.
  const s=1+.04*Math.sin(phase),intro=1-part(q,.03,.61);
  alpha(intro,()=>{
   controlLabel(99,121,'chart','课堂评价',accent,uiType.label);
   solid('浮力从哪里来',96,206,uiType.heading);
   tapPill('查看 5 份反馈',209,310,221,57,1.87,uiType.label,'arrow');
   tones.forEach((_,i)=>{
    const p=.62+.105*i+.115*Math.sin(phase+i*.68);
    dataArc(cx,cy,(119-22*i)*s,16,p,i)
   })
  });
  const sz=81-3*q;
  appGlyph(cx,cy,sz,'physics','flask',-.09*Math.sin(PI*q));
 })
};
