/* UI insets use the same logical grid as the controls. A crop changes the
   framing inside the rounded rectangle, never the source aspect ratio. */
function lessonInset(key,x,y,w,h,r,fx=.5,fy=.5,zoom=1){
 const im=lessonImages[key],k=Math.max(w/im.width,h/im.height)*zoom;
 const sw=w/k,sh=h/k;
 mask(x,y,w,h,r,()=>{
  ctx.drawImage(im,(im.width-sw)*fx,(im.height-sh)*fy,sw,sh,x,y,w,h)
 });
 box(x+.5,y+.5,w-1,h-1,r-.5,null,white+'38',1);
 box(x,y,w,h,r,null,black+'0f',1)
}
const tileTones={
 physics:['#67deff','#3969ee','#369dfc'], game:[accentOnSurface(.60),accent,accentOnSurface(.84)],
 notes:['#ffbf65','#ca38a8','#fa6864'], check:['#53e4c8','#01977d','#13beab'],
 mark:['#f994e6',accent,accentOnSurface(.64)]
};
function appGlyph(x,y,size,type,shape,angle=0,radius=25){
 const [a,b,m]=tileTones[type];
 pose(x,y,size/100,angle,()=>{
  halo(0,42,68,b,.25,19);
  const grad=gradient(-28,-50,21,52,a,b,m);
  box(-50,-50,100,100,radius,grad);
  mask(-50,-50,100,100,radius,()=>{
   halo(-27,-44,68,white,.29,45);
   halo(45,33,55,a,.28);
   box(-49,-49,98,98,radius-1,null,gradient(-30,-48,26,50,white+'ab',white+'32',white+'24'),2);
  });
  // Keep optical margins comparable for the wider gamepad and the tall sparkle.
  const extent={game:67,spark:61.5,flask:65,book:67};
  glyph(shape,0,0,extent[shape]||64,white,'tile');
 })
}
function speaker(x,y,r,start){
 const press=hit(time,start,.13);
 aim(x+.31*r,y+.36*r,start,{group:'quiz',dx:69,dy:51,lead:.56});
 const v=clamp((time-start)/1.15),s=Math.sin(v*PI);
 pose(x,y,r/30*(1-.11*press),0,()=>{
  circ(0,0,30,accentAt(.075));
  if(s>.002)circ(0,0,30+10*v,null,accentAt(s*.50),2);
  speakerMark(accent,v,s)
 })
}
function controlLabel(x,y,ico,caption,color=accent,n=24){
 glyph(ico,x+n*.58,y,n*1.28,color);
 text(caption,x+n*1.62,y+1,n,color,570);
}
// The same two controls appear in the quick preview, the editor and the in-class quiz.
function choiceUI(x,y,w,h,key,label,result,when,n=29){
 const col=result===1?'#087d60':result===-1?'#c63e50':palette['accent-ink'];
 const badge=result===1?'#12a477':result===-1?'#e54761':accent;
 const tone=withOpacity(badge,result ? .105 : .08);
 const k=1-.06*hit(time,when,.091)+.012*hit(time,when+.15,.11);
 scaleAt(x,y,k,()=>{
  box(x-w/2,y-h/2,w,h,h*.34,tone,withOpacity(badge,result ? .45 : .12),1.6);
  const d=h*.539,gap=n*.47,labelWidth=screenTextWidth(label,n,565);
  const centerKey=x-(gap+labelWidth)*.5,centerWord=x+(gap+d)*.5;
  circ(centerKey,y,d/2,result?badge:white);
  if(result)glyph(result===1?'check':'cross',centerKey,y,d*.695,white,'status');
  else mid(key,centerKey,y+.7,n*.78,accent,680);
  mid(label,centerWord,y+.5,n,col,565)
 });
 if(when<90)aim(x+w*.33,y+h*.14,when,{group:'quiz'});
}
function wordQuestion(small,t,left=102){
 const n=small?62:82,x=small?300:400,y=small?131:179;
 const headY=small?62:84,rightEdge=2*x-left;
 const when=small?5.04:7.30;
 const wrong=!small&&t>=5.18&&t<6.18,ok=t>=when+.09;
 const retry=!small&&t>6;
 controlLabel(left,headY,'game','单词闯关',black,small?22:25);
 right(retry?'错词重练':'第 1 题',rightEdge,headY+1,small?21:24,retry?accent:slate,525);
 const pulse=small?0:hit(t,6.2,.24);
 scaleAt(x,y,1+.065*pulse,()=>{
  mid('journey',x-n*.53,y,n,tint('journey',x-n*2.24,n*3.45,y),710);
  speaker(x+n*1.84,y+4,n*.39,small?3.82:4.03)
 });
 local(wrong?Math.sin(53*t)*7*hit(t,5.3,.16):0,0,()=>{
  // Align the answer row to both ends of the header, keeping the center gap.
  const w=x-left-(small?10:12),dx=x-left-w/2,h=small?59:72,yy=small?219:289;
  choiceUI(x-dx,yy,w,h,'A','旅程',ok?1:0,when,small?25:28);
  choiceUI(x+dx,yy,w,h,'B','森林',wrong?-1:0,small?99:5.09,small?25:28)
 });
 if(!small){
  if(wrong)entrance(5.17,6.27,()=>mid('再试一次',400,369,26,'#ce3e52',550),12);
  if(ok)entrance(7.42,9.56,()=>mid('答对了，重练完成。',400,369,26,green,550),12)
 }
}
