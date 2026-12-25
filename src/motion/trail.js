/* A single open band sweeps up the left edge and travels across the top.
   Use distance along the perimeter for colour and signed normal distance
   for falloff. This keeps the two tapered ends sharp through the corners. */
const ribbonSurface=document.createElement('canvas');
const ribbonCtx=ribbonSurface.getContext('2d');
const ribbonColors=(()=>{
 const stops=[[0,66,155,255,255],[.19,68,147,255,255],[.34,...accentRGB,255],[.46,...accentRGB,168],
              [.56,255,104,121,255],[.64,255,172,87,255],[.74,255,104,152,255],[.88,...accentRGB,208],[1,86,142,255,255]];
 const rgba=new Uint8ClampedArray(1025*4);
 for(let j=0,i=0;i<=1024;i++){
  const t=i/1024;
  while(stops[j+1][0]<t)j++;
  const a=stops[j],b=stops[j+1],p=(t-a[0])/(b[0]-a[0]);
  for(let k=0;k<4;k++)rgba[4*i+k]=mix(a[k+1],b[k+1],p);
 }
 return rgba
})();
const falloff=Float32Array.from({length:2049},(_,i)=>{
 const n=i/2048;
 return .46*Math.exp(-4.8*n*n)+.36*Math.exp(-38*n*n)+.18*Math.exp(-350*n*n)
});
let ribbonBuffer;
function chromaRim(x,y,w,h,r,age,amount=1,energy=0){
 if(w<8||h<8||amount<.003)return;
 const rad=Math.min(r,h/2,w/2),a=w-2*rad,b=h-2*rad,c=rad*PI/2;
 const length=2*(a+b)+4*c,base=length-b/2-c;
 // One soft acceleration as the light hooks around the end of the capsule.
 const tip=base+length*(-.018+.107*age+.151*Math.tanh(age/.39));
 const reach=length*(.553+.035*energy);
 const intensity=Math.min(1,h/86),breadth=(48+9*energy)*(.68+.32*intensity);
 const scale=Math.min(2.25,Math.max(1.4,Math.abs(ctx.getTransform().a)));
 const pad=breadth+2,ww=Math.ceil((w+pad*2)*scale),hh=Math.ceil((h+pad*2)*scale);
 if(!ribbonBuffer||ribbonBuffer.width!==ww||ribbonBuffer.height!==hh){
  ribbonSurface.width=ww;ribbonSurface.height=hh;ribbonBuffer=ribbonCtx.createImageData(ww,hh)
 }
 const data=ribbonBuffer.data;
 data.fill(0);
 const left=rad,right=w-rad,top=rad,bottom=h-rad;
 const step=1/scale,skip=Math.floor((pad+w-2)*scale);
 for(let j=0;j<hh;j++){
  const py=(j+.5)*step-pad,dy=py<top?py-top:py>bottom?py-bottom:0;
  for(let i=0;i<ww;i++){
   const px=(i+.5)*step-pad;
   if(!dy&&px>2&&px<w-2){i=skip;continue}
   const dx=px<left?px-left:px>right?px-right:0;
   const dist=Math.sqrt(dx*dx+dy*dy)-rad;
   if(dist < -1.25||dist>breadth)continue;
   let s;
   if(!dx)s=dy<0?px-left:a+2*c+b+right-px;
   else if(!dy)s=dx<0?2*a+3*c+b+bottom-py:a+c+py-top;
   else if(dy<0)s=dx>0?a+rad*Math.atan2(dx,-dy):length+rad*Math.atan2(dx,-dy);
   else s=dx>0?a+c+b+rad*Math.atan2(dy,dx):2*a+2*c+b+rad*Math.atan2(-dx,dy);
   const behind=tip-s;
   const u=(behind-length*Math.floor(behind/length))/reach;
   if(u>=1)continue;
   // The thin head runs ahead of a broad soft pool of colour. Both tips go
   // to zero, leaving the unlit paper edge and the entire interior clear.
   const envelope=4*u*(1-u);
   const width=breadth*(.013+.987*envelope*envelope);
   const iD=Math.max(0,Math.floor(dist*2048/width));
   if(iD>2048)continue;
   const coverage=dist<0?clamp(1+dist*.8):1;
   const fade=Math.min(1,5.7*envelope);
   const opacity=falloff[iD]*coverage*fade*(.96+.08*energy);
   const k=(j*ww+i)*4,idx=Math.floor(u*1024)*4;
   data[k]=ribbonColors[idx];data[k+1]=ribbonColors[idx+1];data[k+2]=ribbonColors[idx+2];
   data[k+3]=ribbonColors[idx+3]*opacity
  }
 }
 ribbonCtx.putImageData(ribbonBuffer,0,0);
 alpha(amount,()=>ctx.drawImage(ribbonSurface,x-pad,y-pad,ww*step,hh*step))
}
