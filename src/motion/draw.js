/* Motion design grid: 600 × 300 for cards and 800 × 450 for feature films. */
'use strict';
const stage=document.querySelector('#stage'),ctx=stage.getContext('2d',{alpha:false,willReadFrequently:true});
const scenes={},brandIcon=new Image(),PI=Math.PI,TAU=Math.PI*2;
// Resolve the portal's CSS variables once, including color-mix() and short hex.
// The motion gradients also use these opaque sRGB values with alpha suffixes.
const palette=(()=>{
 const probe=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 const style=getComputedStyle(stage),colors={};
 for(const name of ['surface','bg','text','deep','soft','faint','border','line','film-bg','film-review-bg',
                    'film-glow-peach','film-glow-pink','film-journey-sky','accent','accent-ink',
                    'eval-blue','eval-sky','eval-violet','eval-lilac','eval-coral','eval-apricot',
                    'eval-highlight','eval-highlight-edge']){
  if(!style.getPropertyValue('--'+name).trim())throw Error('Missing portal color: --'+name);
  stage.style.color='var(--'+name+')';
  probe.clearRect(0,0,1,1);
  probe.fillStyle=style.color;probe.fillRect(0,0,1,1);
  const bytes=probe.getImageData(0,0,1,1).data;
  colors[name]='#'+Array.from(bytes.slice(0,bytes[3]===255?3:4),v=>v.toString(16).padStart(2,'0')).join('');
 }
 stage.style.removeProperty('color');
 return Object.freeze(colors)
})();
const {text:ink,deep:black,surface:white,soft:slate,faint:ash,accent}=palette;
const blue='#3476c9',mint='#0b8877',peach='#cf6a2f',gold='#ffd78a';
let time=0,W=800,H=450,letters;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,x)=>a+(b-a)*x;
// Draw translucent fills over the actual glass. Opaque artwork uses the same
// accent composited over the portal surface so the objects behind it stay hidden.
const rgbOf=color=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
const accentRGB=rgbOf(accent),surfaceRGB=rgbOf(white);
const hexByte=v=>Math.round(v).toString(16).padStart(2,'0');
const withOpacity=(color,opacity)=>color.slice(0,7)+hexByte(255*clamp(opacity));
const accentAt=opacity=>withOpacity(accent,opacity);
const accentOnSurface=opacity=>'#'+accentRGB.map((v,i)=>hexByte(mix(surfaceRGB[i],v,opacity))).join('');
const ease=u=>(u=clamp(u),u*u*(3-2*u));
const part=(t,start,d=.52)=>ease((t-start)/d);
const fast=(t,start=0,d=.6)=>1-(1-clamp((t-start)/d))**3;
const hit=(t,at,width=.175)=>Math.exp(-(((t-at)/width)**2));
const norm=(q)=>Math.hypot(q[0],q[1]);
function withState(fn){ctx.save();fn();ctx.restore()}
function alpha(a,fn){if(a>.001)withState(()=>{ctx.globalAlpha*=clamp(a);fn()})}
function local(x,y,fn){withState(()=>{ctx.translate(x,y);fn()})}
function scaleAt(x,y,s,fn){withState(()=>{ctx.translate(x,y);ctx.scale(s,s);ctx.translate(-x,-y);fn()})}
function enter(t,start,fn,dist=22,d=.48){const a=fast(t,start,d);alpha(a,()=>local(0,(1-a)*dist,fn))}
function stageAt(begin,end,fn,dx=42){const a=begin?part(time,begin,.43):1,b=end?part(time,end,.43):0;
 if(a-b>.001)alpha(a-b,()=>local(dx*(1-a-b),0,()=>fn(time-begin)))}
