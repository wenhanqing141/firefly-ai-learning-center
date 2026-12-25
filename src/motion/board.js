/* Two pendula share the release angle. Before release only the second length changes. */
function porcelain(x,y,r,i,theta){
 const [a,b,c]=jewels[i];
 halo(x,y+r*.32,r*1.45,a,.24);
 pose(x,y,r/100,.31*theta,()=>{
  const g=ctx.createRadialGradient(-36,-54,2,1,-4,106);
  for(const [n,col] of [[0,white],[.22,c],[.55,a],[.79,b],[.94,c],[1,white]])g.addColorStop(n,col);
  circ(0,0,100,g,white+'ed',2.3);
  withState(()=>{
   circ(0,0,98,null);ctx.clip();
   halo(33,68,81,c,.83,28);
   ellipse(-4,-59,81,38,gradient(-16,-98,7,-23,white+'a7',white+'06'));
   ctx.rotate(-.48);
   halo(-7,-77,62,white,.81,11);halo(16,-71,26,white,.9,9);
   ctx.beginPath();ctx.arc(1,-1,91,.22,1.67);stroke(white+'a1',2.1)
  })
 })
}
function steelLine(x,y,x2,y2,thick){
 line(x,y,x2,y2,gradient(x,y,x2,y2,accentAt(.76),accentAt(.51),accentAt(.22)),thick)
}
function drawFormula(x,y,s,p,c){
 const glyphs=[
 [[2,8],[28,8],[1,39],[28,39]],
 [[48,16],[72,16]],[[48,30],[72,30]],
 [[92,8],[117,38]],[[116,8],[93,38]],
 [[122,1],[125,-3],[131,-3],[135,0],[134,4],[122,16],[137,16]],
 [[154,23],[179,23]],
 [[198,8],[210,37]],[[224,8],[208,45],[204,50],[194,51]],
 [[230,1],[233,-3],[239,-3],[243,0],[242,4],[230,16],[245,16]]
 ];
 local(x,y,()=>{
  ctx.scale(s,s);
  glyphs.forEach((g,j)=>{
   const fraction=clamp((p*glyphs.length-j)*1.07);if(!fraction)return;
   const n=fraction*(g.length-1),a=Math.floor(n),points=g.slice(0,a+1);
   if(a+1<g.length)points.push(g[a].map((pt,k)=>mix(pt,g[a+1][k],n-a)));
   path(points,c,j===5||j===9?2.9:4.1);
   if(fraction<1){const end=points.at(-1);halo(end[0],end[1],23,ice,.85);circ(end[0],end[1],3.2,white)}
  })
 })
}
/* Parametric surface z = x² - y². Rotate in 3-D, then use perspective division
   and depth ordering. Fine specular isolines follow the surface in object space. */
