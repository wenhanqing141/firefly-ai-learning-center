/* The three homepage chapters have their own 16:9 composition. All segments
   are rendered as matching 1080p60 H.264 streams so no second video encode is needed. */
const path=require('node:path'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const items=require('./catalog.json');
const root=path.resolve(__dirname,'../..'),folder=path.join(root,'预览');
const work=process.env.FRAME_DIR||path.join(root,'.work/frames');
const ff=process.env.FFMPEG||'ffmpeg';
const intro={id:'intro',duration:3},end={id:'end',duration:3.5};
const parts=[intro,...items,end],n=parts.length;
const clips=['ffconcat version 1.0'],marks=[ ';FFMETADATA1','title=萤火虫 · AI 学习支持中心','artist=萤火虫' ];
let ms=0;
for(const [i,p] of parts.entries()){
 const name=(!i||i===n-1)?path.join(work,p.id+'.mp4')
  :p.height===960?path.join(work,p.id+'-chapter.mp4')
  :path.join(folder,'高清原片',String(i).padStart(2,'0')+'-'+p.title.replace(' · ','-')+'.mp4');
 if(!fs.existsSync(name))throw Error('Render first: '+name);
 const escaped=path.resolve(name).replaceAll("'", "'\\''");
 clips.push("file '"+escaped+"'","duration "+p.duration.toFixed(6));
 const next=ms+Math.round(p.duration*1000);
 if(i>0&&i<n-1)marks.push('[CHAPTER]','TIMEBASE=1/1000','START='+(i===1?0:ms),'END='+(i===n-2?next+end.duration*1000:next),'title='+p.title);
 ms=next;
}
const playlist=path.join(work,'chapters.ffconcat');
fs.writeFileSync(playlist,clips.join('\n')+'\n');
const meta=path.join(work,'markers.txt'),dest=path.join(work,'launch-full.mp4');
fs.writeFileSync(meta,marks.join('\n')+'\n');
/* Mix the original PCM masters once, bridging the edits with a quiet, panned two-note swell. */
const rate=48000;
const audio=Buffer.concat(parts.map(p=>{
 const pcm=fs.readFileSync(path.join(work,p.id+'.pcm'));
 if(pcm.length!==p.duration*rate*4)throw Error('Re-render score for '+p.id);
 return pcm;
}));
let cut=0;
for(const [i,p] of parts.slice(0,-1).entries()){
 cut+=p.duration;
 for(let k=-36000;k<24000;k++){
  const t=k/rate,level=(.5+.5*Math.cos(Math.PI*(t+.125)/.625))**2;
  const a=2*Math.PI*(t+.75),pan=(i%2===1?-1:1)*(t+.125);
  const note=Math.sin(a*220)+.64*Math.sin(a*329.62756)+.25*Math.sin(a*440);
  for(let side=0;side<2;side++){
   const at=(cut*rate+k)*4+side*2;
   const edge=.5-.5*Math.cos(Math.PI*Math.min(1,Math.abs(k)/4800));
   const s=Math.round(audio.readInt16LE(at)*edge+note*level*1020*(1+pan*(side?1:-1)));
   audio.writeInt16LE(Math.min(32767,Math.max(-32768,s)),at);
  }
 }
}
const mix=path.join(work,'launch.pcm');
fs.writeFileSync(mix,audio);
const movie=path.join(folder,'萤火虫-14段演示合集.mp4');
if(process.argv.includes('--remix')){
 execFileSync(ff,['-y','-nostdin','-hide_banner','-loglevel','error','-i',movie,
  '-f','s16le','-ar','48000','-ac','2','-i',mix,'-map','0:v:0','-map','1:a:0',
  '-map_metadata','0','-map_chapters','0','-c:v','copy','-c:a','aac','-b:a','192k',
  '-movflags','+faststart',dest],{stdio:'inherit'});
// Keep the first frame at t=0. The source AAC preroll is discarded with its stream.
}else execFileSync(ff,['-y','-nostdin','-hide_banner','-loglevel','error','-copyts',
 '-f','concat','-safe','0','-i',playlist,
 '-f','s16le','-ar','48000','-ac','2','-i',mix,'-f','ffmetadata','-i',meta,
 '-map','0:v:0','-map','1:a:0','-map_metadata','2','-map_chapters','2',
 '-c:v','copy','-c:a','aac','-b:a','192k',
 '-movflags','+faststart',dest],{stdio:'inherit'});
fs.renameSync(dest,movie);
console.log(movie,ms/1000,'s',items.length,'chapters',fs.statSync(movie).size,'bytes');