function fill(color){ctx.fillStyle=color;ctx.fill()}
function stroke(color,width=2){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function box(x,y,w,h,r,col,border=null,bw=1.5){if(w<=0||h<=0)return;ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(col)fill(col);if(border)stroke(border,bw)}
function gradient(x,y,x2,y2,a,b,c){const g=ctx.createLinearGradient(x,y,x2,y2);g.addColorStop(0,a);if(c)g.addColorStop(.56,c);g.addColorStop(1,b);return g}
function background(c,b){ctx.fillStyle=b?gradient(0,0,W,H,c,b):c;ctx.fillRect(0,0,W,H)}
function shadow(fn,alpha=.12,blur=18,dy=6){withState(()=>{ctx.shadowColor=black+Math.round(alpha*255).toString(16).padStart(2,'0');ctx.shadowBlur=blur*ctx.getTransform().a;ctx.shadowOffsetY=dy*ctx.getTransform().a;fn()})}
function card(x,y,w,h,r=22,c=white,border=null){shadow(()=>box(x,y,w,h,r,c,border),.085,18,7)}
function circ(x,y,r,c,b=null,lw=2){if(r<.001)return;ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(c)fill(c);if(b)stroke(b,lw)}
function path(points,c,w=2,close=false,fillColor=null){
 if(!points.length)return;ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);
 if(close)ctx.closePath();if(fillColor)fill(fillColor);if(c)stroke(c,w);
}
function line(x,y,X,Y,c,w=2){path([[x,y],[X,Y]],c,w)}
function dash(fn,len=[6,7]){withState(()=>{ctx.setLineDash(len);fn()})}
function text(s,x,y,sz=26,c=ink,weight=500,align='left',max=0){
 ctx.font=weight+' '+sz+'px '+letters;
 ctx.fillStyle=c;ctx.textAlign=align;ctx.textBaseline='middle';
 if(max)ctx.fillText(s,x,y,max);else ctx.fillText(s,x,y);
}
const center=(s,x,y,size,c,w,max)=>text(s,x,y,size,c,w,'center',max);
const right=(s,x,y,size,c,w,max)=>text(s,x,y,size,c,w,'right',max);
const math=(s,x,y,sz,col=ink)=>center(s,x,y,sz,col,500);
function badge(s,x,y,w,h,bg=accentAt(.10),fg=accent,sz=21){box(x,y,w,h,h/2,bg);center(s,x+w/2,y+h/2+1,sz,fg,600,w-14)}
function tick(x,y,c=mint,r=16){circ(x,y,r,c);glyph('check',x,y,r*1.5,white,'status')}
function arrow(x,y,x2,y2,col,lw=4,s=12){
 const a=Math.atan2(y2-y,x2-x);
 line(x,y,x2,y2,col,lw);path([[x2-s*Math.cos(a-.64),y2-s*Math.sin(a-.64)],[x2,y2],[x2-s*Math.cos(a+.64),y2-s*Math.sin(a+.64)]],col,lw);
}
function button(label,x,y,w,h,col=actionInk,press=0,sz=25){
 scaleAt(x+w/2,y+h/2,1-.055*press,()=>{shadow(()=>box(x,y,w,h,h/2,col),.11,10,4);center(label,x+w/2,y+h/2+1,sz,white,600,w-20)})
}
function sparkle(x,y,r,col){const p=new Path2D('M0 -1Q.11 -.11 1 0Q.11 .11 0 1Q-.11 .11 -1 0Q-.11 -.11 0 -1');local(x,y,()=>{ctx.scale(r,r);ctx.fillStyle=col;ctx.fill(p)})}
function celebrate(x,y,t,rx=195,ry=55){
 const p=clamp(t/1.22);
 if(p===0||p===1)return;
 for(let i=0;i<19;i++){
  const a=i*2.4;
  alpha(Math.sin(p*PI),()=>local(x+Math.sin(a)*rx*(.38+fast(p)),y+Math.cos(a)*ry*(.45+fast(p))+45*p*p,()=>{
   ctx.rotate(a+p*4);const c=['#ffa550',accentAt(.84),'#35b59a','#f889ae'][i%4];if(i%4===0)sparkle(0,0,10,c);else box(-4,-8,8,15,4,c);
  }))
 }
}
function hint(s,y,icon='spark',color=accent,size=24){glyph(icon,45,y,29,color);text(s,70,y+1,size,color,540)}
function headline(s,t,color=accent){text(s,39,51,32,ink,650);if(t)right(t,760,50,22,color,550)}
function bar(x,y,w,h,p,c,base=palette.line){box(x,y,w,h,h/2,base);if(p>0)box(x,y,w*clamp(p),h,h/2,c)}
function writeOn(s,x,y,sz,c,weight,dur,t,align='left'){const n=clamp(t/dur);text(s.slice(0,Math.ceil(s.length*n)),x,y,sz,c,weight,align)}
// Source photos remain inside bounded UI insets. The full-bleed field is the
// studio gradient in light.js for every frame, including transitions.
const lessonImages={ship:new Image(),clouds:new Image(),journey:new Image()};
window.initialize=async src=>{
 const style=document.createElement('style');
 style.textContent=src.fonts;
 document.head.append(style);
 letters=getComputedStyle(document.documentElement).fontFamily;
 if(!document.fonts.size)throw Error('Missing motion fonts');
 const assets={logo:brandIcon,...lessonImages};
 await Promise.all([...[...document.fonts].map(face=>face.load()),...Object.entries(assets).map(([key,img])=>{
  if(!src[key])throw Error('Missing motion asset: '+key);
  img.src=src[key];return img.decode()
 })]);
};
const smallCanvas=document.createElement('canvas');
window.render=(clip,t,mime,small)=>{
 time=t;W=clip.wide||clip.chapter||clip.height===960?600:800;H=W===600?300:450;
 if(stage.width!==clip.width||stage.height!==clip.height){stage.width=clip.width;stage.height=clip.height}
 const scale=clip.chapter?clip.width/W:clip.height/H,canvasWidth=clip.width/scale,canvasHeight=Math.round(clip.height/scale);
 ctx.setTransform(scale,0,0,scale,(clip.width-W*scale)/2,(clip.height-H*scale)/2);ctx.globalAlpha=1;ctx.lineJoin='round';ctx.lineCap='round';ctx.imageSmoothingQuality='high';ctx.fontKerning='normal';
 withState(()=>showMotion(clip,t));
 if(small){smallCanvas.width=canvasWidth;smallCanvas.height=canvasHeight;const c=smallCanvas.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(stage,0,0,canvasWidth,canvasHeight);return smallCanvas.toDataURL(mime,.93).split(',')[1]}
 return stage.toDataURL(mime,mime==='image/jpeg'?.988:.91).split(',')[1];
};
