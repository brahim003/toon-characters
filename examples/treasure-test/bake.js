const fs=require('fs'),path=require('path'),g=require('child_process').execSync('npm root -g').toString().trim();const {chromium}=require(g+'/playwright');
const roots={'/three/':__dirname+'/node_modules/three/','/kenney/':'/home/claude/brahim003/cartoon-studio/assets/kenney/'};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='x')return r.abort();if(u.pathname==='/bake.html')return r.fulfill({body:fs.readFileSync(__dirname+'/bake.html'),contentType:'text/html'});
 for(const k in roots)if(u.pathname.startsWith(k)){const f=path.join(roots[k],decodeURIComponent(u.pathname.slice(k.length)));if(fs.existsSync(f))return r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.png')?'image/png':'model/gltf-binary',headers:{'access-control-allow-origin':'*'}});}
 console.log('404',u.pathname);return r.fulfill({status:404,body:''});});
await p.goto('http://x/bake.html');await p.waitForFunction(()=>window.out,null,{timeout:500000});
const o=await p.evaluate(()=>window.out);for(const k in o)fs.writeFileSync(__dirname+'/out/'+k+'.png',Buffer.from(o[k].split(',')[1],'base64'));await b.close();})().catch(e=>{console.error(e.message);process.exit(1)});
