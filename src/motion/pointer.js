/* Resolve the tip through the active object/camera transform, then draw a single
   cursor above all masks. All times are clip-local, including nested chapters. */
const mouseCues=[];
function aim(x,y,at,{until=at,group='',name='',color=black,dx,dy,lead=.81,linger=.45}={}){
 if(at>period||time<at-(group?2.75:lead)||time>until+(group?2.75:linger))return;
 const m=ctx.getTransform(),point=m.transformPoint({x,y});
 mouseCues.push({x:point.x,y:point.y,at,until,group,name,color,dx,dy,lead,linger,t:time,alpha:ctx.globalAlpha})
}
const arrowShape=new Path2D('M0 0 Q-.4 -1.5 1.1 -.54 L27 19.4 Q28.7 20.8 26.6 21.2 L15.65 22.15 L21.41 34.27 Q22 35.54 20.75 36.18 L15.78 38.44 Q14.5 39 13.9 37.7 L8.35 25.45 L1.63 33.07 Q.1 34.58 .1 32.12 Z');
function drawMouse(){
 if(!mouseCues.length)return;
 const t=mouseCues[0].t,scale=ctx.getTransform().a*(W===600?.83:1);
 const cues=mouseCues.sort((a,b)=>a.at-b.at);
 const active=cues.findIndex(c=>c.at>t);
 const first=active===-1?cues.length:active;
 const prev=cues[first-1],next=cues[first];
 const paired=prev&&next&&prev.group&&prev.group===next.group;
 const c=prev&&t<=prev.until+prev.linger?prev:next;
 if(!c||(!paired&&t<c.at-c.lead))return;
 const offset=t-c.at,released=t-c.until,drag=c.until>c.at;
 const arrive=sweep(t,c.at-c.lead,Math.max(.1,c.lead-.125));
 const depart=part(t,c.until+.095,c.linger-.095);
 let x=c.x,y=c.y,opacity=part(t,c.at-c.lead,Math.min(.23,c.lead*.52))*(1-depart);
 if(paired&&t>prev.until){
  const gap=next.at-prev.until,travel=Math.min(.94,gap*.74);
  const k=sweep(t,next.at-travel-Math.min(.15,gap*.16),travel);
  const arch=4*k*(1-k)*Math.min(30*scale,Math.hypot(prev.x-next.x,prev.y-next.y)*.12);
  x=mix(prev.x,next.x,k);y=mix(prev.y,next.y,k)+arch;
  opacity=1
 }else{
  const approachX=c.dx??(c.x>stage.width*.63?-97:93),approachY=c.dy??(c.y>stage.height*.66?-71:76);
  const a=1-arrive;
  x+=scale*(approachX*a+16*depart);
  y+=scale*(approachY*a+17*Math.sin(a*PI)+13*depart)
 }
 if(opacity<.001)return;
 const hold=drag?part(t,c.at-.07,.1)*(1-part(t,c.until,.115)):0;
 const pressure=hit(t,c.at,.084),pop=hit(t,c.until+.133,.083);
 const shrink=1-.16*pressure+.048*pop-.055*hold;
 const hover=part(t,c.at-.34,.215)*(1-part(t,c.until+.08,.21));
 withState(()=>{
  ctx.resetTransform();ctx.translate(x,y);ctx.scale(scale,scale);
  alpha(opacity*Math.min(1,c.alpha*2),()=>{
   if(hover>.001){
    halo(0,0,32,accent,.12*hover);
    alpha(hover,()=>circ(0,0,13-3*pressure,accentAt(.08),white+'b0',1.9))
   }
   for(const stamp of drag?[c.at,c.until]:[c.at]){
    const p=part(t,stamp-.027,.38);
    if(p>0&&p<1)alpha((1-p)**1.1,()=>{
     const r=10+24*p;
     circ(0,0,r,accentAt(.07),white+'dc',4.4);
     circ(0,0,r,null,accentAt(.73),2.45)
    })
   }
   ctx.scale(shrink,shrink);
   withState(()=>{
    ctx.shadowColor=black+'52';ctx.shadowOffsetY=2.7*scale;ctx.shadowBlur=5.4*scale;
    ctx.strokeStyle=white;ctx.lineWidth=5;ctx.stroke(arrowShape);
   });
   ctx.fillStyle=c.color;ctx.fill(arrowShape);
   if(c.name){
    box(24,29,107,38,19,c.color);mid(c.name,77.5,48.5,20,white,550)
   }
  })
 })
}
