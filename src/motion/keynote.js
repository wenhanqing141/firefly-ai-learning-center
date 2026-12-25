/* Hero objects, studio lighting and kinetic type. All dimensions use the composition's logical grid. */
const ice='#3178ec',aqua='#078776',orange='#ed6f4b';
const solid=(s,x,y,n,c=black,align='left',w=650,max=0)=>{
 withState(()=>{ctx.letterSpacing=(-.021*n)+'px';text(s,x,y,n,c,w,align,max)})
};
const mid=(s,x,y,n,c=black,w=650,max=0)=>solid(s,x,y,n,c,'center',w,max);
function spectrum(x,y,d,cs=['#007ef8',accent,'#d442ba','#ff7442'],slope=.1){
 const g=ctx.createLinearGradient(x,y,x+d,y+d*slope);
 cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g;
}
const spectra={
 // Keep the word artwork independent of the surrounding theme and controls.
 journey:['#4657eb','#7148ec','#a348de','#d357a0'],
 prism:[accentAt(.85),accent,accentAt(.76),'#d357a0'],
 mint:['#0c95a5','#008981','#0d9e99'],
 blue:['#0d9fce','#327bff',accent],
 fire:['#ff5b26','#f23f6d',accentAt(.9)],
 wave:['#0b9a9b','#0089f6',accent],
 grape:[accent,accentAt(.76),'#ef55a6'],
 dark:['#0641ac',accent,'#c93682']
};
const tint=(palette,x,len,y=0)=>spectrum(x,y,len,spectra[palette],.025);
function halo(x,y,r,color,str=1,ry=r){
 if(r<=0||ry<=0)return;
 alpha(str,()=>local(x,y,()=>{ctx.scale(1,ry/r);const g=ctx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,color);g.addColorStop(1,withOpacity(color,0));ctx.fillStyle=g;ctx.fillRect(-r,-r,2*r,2*r)}))
}
function pose(x,y,scale,r,fn){
 local(x,y,()=>{ctx.rotate(r);ctx.scale(scale,scale);fn()})
}
const smoother=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)};
const sweep=(t,s,d)=>smoother((t-s)/d);
const glide=(t,s,d)=>1-Math.pow(1-clamp((t-s)/d),4);
function rise(t,s,fn,d=.66,by=36){
 const k=glide(t,s,d);alpha(k,()=>local(0,(1-k)*by,fn))
}
function punch(t,x,y,fn,from=1.18,d=.85){
 const k=glide(t,0,d);
 scaleAt(x,y,mix(from,1,k),fn)
}
function punchLine(str,x,y,n,col,t,s=0,align='left',weight=650,limit=0){
 const k=glide(t,s,.75);if(!k)return;
 withState(()=>{
  ctx.beginPath();ctx.rect(0,y-.65*n,W,n*1.35);ctx.clip();
  alpha(k,()=>solid(str,x,y+(1-k)*n,n,col,align,weight,limit));
 })
}
function ellipse(x,y,w,h,c,edge=null,l=1){
 ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);if(c)fill(c);if(edge)stroke(edge,l)
}
function ringCheck(x,y,t,sz=1,col='#0baf83'){
 pose(x,y,sz,0,()=>{
  const p=glide(t,0,.63);
  ctx.beginPath();ctx.arc(0,0,22,-PI/2,TAU*p-PI/2);stroke(col,3.4);
  const a=glide(t,.1,.24),b=glide(t,.22,.3);
  if(a)line(-10,1,-10+7*a,1+7*a,col,4.2);
  if(b)line(-3,8,-3+14*b,8-15*b,col,4.2)
 })
}
function droplet(x,y,r,col=accentOnSurface(.78),shade=accent,shine=accentOnSurface(.24),angle=0){
 if(r<=.1)return;
 pose(x,y,r/50,angle,()=>{
  let g=ctx.createRadialGradient(-14,-19,3,-1,1,52);
  [[0,shine],[.27,col],[.68,shade],[.87,col],[.975,shine],[1,shade]].forEach(([t,c])=>g.addColorStop(t,c));
  circ(0,0,50,g,white+'8a',.95);
  withState(()=>{circ(0,0,49,null);ctx.clip();
   const gl=gradient(0,-48,0,-3,white+'ba',white+'00');
   ellipse(-4,-23,41,23,gl);
   halo(12,36,30,white,.48,8);
   halo(-20,-32,18,white,.74,7);
   ctx.beginPath();ctx.arc(0,-1,47,.55,1.8);stroke(white+'88',1.3);
  });
 })
}
const jewels=[
 [accentOnSurface(.81),accent,accentOnSurface(.45),palette['accent-ink']],
 ['#429dff','#1462e1','#78efff',palette['accent-ink']],
 ['#17cbb0','#0ba296','#92fce0','#006a76'],
 ['#ff9950','#ef5037','#ffe1ad','#c0294c'],
 ['#fa6598',accentAt(.82),'#ffb5d3','#a31082']
];
function wave(x,y,w,h,t,colors='prism',lines=27,strength=1){
 const grad=tint(colors,x,w,y);
 withState(()=>{
  for(let i=0;i<lines;i++){
   const v=i/(lines-1),pts=[];
   for(let j=0;j<=108;j++){
    const a=j/108,b=a*PI*2;
    pts.push([x+a*w, y+h*Math.sin(a*PI)**1.72*(Math.sin(1.47*b+v*3.7+t*1.57)*.67+.29*Math.cos(2.25*b+.8*v-t*2.24)+.34*(v-.5))])
   }
   alpha(strength*(.22+.58*v**4),()=>path(pts,grad,i===lines-1?2.8:.9))
  }
 })
}
function coinCheck(x,y,z,t,col='#15bf97'){
 halo(x,y,z*1.65,col,.17);
 droplet(x,y,z,col,'#058576','#9bffde',-.12);
 glyph('check',x,y,z*1.27,white,'status');
 alpha(1-part(t,.1,.8),()=>circ(x,y,z*(1+part(t,0,1.13)),null,col,1.7));
}
