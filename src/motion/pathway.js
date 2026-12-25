/* Both crests use a shared height. Each response scales about the stop's
   center, keeping the line, digits, and labels on the same fixed grid. */
const crestY=115;
const routeStops=[
 {x:90, y:crestY,label:'巩固知识',tones:['#54b6ff','#0862e7','#208bf8'],beat:.205},
 {x:300,y:184,   label:'专项练习',tones:[accentOnSurface(.59),accent,accentOnSurface(.85)],beat:1.17},
 {x:510,y:crestY,label:'应用检测',tones:['#ff90b5','#da296f','#f75494'],beat:2.095}
];
const practiceTile=[routeStops[1].x-32,routeStops[1].y-32,64,64,32];
const studyRoute=(()=>{
 const [a,,c]=routeStops;
 const links=routeStops.slice(1).map(({x,y},i)=>{
  const start=routeStops[i],dx=(x-start.x)*.42;
  return 'C'+(start.x+dx)+' '+start.y+' '+(x-dx)+' '+y+' '+x+' '+y
 }).join(' ');
 const track=new Path2D('M-195 177 C-71 224 -24 '+a.y+' '+a.x+' '+a.y+links+
  ' C624 '+c.y+' 671 224 795 177');
 const travel=document.createElementNS('http://www.w3.org/2000/svg','path');
 travel.setAttribute('d','M'+a.x+' '+a.y+links);
 // Interpolate the palette once so a single stroke can reveal its color
 // gradually, including the translucent ends beyond the two outer stops.
 const stops=[[-160,86,204,255,.03],[0,75,189,255,.66],[a.x,41,148,255,1],
  [300,...accentRGB,1],[c.x,250,112,161,1],[600,255,148,156,.68],[760,255,182,144,.03]];
 const palette=[];
 for(let j=0;j<stops.length-1;j++){
  const begin=stops[j],end=stops[j+1],count=Math.ceil((end[0]-begin[0])/6);
  for(let i=0;i<count;i++)palette.push(shift(begin,end,i/count))
 }
 palette.push(stops[stops.length-1]);
 return {track,travel,length:travel.getTotalLength(),palette}
})();

function studyLightAt(t){
 const {travel,length}=studyRoute;
 const u=clamp((t-.04)/2.26);
 // Mix constant arc speed with acceleration at the two ends.
 return travel.getPointAtLength(length*(.6*u+.4*ease(u)))
}

function traceStudyRoute(t){
 const {x,y}=studyLightAt(t);
 // A single, translucent pulse passes behind each number and dissolves
 // before the next one arrives. It never overlaps the moving light.
 for(const {x:sx,y:sy,tones,beat} of routeStops){
  const wash=part(t,beat-.125,.49);
  alpha(.19*Math.sin(PI*wash),()=>circ(sx,sy,mix(30,48,1-(1-wash)**2),tones[2]))
 }
 const lineColor=ctx.createLinearGradient(-160,0,760,0);
 const lead=1-sweep(t,0,.235),tail=sweep(t,2.075,.36);
 const front=x+295*(tail-lead),feather=12+58*(lead+tail);
 for(const [sx,r,g,b,opacity] of studyRoute.palette){
  const amount=.32+.68*part(front,sx-feather,2*feather);
  lineColor.addColorStop((sx+160)/920,'rgba('+r+','+g+','+b+','+opacity*amount+')')
 }
 ctx.lineWidth=5.6;ctx.strokeStyle=lineColor;ctx.stroke(studyRoute.track);

 if(t<=.04||t>=2.3)return;
 // The dot samples the same gradient as the route, including its themed center.
 const colors=studyRoute.palette;
 const i=colors.findIndex(stop=>stop[0]>=x);
 const from=colors[i-1],to=colors[i];
 const [,r,g,b]=shift(from,to,(x-from[0])/(to[0]-from[0]));
 const glow=ctx.createRadialGradient(x,y,0,x,y,28);
 for(const [p,alpha] of [[0,1],[.24,.84],[.43,.4],[.72,.11],[1,0]])
  glow.addColorStop(p,'rgba('+r+','+g+','+b+','+alpha+')');
 circ(x,y,28,glow);
 circ(x,y,7.1,white)
}

function routeNumber(t,{x,y,tones,beat},digit){
 const age=t-beat;
 const rise=part(age,-.19,.19),relax=part(age,0,.315);
 const pulse=rise*(1-relax);
 const size=1+.135*pulse-.016*hit(age,.30,.085);
 scaleAt(x,y,size,()=>{
  const ink=gradient(x-12,y-27,x+12,y+27,...tones);
  circ(x,y,30,ink);
  mid(digit,x,y+1,31,white,580)
 })
}

function pathway(t,progress,panel){
 const [first,practice,last]=routeStops;
 alpha(1-part(progress,0,.10),()=>traceStudyRoute(t));
 alpha(1-part(progress,.10,.19),()=>{
  mid('AI 推荐路径',300,46,34,black,610);
  routeNumber(t,first,1);routeNumber(t,last,3);
  for(const {x,y,label} of routeStops)mid(label,x,y+61,26,black,540)
 });
 const {x,y}=practice;
 alpha(part(progress,.04,.2),()=>paper(...panel,white,.69));
 // Let the practice step react to the cursor before it opens into the card.
 const lift=part(progress,.09,.24);
 const hover=sweep(t,2.50,.26)*(1-sweep(t,2.78,.18));
 const scale=1+.048*hover-.08*hit(t,2.91,.09);
 alpha(1-part(progress,.18,.25),()=>local(0,panel[1]+panel[3]/2-y-39*lift,()=>{
  scaleAt(x,y,scale*(1-.56*lift),()=>routeNumber(t,practice,2))
 }));
 alpha(1-part(progress,.03,.12),()=>aim(x+18*scale,y+9*scale,2.91,{dx:92,dy:-5,lead:.54}))
}
