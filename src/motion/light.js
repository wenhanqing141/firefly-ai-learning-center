/* Screen-space optics, lens travel, animated type masks and persistent UI surfaces. */
let phase=0,period=0;
const graphite=ink,azure='#086ddb',green='#00875e',sea=green;
const studioCache=new Map();
const range=(s,d)=>sweep(time,s,d);
const motion=(s,d=.87)=>{
 const x=clamp((time-s)/d);
 if(x===1||!x)return x;
 // Accelerate gently. Remove the last fraction of travel without a snap.
 return (1-(1+8*x)*Math.exp(-8*x))/(1-9*Math.exp(-8));
};
const onstage=(start,end=100,length=.38)=>part(time,start,length)*(1-part(time,end-length,length));
const shift=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function camera(x,y,z,fn,angle=0){
 pose(W*.5,H*.5,z,angle,()=>local(-x,-y,fn))
}
function mask(x,y,w,h,r,fn){
 if(w<.001||h<.001)return;
 withState(()=>{box(x,y,w,h,r,null);ctx.clip();fn()})
}
function entrance(s,end,fn,travel=25,len=.55){
 const k=motion(s,len),e=range(end-.33,.33);
 alpha(part(time,s,len*.57)*(1-e),()=>local(0,(1-k)*travel-e*travel*.54,fn))
}
function titleLift(s,v,x,y,n,c=black,align='left',weight=650,d=.68){
 const k=motion(s,d);
 if(!k)return;
 mask(x-n*v.length-50,y-.68*n,n*v.length*2+100,n*1.39,0,()=>{
  solid(v,x,y+(1-k)*n*1.27,n,c,align,weight)
 })
}
function lettering(v,x,y,n,start,sec,col=black,weight=550){
 const p=clamp((time-start)/sec),r=v.slice(0,Math.round(p*v.length));
 text(r,x,y,n,col,weight);
 if(p<1||time<start+sec+.42)box(x+ctx.measureText(r).width+4,y-n*.51,2.5,n*1.03,1,azure)
}
function filmColor(x,w,y=0){return spectrum(x,y,w,['#2085ee',accent,accentAt(.74),'#f75494','#fa6544'],.045)}
// Paint the backdrop to all four edges. Scale the subject and the UI together
// so touch targets, highlights, curve labels and ink stay in registration.
const compositionScale={teach:.91,study:.91,idea:.91,create:.90,classroom:.91,intro:.94,end:.94};
// Design sizes in the larger panels. The player uses the reference film's
// actual display width to match the on-screen 25 / 27 / 35 type hierarchy.
const uiType=Object.freeze({caption:21,label:22,body:24,section:27,title:31,heading:38,metric:42});
let currentClip='',frameWidth=800,frameHeight=450;
function showMotion(clip,t){
 phase=TAU*t/clip.duration;period=clip.duration;
 // Each blackboard and assessment scene uses its module’s opening backdrop.
 const backdropPhase=['lab','writing','record','faculty','student','lesson'].includes(clip.id)?0:phase;
 const key=({idea:1,classroom:1,research:1,prepare:1,together:1,observe:1,lab:2,writing:2,record:2,study:2})[clip.id]||0;
 if(!studioCache.has(key)){
  const screen=document.createElement('canvas');screen.width=1280;screen.height=720;
  const c=screen.getContext('2d');
  c.fillStyle=palette['film-bg'];c.fillRect(0,0,1280,720);
  const glow=(x,y,w,h,v,p)=>{
   c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,v);g.addColorStop(.56,v+'84');g.addColorStop(1,v+'00');c.globalAlpha=p;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  };
  const [left,right,top]=[
   [[accent,.30],['#9dcaff',.75],['#ffc0da',.40]],
   [[palette['film-glow-peach'],.85],[palette['film-glow-pink'],.75],[accent,.18]],
   [['#8eeeee',.85],['#84c4ff',.75],[accent,.15]]
  ][key];
  glow(-26,626,785,588,...left);
  glow(1196,767,741,632,...right);
  glow(735,-69,867,379,...top);
  glow(623,218,781,537,white,.65);
  glow(517,805,450,515,top[0],top[1]*1.2);
  studioCache.set(key,screen);
 }
 ctx.imageSmoothingQuality='low';
 frameWidth=clip.chapter?W:H*clip.width/clip.height;
 frameHeight=clip.chapter?W*clip.height/clip.width:H;
 ctx.drawImage(studioCache.get(key),(W-frameWidth)/2+frameWidth*(-.074+.061*Math.sin(backdropPhase)),(H-frameHeight)/2+frameHeight*(-.09+.075*Math.cos(backdropPhase)),frameWidth*1.15,frameHeight*1.18);
 ctx.imageSmoothingQuality='high';
 currentClip=clip.id;
 const field=clip.matte?.75:1;
 scaleAt(W/2,H/2,field*(compositionScale[currentClip]||.84),()=>{
  mouseCues.length=0;
  scenes[clip.id](t);
  drawMouse()
 })
}
// Blur only what was drawn before this panel. A 3-unit sample grid keeps the
// radius stable across exports. Clip in local coordinates and sample in screen
// space so tilted cards, moving cameras and the wide homepage crop stay aligned.
const frost=document.createElement('canvas');
const diffuser=frost.getContext('2d',{alpha:false,willReadFrequently:true});
function sampleBackdrop(){
 const w=Math.round(frameWidth/3),h=Math.round(frameHeight/3);
 if(frost.width!==w||frost.height!==h){frost.width=w;frost.height=h}
 diffuser.fillStyle=palette['film-bg'];
 diffuser.fillRect(0,0,w,h);
 diffuser.filter='blur(4px)';
 diffuser.drawImage(stage,0,0,w,h);
 diffuser.filter='none';
}
function paintBackdrop(){
 ctx.resetTransform();
 ctx.imageSmoothingQuality='low';
 ctx.drawImage(frost,0,0,stage.width,stage.height)
}
// A zero glass mix keeps the solid fill, shadow and fine edge without sampling the scene.
function paper(x,y,w,h,r=32,col=white,elev=1,glass=col===white?1:0){
 if(h<2||w<2)return;
 if(glass)sampleBackdrop();
 shadow(()=>box(x,y,w,h,r,col),.115,24*elev,9*elev);
 alpha(glass,()=>{
  mask(x,y,w,h,r,paintBackdrop);
  // Diffuse white at the light source, with more of the scene visible below.
  const veil=gradient(x,y,x+.22*w,y+h,white+'a8',white+'64',white+'82');
  box(x,y,w,h,r,veil)
 });
 const edge=gradient(x,y,x+.34*w,y+h,white+'fa',white+'ae',white+'72');
 box(x,y,w,h,r,null,black+'0d',1);
 box(x+.7,y+.7,w-1.4,h-1.4,Math.max(0,r-.7),null,edge,1.4)
}
/* Copy the actual content below the lens. The core is softly diffused, while
   increasingly magnified edge samples catch the colours under the perimeter. */
