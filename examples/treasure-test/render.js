const fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process');
const g=cp.execSync('npm root -g').toString().trim();
const ts=require(g+'/typescript'),{chromium}=require(g+'/playwright');
const [toon,scene,out,secs='3']=process.argv.slice(2);
const js=ts.transpileModule(fs.readFileSync(toon,'utf8'),{compilerOptions:{module:1,target:99}}).outputText;
(async()=>{const b=await chromium.launch(),p=await (await b.newContext({offline:true})).newPage();
await p.setContent('<canvas id=c width=1080 height=1920></canvas>');
await p.addScriptTag({content:'window.exports={};'+js});
await p.addScriptTag({content:fs.readFileSync(scene,'utf8')});
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fr-'));
for(let f=0;f<Math.round(+secs*30);f++){const url=await p.evaluate(f=>{const c=document.getElementById('c'),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);window.scene(window.exports,g,f/30,f);return c.toDataURL('image/jpeg',0.95)},f);
fs.writeFileSync(path.join(dir,String(f).padStart(5,'0')+'.jpg'),Buffer.from(url.split(',')[1],'base64'));}
cp.execFileSync('ffmpeg',['-v','error','-y','-framerate','30','-i',path.join(dir,'%05d.jpg'),'-c:v','libx264','-pix_fmt','yuv420p',out]);
await b.close();})().catch(e=>{console.error(e);process.exit(1)});
