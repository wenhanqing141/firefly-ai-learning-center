/* Render frames locally. The full-size master and the lighter web asset share one timeline. */
const {chromium}=require('playwright');
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path');
const tracks=require('./score.cjs');
const config=require('./catalog.json'),fps=60;
const flags=process.argv.slice(2),preview=flags.includes('--preview');
const home=path.resolve(__dirname,'../..');
const master=path.join(home,'预览/高清原片');
const out=process.env.MOVIE_DIR||path.resolve(__dirname,'../assets/movies');
const gallery=process.env.FRAME_DIR||path.join(home,'.work/frames');
const FF=process.env.FFMPEG||'ffmpeg';
const cards=[require('./feature.json'),{id:'intro',duration:3,width:1920,height:1080,stills:[1.8]},{id:'end',duration:3.5,width:1920,height:1080,stills:[2]}];
// The extra image area on either side is for fluid desktop cards.
// Use a taller native frame for the 16:9 presentation. No padding or stretched edges.
const selected=[];
for(const clip of [...config,...cards]){
 if(!flags.every(s=>s.startsWith('--'))&&!flags.includes(clip.id))continue;
 if(!flags.includes('--wide-only')&&!flags.includes('--chapters-only'))selected.push(clip);
 if(clip.height===960){
  if(!flags.includes('--chapters-only'))selected.push({...clip,width:1680,height:600,wide:true});
  if(!flags.includes('--wide-only'))selected.push({...clip,height:1080,chapter:true});
 }
}
if(!selected.length)throw Error('Unknown film');
for(const p of [out,gallery,master])fs.mkdirSync(p,{recursive:true});
const opts=['-hide_banner','-loglevel','error','-nostdin','-y'];
const encode=['-c:v','libx264','-preset','veryfast','-g','120','-threads','3','-profile:v','high','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart'];
async function run(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||undefined,args:['--disable-background-networking','--no-first-run','--disable-sync']});
 try{
  const context=await browser.newContext({offline:true});
  const p=await context.newPage();p.on('pageerror',err=>console.error('Animation error',err.message));
  await p.goto(pathToFileURL(path.join(__dirname,'studio.html')).href);
  await p.evaluate(src=>window.initialize(src),require('./assets.cjs'));
  for(const clip of selected){
   const start=Date.now(),key=clip.id,suffix=clip.wide?'-wide':clip.chapter?'-chapter':'',idx=config.findIndex(item=>item.id===key),title=idx<0?key:String(idx+1).padStart(2,'0')+'-'+clip.title.replace(' · ','-');
   // One expanded render supplies both the framed master and the fluid inline player.
   const expanded=['lab','writing','record','prepare','together','observe','faculty','student','lesson'].includes(key);
   const sensor=expanded?{...clip,matte:true,width:2560,height:1440}:clip;
   const draw=async(time,mime='image/jpeg',small=false)=>{
    const data=await p.evaluate(({clip,time,mime,small})=>window.render(clip,time,mime,small),{clip:small?clip:sensor,time,mime,small});
    return Buffer.from(data,'base64');
   };
   for(const t of clip.stills)fs.writeFileSync(path.join(gallery,key+suffix+'-'+t+'.png'),await draw(t,'image/png',true));
   const writePoster=async()=>fs.writeFileSync(path.resolve(out,key+'.webp'),await draw(clip.stills[0],'image/webp'));
   if(preview){
    if(!clip.chapter&&clip.height!==960&&(idx>=0||key==='research')&&flags.includes('--posters'))await writePoster();
    console.log('Frames:',key);continue
   }
   const tmp=path.join(gallery,key+suffix+'-render.mp4'),sound=path.join(gallery,key+'.pcm');
   const dest=clip.chapter?path.join(gallery,key+suffix+'.mp4'):clip.wide?path.join(out,key+'.mp4'):key==='research'?path.join(home,'预览/AI教研-火烧云.mp4'):path.join(idx<0?gallery:master,title+'.mp4');
   fs.writeFileSync(sound,tracks(clip,idx<0?0:idx));
   const inline=path.join(gallery,key+'-inline.mp4');
   // Keep solid white neutral during the full-range JPEG to video-range BT.709 conversion.
   const output=(filter,quality,target,scaler='bicubic')=>['-map','0:v:0','-map','1:a:0','-vf',filter+':flags='+scaler+'+accurate_rnd+full_chroma_int:in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p',...encode,'-crf',quality,'-c:a','aac','-b:a','192k',target];
   const args=[...opts,'-thread_queue_size','16','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-f','s16le','-ar','48000','-ac','2','-i',sound];
   args.push(...output(expanded?'crop=1920:1080,scale=1920:1080':'scale=iw:ih',clip.wide?'19':'17',tmp));
   if(expanded)args.push(...output('scale=1280:720','18',inline,'lanczos'));
   const proc=spawn(FF,args,{stdio:['pipe','ignore','inherit']});
   const done=once(proc,'close');
   try{
    for(let i=0;i<Math.round(clip.duration*fps);i++){
     const frame=await draw(i/fps);
     if(!proc.stdin.write(frame))await once(proc.stdin,'drain');
    }
   }finally{proc.stdin.end()}
   if((await done)[0]!==0)throw Error('FFmpeg failed: '+key);
   fs.renameSync(tmp,dest);
   if(expanded){
    fs.renameSync(inline,path.resolve(out,key+'.mp4'));
    await writePoster()
   }else if(clip.wide)await writePoster();
   else if(!clip.chapter&&clip.height!==960&&(idx>=0||key==='research')){
    const size='1280:720';
    execFileSync(FF,[...opts,'-i',dest,'-vf','scale='+size+':flags=lanczos',...encode,'-crf','20','-c:a','copy',tmp]);
    fs.renameSync(tmp,path.join(out,key+'.mp4'));
    await writePoster();
   }
   console.log(key+suffix,clip.duration+'s',Math.round(fs.statSync(dest).size/1024)+' KiB',Math.round((Date.now()-start)/100)/10+'s render');
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