const snapshot=document.createElement('canvas');
function lens(x,y,w,h,r=h/2,opacity=.42,shadowPower=1){
 if(w<=4||h<=4)return;
 r=Math.min(h/2,w/2,r);
 const M=ctx.getTransform(),sx=x*M.a+y*M.c+M.e,sy=x*M.b+y*M.d+M.f;
 const size=Math.min(2.5,Math.abs(M.a));
 const sw=Math.max(1,Math.round(w*size)),sh=Math.max(1,Math.round(h*size));
 sampleBackdrop();
 if(snapshot.width!==sw||snapshot.height!==sh){snapshot.width=sw;snapshot.height=sh}
 const cp=snapshot.getContext('2d');
 cp.clearRect(0,0,sw,sh);cp.drawImage(stage,sx,sy,w*M.a,h*M.d,0,0,sw,sh);
 withState(()=>{
  ctx.shadowColor=black+'30';ctx.shadowBlur=14*size*shadowPower;ctx.shadowOffsetY=5*size*shadowPower;
  box(x,y,w,h,r,white+'b4')
 });
 for(let i=0;i<5;i++){
  const m=i*.92,z=.91+.022*i;
  mask(x+m,y+m,w-m*2,h-m*2,Math.max(0,r-m),()=>{
   if(i===4)paintBackdrop();
   else ctx.drawImage(snapshot,(1-z)*sw/2,(1-z)*sh/2,sw*z,sh*z,x,y,w,h);
  })
 }
 box(x,y,w,h,r,null,black+'22',1.45);
 alpha(opacity,()=>box(x+.65,y+.65,w-1.3,h-1.3,Math.max(0,r-.65),white));
 const sheen=gradient(x,y,x+.13*w,y+h,white+'f8',white+'c4',white+'39');
 box(x+1.14,y+1.14,w-2.28,h-2.28,Math.max(0,r-1.14),null,sheen,1.94);
 mask(x+1,y+1,w-2,h-2,Math.max(0,r-1),()=>{
  const px=x+w*(.5+.68*Math.sin(phase*2));
  halo(px,y,w*.31,white,.67,3.7);
  halo(x+w-(px-x),y+h,w*.33,white,.5,3.6)
 });
}
// Primary interactions share one finish. Success is a state, not another action.
const actionInk=black;
function pillMetrics(label,n,ico){
 const size=ico?n*(ico==='spark'?1.13:1.11):0,gap=ico?Math.max(8,n*.39):0;
 const textWidth=screenTextWidth(label,n,560);
 return {size,gap,textWidth,contentWidth:size+gap+textWidth}
}
function tapPill(label,x,y,w,h,s,n=25,ico='',{done=false,group='',aimWidth=w}={}){
 const k=1-.055*hit(time,s,.094)+.012*hit(time,s+.155,.099);
 scaleAt(x,y,k,()=>{
  const left=x-w/2,top=y-h/2;
  box(left,top,w,h,h/2,done?green:actionInk);
  if(done)ico='check';
  const {size,gap,textWidth}=pillMetrics(label,n,ico);
  const width=Math.min(textWidth,w-h*.68-size-gap);
  const start=x-(size+gap+width)*.5;
  if(ico)glyph(ico,start+size*.5,y,size,white);
  text(label,start+size+gap,y+.5,n,white,560,'left',width);
 });
 aim(x+aimWidth/2-h*.394,y+h*.14,s,{group});
}
function ticked(x,y,v,scale=1,col=green){
 pose(x,y,scale,0,()=>{
  circ(0,0,19,col);glyph('check',0,0,25.5,white,'status');text(v,33,1,28,col,545)
 })
}
function faceDot(x,y,n,index=0,r=19){
 const colors=[['#89b5ff','#285eca'],[accentOnSurface(.59),accent],['#50cfbc','#0a846d']][index];
 circ(x,y,r+1.9,white);circ(x,y,r,gradient(x,y-r,x,y+r,...colors));
 mid(n,x,y+.9,r*1.08,white,550);
}
function smallLabel(s,x,y,c=slate){text(s,x,y,23,c,510)}
/* The last frame of the closing ident returns to the first shot of the opener. */
function aperture(zoom,drift){
 pose(400,225,zoom,drift,()=>{
  for(let i=0;i<3;i++){
   const d=188-i*36;
   const g=ctx.createConicGradient(drift+.6*i,0,0);
   [accentAt(.42),'#76dcff',white,'#5c94fc',accentAt(.28),'#ffe9a5',accentAt(.42)].forEach((col,j)=>g.addColorStop(j/6,col));
   withState(()=>{
    ctx.shadowColor=accentAt(.17);ctx.shadowBlur=36;
    circ(0,0,d,null,g,36)
   });
   circ(0,0,d+16.5,null,white+'b2',2.6);
   circ(0,0,d-16.5,null,white+'98',1.5)
  }
 })
}
function brandMark(x,y,sz){
 halo(x,y+sz*.43,sz*.86,black,.19,sz*.29);
 ctx.drawImage(brandIcon,x-sz/2,y-sz/2,sz,sz)
}
scenes.intro=t=>{
 const k=range(.04,1.35),p=range(.55,1.03);
 alpha(1-k,()=>aperture(.94+2.8*k,1.28*k));
 const y=225-89*p;
 brandMark(400,y,mix(129,106,p)+22*Math.sin(k*PI));
 titleLift(.67,'萤火虫',400,247,31,slate,'center',540,.75);
 titleLift(.84,'AI 学习支持中心',400,320,59,black,'center',680,.89);
};
scenes.end=t=>{
 const k=range(2.37,1.13),p=motion(.01,1.01)-k;
 if(k>0)alpha(k,()=>aperture(.94+2.8*(1-k),1.28*(1-k)));
 brandMark(400,225-102*p,129-42*p);
 alpha(1-k,()=>local(0,22*k,()=>{
  titleLift(.18,'让教学有创意',400,247,56,black,'center',665);
  titleLift(.5,'让学习有方向',400,323,56,filmColor(232,339,320),'center',665)
 }))
};
