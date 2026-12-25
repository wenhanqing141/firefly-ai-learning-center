/* Local artwork shared by video rendering and storyboard checks. */
const fs=require('node:fs'),path=require('node:path');
const files={logo:'brand/firefly',ship:'art/ocean-liner-blue',clouds:'art/sunset-clouds',journey:'art/journey'};
module.exports=Object.fromEntries(Object.entries(files).map(([id,file])=>{
 const img=fs.readFileSync(path.join(__dirname,'../assets',file+'.webp'));
 return [id,'data:image/webp;base64,'+img.toString('base64')]
}));
// The renderer runs offline under file://, including on machines without PuHuiTi installed.
module.exports.fonts=fs.readFileSync(path.join(__dirname,'../styles/fonts.css'),'utf8')
 .replace(/\{\{asset:(fonts\/[\w.-]+\.woff2)\}\}/g,(_,file)=>
  'data:font/woff2;base64,'+fs.readFileSync(path.join(__dirname,'../assets',file)).toString('base64'));