function surface(t,k){
 const p=sweep(t,.08,5.55);
 const angle=.22+p*3.48,ca=Math.cos(angle),sa=Math.sin(angle);
 const tilt=.36+.16*Math.cos(t*1.2),ct=Math.cos(tilt),st=Math.sin(tilt);
 const zoom=1+.37*(1-k)+.038*Math.sin(t*.93);
 const R=136*zoom;
 const point=(x,y)=>{
  const z=(x*x-y*y)*k,b=sa*x+ca*y,h=ca*x-sa*y;
  const d=b*ct+z*st;
  const q=R*4.8/(4.8+.56*d);
  return [557+q*h,223-q*(ct*z+st*b),d]
 };
 const N=30,data=[];
 const mesh=Array.from({length:N+1},(_,a)=>Array.from({length:N+1},(_,b)=>point(a*2/N-1,b*2/N-1)));
 for(let a=0;a<N;a++)for(let b=0;b<N;b++){
  const pts=[mesh[a][b],mesh[a+1][b],mesh[a+1][b+1],mesh[a][b+1]];
  const x=(a+.5)*2/N-1,y=(b+.5)*2/N-1,depth=pts.reduce((s,v)=>s+v[2],0)/4;
  const localZ=x*x-y*y;
  const hue=226+54*localZ+23*(x+y);
  const shine=Math.abs((2*y*ca-2*x*sa+.65)/Math.sqrt(.5+4*x*x+4*y*y));
  const highlight=Math.pow(clamp(.96-Math.abs(.29-shine)),5);
  const light=56+Math.sin(x*1.4-y*.67)*9+highlight*26+9*(x*x+y*y);
  // Keep the aqua side of the mesh and blend its blue edge into the accent.
  // Composite highlights before drawing the opaque faces in depth order.
  const brightness=clamp(light,42,86);
  let color;
  if(hue<=212)color='hsl('+hue+',88%,'+brightness+'%)';
  else{
   const pigment=shift([44,136,242],accentRGB,smoother((hue-212)/40));
   const lit=brightness<56?pigment.map(v=>v*brightness/56):shift(pigment,surfaceRGB,(brightness-56)/44);
   color='rgb('+lit.map(Math.round).join(',')+')';
  }
  data.push({pts,depth,c:color})
 }
 data.sort((a,b)=>b.depth-a.depth);
 for(const cell of data){
  const points=cell.pts.map(v=>[v[0],v[1]]);
  path(points,cell.c,1.44,true,cell.c);path(points,white+'5a',.77,true)
 }
 for(let off=0;off<=N;off+=N){
  path(mesh[off].map(q=>q.slice(0,2)),withOpacity(accentOnSurface(.20),.8),1.36);
  path(mesh.map(a=>a[off].slice(0,2)),'#cffaffce',1.36)
 }
}
scenes.lab=t=>{
 const q=range(1.66,1.33)-range(10.81,1.19),change=range(3.42,1.54),release=range(5.42,.56),finish=range(10.8,.91);
 const periodOf=l=>TAU*Math.sqrt(l/9.81),lengthB=.65+.60*change,colors=[accent,'#007d7a'];
 const zoom=range(.04,1.59)-range(1.65,1.34)+range(6.26,4.55)-finish;
 camera(400,225+6*zoom,1+.035*zoom,()=>{
  const [px,py,pw,ph,pr]=shift([93,341,284,52,26],[45,35,403,380,34],q);
  alpha(part(q,.05,.83),()=>{
   paper(px,py,pw,ph,pr,white,.8);
   box(86,67,322,11,6,gradient(0,67,0,78,palette.border,ash,palette.bg));
  });
  for(let i=1;i>=0;i--){
   const l=i?lengthB:.65,cycle=periodOf(l),pivot=150+i*181,c=colors[i],len=l*192;
   const theta=.232*Math.cos(Math.max(0,t-5.75)*TAU/cycle);
   const heroAngle=.122*Math.cos(phase*4+i*1.62);
   const x=mix(i?321:157,pivot,q),y=mix(i?-203:-135,80,q);
   const u=x+mix((i?356:397)*Math.sin(heroAngle),len*Math.sin(theta),q);
   const v=y+mix((i?356:397)*Math.cos(heroAngle),len*Math.cos(theta),q);
   const r=mix(i?67:87,28.5,q);
   alpha(part(q,.75,.25),()=>{
    dash(()=>line(x,81,x,346,ash+'57',1.5),[1,6]);
    ctx.beginPath();ctx.arc(x,y,len,PI/2-.265,PI/2+.265);stroke(c+'64',2.1);
    mid((i?'B   ':'A   ')+l.toFixed(2)+' m',x,372,uiType.label,c,575)
   });
   steelLine(x,y,u,v,3.2);alpha(q,()=>circ(x,82,6,c));
   halo(u,mix(i?356:391,345,q),r*1.42,c,.21,11);
   porcelain(u,v,r,i?2:0,mix(heroAngle,theta,q)*4);
   if(i)aim(u+6,v+6,3.42,{until:4.96,group:'pendulum',lead:.57,dx:88,dy:53});
  }
  alpha(1-part(q,0,.35),()=>{
   controlLabel(483,127,'flask','虚拟仿真',accent,uiType.label);
   solid('单摆实验',479,207,uiType.heading);
   tapPill('载入黑板',577,307,189,57,1.7,uiType.label,'plus')
  });
  entrance(2.46,5.88,()=>{
   text('调长 B 组摆线',497,122,uiType.body,slate,555);
   solid(lengthB.toFixed(2)+' m',494,208,uiType.metric,tint('mint',485,225));
   tapPill('同时释放',590,307,186,57,5.48,uiType.label,'play',{group:'pendulum'})
  });
  alpha(release*(1-finish),()=>{
   for(let i=0;i<2;i++)entrance(5.68+i*.22,11.34,()=>{
    text((i?'B':'A')+' 组周期',501,91+119*i,uiType.caption,slate,525);
    solid(periodOf(i?lengthB:.65).toFixed(2)+' s',498,142+119*i,uiType.metric,colors[i]);
   });
   entrance(8.02,11.31,()=>{
    solid('摆长越长，',500,332,uiType.body,black,'left',560);solid('周期越长。',500,368,uiType.body,black,'left',560)
   },14);
  })
 });
};
scenes.writing=t=>{
 const open=range(3.6,1.28)-range(9.63,1.37),exit=range(9.6,1.4);
 const trace=clamp((t+.41)/1.85),circle=range(1.44,.92);
 const focus=range(.05,2.31)-range(3.36,1.4),z=range(5.1,4.47)-exit;
 camera(400+27*z,225-21*focus,1+.041*focus+.047*z,()=>{
  const [a,b,w,h]=shift([46,32,708,386],[43,46,714,353],open);
  alpha(1-open,()=>{
   paper(a,b,w,h,36);
   for(let i=0;i<20;i++)for(let j=0;j<10;j++)circ(86+i*33,77+j*32,1.5,palette.border);
   alpha(1-part(t,1.42,.3)+exit,()=>mid('手写公式',400,94,uiType.label,slate,530));
   alpha(part(t,1.7,.4)*(1-exit),()=>mid('圈选公式',400,94,uiType.label,accent,560));
   alpha(1-exit,()=>{
    const k=.46+circle*TAU*1.025,tilt=-.054;
    const dx=230*Math.cos(k),dy=75*Math.sin(k);
    if(circle>0){
     ctx.beginPath();ctx.ellipse(400,204,230,75,tilt,.46,k);
     stroke(filmColor(125,553,163),3.5);
    }
    aim(400+dx*Math.cos(tilt)-dy*Math.sin(tilt),204+dy*Math.cos(tilt)+dx*Math.sin(tilt),
        1.44,{until:2.36,group:'formula',dx:79,dy:68,lead:.58});
    entrance(2.33,4.33,()=>tapPill('生成三维图像',400,344,227,57,3.61,uiType.label,'spark',{group:'formula'}))
   });
  });
  const [x,y,s]=shift([231,177,1.38],[103,118,.763],open);
  drawFormula(x,y,s,mix(trace,.41/1.85,exit),open>.5?accent:black);
  alpha(1-exit,()=>{
   entrance(4.44,10.31,()=>solid('马鞍面',100,220,uiType.heading,black),22);
   entrance(5.26,10.27,()=>{
    text('沿两个方向，',103,299,uiType.body,slate,530);text('弯曲方向相反。',103,336,uiType.body,slate,530)
   },23);
  });
  alpha(open,()=>{
   halo(557,379,186,accent,.23*open,31);
   pose(557,221,open*.62+.38,0,()=>local(-557,-221,()=>surface(t-4.29,open)));
  });
 })
};
function audioRibbon(x,y,w,h,t,f){
 const color=filmColor(x,w,y);
 for(let i=0;i<83;i++){
  const u=i/82,a=PI*u,b=t*2*PI;
  const s=Math.abs(.58*Math.cos(a*8-b*1.25)+.42*Math.sin(a*13+b*.875));
  const len=3+f*h*Math.pow(Math.sin(a),1.1)*(.12+.88*s);
  box(x+u*w-w/290,y-len,w/145,len*2,w/290,color)
 }
}
scenes.record=t=>{
 const q=range(1.05,1.22),r=range(5.94,1.13),e=range(11.58,1.42),k=q-e;
 const zoom=range(.08,.91)-range(1.1,1.16)+range(3.37,2.33)-range(5.9,.97)+range(8.35,3.05)-e;
 camera(400,225,1+.034*zoom,()=>{
  let area=shift([317,106,166,166,83],[50,35,700,380,37],k);
  alpha(k,()=>{
   paper(...area,white,1);
  });
  const [x,y,w,h]=shift([7,191,786,110],[96,349,212,24],k);
  alpha(1-part(r,0,.6)+e,()=>audioRibbon(x,y,w,h,phase/TAU*8,1-.75*range(5.44,.5)+.75*e));
  alpha(1-part(q,.04,.64)+e,()=>mid('AI 录制',400,348,uiType.title,black,635));
  const [cx,cy,rad]=shift([400,192,82],[106,95,15],k);
  alpha(1-part(r,0,.6)+e,()=>{
   halo(cx,cy,rad*1.39,'#ff655a',.29);
   if(k<.94)lens(cx-rad,cy-rad,rad*2,rad*2,rad,.68);
   const rr=rad*(.76+.16*k-.2*range(.62,.32)*(1-k)*(1-e)),press=range(.62,.32)*(1-k)*(1-e);
   const radius=mix(rr,rr*.34,press);
   box(cx-rr,cy-rr,rr*2,rr*2,radius,gradient(cx-rr,cy-rr,cx+rr,cy+rr,'#ff8c65','#f52053','#ff4233'));
   aim(cx+25,cy+23,.62,{lead:.60,linger:.39,dx:109,dy:65})
  });
  alpha(1-r,()=>{
   entrance(1.84,6.4,()=>{
    text('录制中   00:0'+Math.floor(t),136,96,uiType.caption,slate,510);
    const p=range(2.56,1.67),a=1+p;
    solid('y = ax²',92,177,uiType.heading);
    solid('a = '+a.toFixed(1),94,241,uiType.title,accent);
    entrance(3.96,6.39,()=>smallLabel('开口变窄',95,297));
    const x=532,y=288;
    arrow(363,y,701,y,ash+'bb',2,10);arrow(x,305,x,78,ash+'bb',2,10);
    math('x',691,y+21,uiType.caption,ash);math('y',x-21,85,uiType.caption,ash);
    const curve=(v,c,lw)=>{
     const pts=[];for(let i=0;i<=112;i++){const u=i/56-1;pts.push([x+u*135/Math.sqrt(v),y-181*u*u])}
     path(pts,c,lw)
    };
    alpha(p,()=>dash(()=>curve(1,ash+'63',3.1),[6,9]));
    curve(a,filmColor(395,268,155),6.8);
    tapPill('结束录制',532,349,192,56,5.78,uiType.label,'check')
   });
  });
  alpha(1-e,()=>{
   entrance(6.29,12.12,()=>{
    controlLabel(101,99,'spark','AI 课堂纪要',accent,uiType.label);
    titleLift(6.84,'二次函数的图像',99,167,uiType.title);
    line(101,219,699,219,palette.line,1.4);
    for(let i=0;i<2;i++)entrance(7.53+i*1.4,12.2,()=>{
     text(i?'课后':'要点',102,271+i*68,uiType.label,slate,540);
     text(i?'画出 a = 3 的图像，比较开口大小。':'a 从 1 增至 2，抛物线开口变窄。',182,271+i*68,uiType.body,black,525,'left',507)
    })
   });
  })
 });
};
