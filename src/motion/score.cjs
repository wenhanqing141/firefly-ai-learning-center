/* Original stereo score. 120 BPM, generated locally from oscillators and filtered noise.
   One musical key across the chapters, a different chord and figure under each shot. */
const R=48000, tau=Math.PI*2;
const chords=[[42,49,56,57,61,64,68,73],[38,45,52,54,57,61,64,69],[45,52,56,59,61,64,68,73],[40,47,54,56,59,64,66,71]];
const cueSheet={
 research:[.14,1.18,1.92,2.53,4.72,5.28,6.05,7.9,9.76,11.25,13.62,14.26,15.03,16.17,17.09,19.47,20.07,21.36,22.16,24.36,25.16,27.33,28.69,30.22,31.33,33.25,34.16,35.85,36.39,37.21],
 teach:[.38,1,1.5,2,3.5,5.36,6.5,7.3,9],study:[.2,1.25,2.25,2.91,4,5.53,6.4,7.5,9.5],
 idea:[.35,1.5,2.85,3.82,5.04,6.5,8.74,9.7,10.57],create:[.18,1,2.36,4.03,5.09,6.15,7.30,9,11.7,12.55,14],
 classroom:[.55,1.5,2.53,3.5,4.12,6.28,8,9.5,10.98,13,14.5,16.5,18.04,19],lab:[.5,1.7,2.5,3.42,5.48,6.27,7.75,9.5],
 writing:[.25,1,1.44,2.36,3.61,4.5,5.35,6.3,8.1,9.15],record:[.62,1.5,2.2,3,4.2,5.78,6.8,7.5,8.55,10.0],
 prepare:[.38,1.7,2.22,3.6,4.38,5.4,7.26,8,8.75,9.88],together:[.78,1.92,2.57,3.5,4.33,5.22,6.5,7.5,8.48],observe:[.25,1.3,2.39,3.69,4.54,5.75,6.95,7.75,8.25,9.85],
 faculty:[.25,.85,1.68,2.5,3.25,4.3,4.84,5.4,6.6],student:[.25,1,2.38,3,4.44,5.5,6.04,7.5,9,10],
 lesson:[.16,1.87,2.5,3.36,4.17,5.55,6.8],intro:[.35,1.1,2.1],end:[.55,1.5,2.5]
};
function score(clip,ordinal){
 const {id,duration}=clip, n=Math.round(duration*R),left=new Float64Array(n),right=new Float64Array(n);
 let seed=1447+ordinal*704;
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2147483648-1;
 const hz=m=>440*Math.pow(2,(m-69)/12);
 function instrument(at,len,gain,pan,fn){
  const offset=Math.round(at*R),count=Math.min(Math.floor(len*R),n-offset);
  const l=gain*Math.cos((pan+1)*Math.PI/4),r=gain*Math.sin((pan+1)*Math.PI/4);
  for(let i=0;i<count;i++){
   const t=i/R,v=fn(t,t/len)*Math.min(1,(count-i)/280,i/42);
   if(offset+i>=0){left[offset+i]+=v*l;right[offset+i]+=v*r}
  }
 }
 function note(t,m,len,gain,pan,kind='key'){
  const f=hz(m)*tau;
  instrument(t,len,gain,pan,(s,x)=>{
   const a=f*s;
   if(kind==='pad')return Math.pow(Math.sin(x*Math.PI),1.55)*(.54*Math.sin(a)+.29*Math.sin(a*1.003)+.16*Math.sin(2*a+.4*Math.sin(3*s)));
   if(kind==='bass')return (1-Math.exp(-100*s))*Math.exp(-3.4*x)*(.74*Math.sin(a)+.19*Math.sin(2*a)+.07*Math.sin(3*a));
   return (1-Math.exp(-240*s))*Math.exp(-4.6*x)*(.76*Math.sin(a+Math.sin(a*2.001)*1.2*Math.exp(-15*s))+.16*Math.sin(2.004*a)+.065*Math.sin(3.995*a));
  });
 }
 function sweep(at,len,vol,low=false){
  let a=0,b=0;instrument(at-len*.77,len,vol,noise()*.42,(t,x)=>{
   a+=(noise()-a)*(.013+.19*x);b+=(a-b)*(.005+.08*x);
   return (low?b:a-b)*Math.sin(Math.PI*x)**2*(.2+x)
  });
 }
 const start=['intro','end'].includes(id);
 const prog=ordinal%4;
 for(let t=0;t<duration;t+=2){
  const c=chords[(prog+t/2)%4];
  for(let i=1;i<6;i++)note(t-.15+i*.011,c[i],2.85,.064+.009*(i%2),-.7+(i-1)*.35,'pad');
  note(t,c[0],1.65,.23,0,'bass');
  if(!start){
   note(t+1.32,c[0]+12,.54,.105,.02,'bass');
   const pattern=[[4,6,7,5],[5,4,6,7],[6,4,5,7],[4,7,5,6]][(prog+Math.floor(t/2))%4];
   [0,.375,.875,1.5].forEach((p,i)=>{if(t+p<duration-.75)note(t+p,c[pattern[i]]+(i===2?12:0),.78+[.28,.1,.9,.24][i],.067*(i===2?.55:1),i%2===0?.34:-.4)});
  }
 }
 if(!start)for(let i=0;i/4<duration-.7;i++){
  const beat=i*.25;
  if(i%4===0||i%8===5&&ordinal%2===1)instrument(beat,.33,i%4===0?.204:.095,0,t=>Math.sin(tau*(47*t+2.4*(1-Math.exp(-41*t))))*Math.exp(-14*t));
  if(i%4===2){let v=0;instrument(beat,.13,.067,-.09,t=>{v+=(noise()-v)*.46;return (.7*v+.35*Math.sin(2046*t))*Math.exp(-36*t)})}
  if(i%2===1){let a=0;instrument(beat,.1,i%4===3?.029:.017,.34*noise(),t=>{const b=noise();const q=a;a=b;return (b-q)*Math.exp(-55*t)})}
 }
 const beats=cueSheet[id];
 beats.forEach((at,i)=>{
  const c=chords[(prog+Math.floor(at/2))%4];
  const final=i===beats.length-1;
  note(at,c[3+(i*3+prog)%5]+(i%3===2?0:12),final?2.1:1.13,final?.118:.084,noise()*.32);
  if(i===0||i%3===0||final)sweep(at,.51,.15);
  else instrument(at,.067,.07,noise()*.35,t=>(noise()*.32+.5*Math.sin(8601*t))*Math.exp(-82*t));
  if(final){note(at+.105,c[4]+12,1.5,.118,.46);note(at+.218,c[6]+12,1.68,.094,-.4)}
 });
 for(let i=0;i<n;i++){
  if(i>9000){left[i]+=.154*right[i-9000];right[i]+=.142*left[i-8998]}
  if(i>2257){left[i]+=.10*right[i-2257];right[i]+=.13*left[i-2011]}
 }
 const data=Buffer.alloc(n*4);
 for(let i=0;i<n;i++){
  const gain=Math.min(1,i/1900,(n-i)/Math.min(.48*R,n*.10));
  data.writeInt16LE(Math.round(28800*gain*Math.tanh(left[i]*1.83)),4*i);
  data.writeInt16LE(Math.round(28800*gain*Math.tanh(right[i]*1.83)),4*i+2);
 }
 return data;
}
module.exports=score;
