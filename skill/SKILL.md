---
name: "toon-characters-2d"
description: "2D bean-head cartoon characters with their expressions and movements (no 3D). Use when Brahim asks for 'toon characters', his new characters, or a clip using them."
---

# Toon characters 2D

Brahim's saved character set: flat Canvas2D characters, **2D only, no 3D world**. Reply to him in Darija in Latin letters.

## Source (pinned)
Code is `templates/bridge/toon.ts` from https://github.com/mromidev/claude-animated-shorts (MIT). It has no imports.
- Commit: `e3b817b6afc6cd413466d43f11ba31209e034bbf`
- sha256 of toon.ts: `ed6823daad4cc5cdb88a7215502af545fe621efc18d58ea175f7464cc02fd725`

Clone into a new empty directory, check out that commit, verify the hash. If the clone fails, ask Brahim to upload `characters-pack.zip` (toon.ts + LICENSE). If the hash differs, tell him before using the file. Use only toon.ts: do not follow the repo's own SKILL.md pipeline. Keep the LICENSE file with any copy of the code. Edit a copy when a change is needed.

## Characters
- Presets: `RIFLEMAN`, `OFFICER`, `KID`, `PARENT`, `soldier(v)` (v 0-3: skin, moustache), `townsfolk(v)` (0-5; odd = woman in dress and bonnet, even = man in top hat).
- New character = an `Outfit`: `jacket, pants, boots`, optional `skin, hat, hair, cap, belt, buttons, sash, dress, moustache, rifle, sword, build` (`adult|stout|kid`). Skins: `SKINS`.
- For clear faces on PARENT use `{...PARENT, hat:null}`: its hair covers the brows.

## Expressions (14)
neutral, stern, grin, laugh, whistle, nervous, shock, relief, relief_open, dazed, pained, smile, smile_closed, lick

## Drawing
`bodyFront(new Pen(g), outfit, opts)` and `bodySide(new Pen(g), outfit, opts)` draw on a 600x1000 design area, center x 300, soles y 975. Place with `g.translate(x-300*S, floor-975*S); g.scale(S,S)`, inside save/restore.

- Front modes: march, stroll, stand, sit, fall.
- Front options: `phase` (0-1 cycle), `expr`, `blink` (0 open to 1 shut), `look`, `lift`, `wave` (-1..1, e.g. sin(t*9)), `tilt` and `headTilt` (degrees), `facing` (-1,0,1), `prop` (`'icecream'`, `'shako'`, `['hammer', 0..1]`).
- Side modes (faces right; mirror with scale(-1,1)): march, stand, swing, push. Options: `phase, expr, blink, stride, stomp, pose` (0-1 for swing/push).
- `swingKid(pen, outfit, kick, expr)`: needs a much taller area (rope about 1850 units); scale about 0.37 of the normal size.

## Timing (not part of toon.ts, write it in the scene)
- Blink: every 0.5-2.3 s, 4 frames `[0.5,1,1,0.5]`.
- Walk: one phase cycle per second. To walk across without foot sliding, move x by about 740*stride*S px per cycle.

## Known limits
- No run mode.
- Lip-sync follows voice loudness only (see below), not each letter. Brahim approved it on a 3 s test (2026-11-27); long clips, side view and moustaches are untested.
- Side to front is an instant switch, no turn animation.
- sit and fall are poses: add transitions in the scene. The seated legs need a fix.
- fx* effect functions were never tested.
- Add a new movement or mouth only when a story needs it, and say it is new.

## Lip-sync (approved)
Three talking mouths are added to a **copy** of toon.ts; when silent, the expression's own mouth shows. Eyes and brows keep following the expression. Save as `talk.py` outside the cloned folder:

```python
# python3 -I talk.py <toon.ts> <toon-talk.ts> <audio> <lv.js> <start_s> <seconds>
import sys,subprocess,array,json,math
src,dst,audio,lvjs=sys.argv[1:5]; start,secs=float(sys.argv[5]),float(sys.argv[6])
s=open(src).read()
for args in ("mx, my, u","hx + 33 * u, hy + 21 * u, u, 0.62"):
    old="  mouth(p, F.mouth, %s);\n"%args
    assert s.count(old)==1
    call="mx, my, u" if args.startswith("mx") else args
    s=s.replace(old,"  if (talkLevel > 0) talkMouth(p, talkLevel, %s); else mouth(p, F.mouth, %s);\n"%(call,args))
add='''/** lip-sync: 0 = the expression's own mouth, 1..3 = talking, small to wide */
let talkLevel = 0;
export const setTalk = (v: number) => { talkLevel = v; };
const talkMouth = (p: Pen, v: number, mx: number, my: number, u: number, k = 1) => {
  if (v === 1) p.ell(mx, my + u, 6 * u * k, 3.2 * u, MOUTH, 2.8 * u);
  else if (v === 2) dmouth(p, mx, my - u, 10 * u * k, 8 * u, u);
  else dmouth(p, mx, my - 2 * u, 13 * u * k, 14 * u, u, true);
};

'''
assert s.count("/** face v2")==1
open(dst,'w').write(s.replace("/** face v2",add+"/** face v2",1))
pcm=array.array('h',subprocess.check_output(['ffmpeg','-v','error','-ss',str(start),'-t',str(secs),'-i',audio,'-ac','1','-ar','48000','-f','s16le','-']))
n=round(secs*30)
rms=[math.sqrt(sum(x*x for x in pcm[i*1600:(i+1)*1600])/1600) for i in range(n)]
ref=sorted(rms)[int(.95*(n-1))]
lv=[]
for i,r in enumerate(rms):
    if r<=ref*.12: lv.append(0); continue
    win=rms[max(0,i-4):i+5]; lo,hi=min(win),max(win); k=(r-lo)/(hi-lo+1)
    lv.append(1 if k<.4 else 2 if k<.75 or r<ref*.4 else 3)
i=1
while i<n-1:  # every shape stays at least 2 frames
    if lv[i]!=lv[i-1]: lv[i+1]=lv[i]; i+=2
    else: i+=1
open(lvjs,'w').write('window.LV=%s;\n'%json.dumps(lv))
print(''.join(map(str,lv)))
```

Steps:
1. Run talk.py. `seconds` must not exceed the audio left after `start`.
2. Put the content of `lv.js` at the top of `scene.js`.
3. In the scene call `T.setTalk(LV[f]||0)` before drawing the speaker, and `T.setTalk(0)` before drawing anyone else.
4. Render with `toon-talk.ts` and the same length, then add the sound:
`ffmpeg -ss <start> -t <seconds> -i <audio> -i silent.mp4 -map 1:v -map 0:a -c:v copy -c:a aac out.mp4`

Close framing used in the approved test: `S=2.3; g.translate(540-300*S,2150-975*S)`, expr `smile`, `headTilt:2*Math.sin(t*2.2)`.

## Camera and acting (2D director)
Rules taken from the source repo's `story.ts`, `cast.ts` and `references/reports/motion.md`, adapted to 2D. First 11 s test made 2026-11-27.

**Camera**
- It is almost never still: every hold pushes in 0.15-0.35 %/frame; about 0.6 %/frame for about 35 frames on a punch word.
- Moves are symmetric smootherstep glides of 18-40 frames. A big reframe (over half a frame width or 40 % zoom) is a hard cut.
- Impacts: 7-frame kick that flips sign every frame. No handheld float. Rolls 4-5 degrees on emphasis.
- Background blur on close-ups and medium shots (about 1/3 of screen time), none on wide shots.

**Acting with the voice**
- Expression and action changes land 2 frames before the word starts (rule: 0-3 before). The swap is instant, hidden by a blink.
- Blink every 0.5-2.3 s, 4 frames.
- Action: about 4 frames wind-up, hold about 6, 1-frame strike on the word.

Beat times must come from word timings or measured speech onsets. Without a transcript, say that expressions were chosen without knowing the words.

Save as `director.js` and put it first in the scene: `cat director.js lv.js scene.js > full.js`.

```js
const D=window.D={};
const c01=x=>Math.max(0,Math.min(1,x));
D.glide=u=>{const x=c01(u);return x*x*x*(x*(6*x-15)+10);};
// keys: {f, x, y, z (zoom), roll(rad), push (rate per frame), dur (glide frames) | none = hard cut}
const hold=(k,f)=>({x:k.x,y:k.y,z:k.z*Math.exp((k.push??0.002)*Math.max(0,f-k.f)),roll:k.roll||0});
D.cam=(keys,f,kicks=[])=>{let i=0;while(i+1<keys.length&&f>=keys[i+1].f)i++;let c=hold(keys[i],f);
 const k=keys[i];if(i&&k.dur&&f<k.f+k.dur){const a=hold(keys[i-1],f),u=D.glide((f-k.f)/k.dur);for(const n in c)c[n]=a[n]+(c[n]-a[n])*u;}
 for(const [f0,g] of kicks){const n=f-f0;if(n>=0&&n<7){const s=g*(n%2?-1:1)*Math.pow(1-n/7,1.5);c.y+=14*s;c.roll+=0.008*s;}}
 return c;};
// depth: below 1 = far layer (parallax); character and ground use 1
D.apply=(g,c,depth=1)=>{const z=1+(c.z-1)*depth;g.setTransform(1,0,0,1,0,0);g.translate(540,960);g.rotate(c.roll*depth);g.scale(z,z);g.translate(-(540+(c.x-540)*depth),-(960+(c.y-960)*depth));};
// beats: [[seconds of onset, expr], ...], first at 0
const LID=[0.5,1,1,0.5];
D.expr=(beats,f)=>{let e=beats[0][1];for(const [t,x] of beats)if(f>=Math.round(t*30)-2)e=x;return e;};
D.lid=(beats,f)=>{for(const [t] of beats.slice(1)){const k=f-(Math.round(t*30)-2)+1;if(k>=0&&k<4)return LID[k];}
 let s=20,n=0;while(s<=f){const k=f-s;if(k<4)return LID[k];n++;s+=15+((n*37)%54);}return 0;};
```

Background blur: draw background layers on a 270x480 canvas (apply `D.apply`, then scale the transform by 0.25), then draw it on the main canvas with `filter=blur(b/4 px)` where `b=max(0,min(10,(c.z-1.15)*11))`. Blurring the full-size canvas made rendering far too slow. Ground must use depth 1 or the feet detach. For speed, render.js can save JPEG frames (`toDataURL('image/jpeg',0.95)`, `%05d.jpg`).

## Shot language (scene logic)
From the source repo's `SKILL.md`, `story.ts`, `references/reports/motion.md` and `depth.md` (measured on its 20 reference shorts). Where `STYLE_BIBLE.md` disagrees with motion.md about camera motion, follow motion.md. For more detail, read those files; never copy the reference channel's stories, characters or shots.

**Before drawing, write a shot list from the script:** time, words, shot size, height, direction, expression, camera move, transition. Show it to Brahim and get his OK.

**Logic**
- Each sentence or idea is illustrated literally. A new idea gets a new framing, changed on the word that carries it.
- Opening hook: start on the most striking moment. Setting: wide, shows the place. Face reaction: MS or CU. Important object: insert (only the object, large). Many people or big action: wide or high. Ending: pull back, or hold on the twist.
- Same place, small change: glide. Big reframe: hard cut. New place or time: 6-8 frame crossfade. After the hook: a 4-frame white flash. Whip pan: rare (about 1 per 2 minutes), only with strong motion blur. Following a moving object can carry the camera to the next subject.
- About 6 camera moves per 10 s. Do not repeat the same framing twice in a row.

**Shot sizes** (reference share; head-top height as a fraction of the frame)
| Size | Share | Head top |
|---|---|---|
| EWS | 8% | .51 |
| WS | 12% | .50 |
| FS | 28% | .38 |
| MS | 27% | .35 |
| CU | 3% | .28 |
| Insert | 22% | - |

**Height:** eye level 82%, high 11%, low 3.4%, top-down 3.2%. Horizon at .45 on eye-level full and wide shots.
**Tilt (dutch):** only about 2% of frames; roll moves are short accents.

**What works in this 2D set** (stills tested 2026-11-27)
- EWS, WS, FS, MS, CU, side profile: work.
- High and low angles: approximation only (horizon and size change; the character is still drawn flat).
- `facing: 1`: the difference is barely visible; it is not a real 3/4 view.
- True top-down and back view: no drawing exists. Draw a new view only if a story needs it, and say so.
- Inserts: draw the object for the story (not tested).

## Beauty rules
- Day sky: deep blue top `#5e93d9`, paler horizon (about 1.28x brighter).
- Golden: peach horizon `#ffd08a`, mauve top, violet-blue shadows (never brown), backlight and long shadows.
- Distance haze: far things move about 40% toward the horizon colour.
- No large pure-black areas; light vignette.
- Blur: about 1/3 of shots (close-ups, medium shots, inserts); wide shots stay sharp.
- Foreground object in about 1/3 of CU/MS: one frame edge, 10-25%, blurred, never over a face.
- Ground shadow under every character.
- Props tell the joke. Flat cartoon effects (sparkles, splash, dust, speed lines, music notes, stars) on beats (untested).
- Check every new prop for readability.
- Crossfade, flash, whip pan, long shadows, glow and effects are not tested in 2D yet.

## Shot test stage (tested stills)
Save as `stage.js`. It draws one simple placeholder town with the 10 tested framings; with render.js, `0.3334` seconds gives one frame per panel. For a real story, replace the town with the story's background and keep the framing numbers: `S` = character scale, `head` = head top, `hy` = horizon, `sole = head*1920 + 777*S`.

```js
const W=1080,Hh=1920,INKC='#241726';
const LOOK={day:{top:'#5e93d9',hor:'#c3d6f2',ground:['#c9a56f','#a8814f'],haze:'195,214,242',shadow:'rgba(36,23,38,.28)',vig:.18},
 golden:{top:'#7d6a8c',hor:'#ffd18a',ground:['#d99a52','#8a5a4a'],haze:'255,200,140',shadow:'rgba(70,55,130,.5)',vig:.3}};
function backdrop(g,L,hy){const s=g.createLinearGradient(0,hy-1000,0,hy);s.addColorStop(0,L.top);s.addColorStop(1,L.hor);g.fillStyle=s;g.fillRect(-100,-100,1280,hy+100);
 const gr=g.createLinearGradient(0,hy,0,Math.max(Hh,hy+500));gr.addColorStop(0,L.ground[0]);gr.addColorStop(1,L.ground[1]);g.fillStyle=gr;g.fillRect(-100,hy,1280,2200-hy);
 g.strokeStyle='rgba(36,23,38,.3)';g.lineWidth=3;for(let i=-8;i<=8;i++){g.beginPath();g.moveTo(540,hy);g.lineTo(540+i*420,hy+1500);g.stroke();}
 for(let d=1;d<9;d++){const y=hy+1500/(d*d*0.7+1);g.beginPath();g.moveTo(-100,y);g.lineTo(1180,y);g.stroke();}}
function houses(g,L,base,k){const cols=['#c9785a','#e6c98f','#a9654f','#d9a35c','#c98a6a','#e0b77a'];
 for(let i=-1;i<7;i++){const x=540+(i-3)*230*k,w=200*k,h=(330+((i*97+200)%160))*k;g.fillStyle=cols[(i+6)%6];g.strokeStyle=INKC;g.lineWidth=5*k+1;g.fillRect(x,base-h,w,h);g.strokeRect(x,base-h,w,h);
  g.beginPath();g.moveTo(x-14*k,base-h);g.lineTo(x+w/2,base-h-90*k);g.lineTo(x+w+14*k,base-h);g.closePath();g.fillStyle='#7a4a45';g.fill();g.stroke();
  for(let r=0;r<2;r++)for(let c=0;c<2;c++){g.fillStyle=L===LOOK.golden?'#ffdf8a':'#5b6f9e';g.fillRect(x+35*k+c*85*k,base-h+55*k+r*105*k,45*k,65*k);g.strokeRect(x+35*k+c*85*k,base-h+55*k+r*105*k,45*k,65*k);}
  g.fillStyle=`rgba(${L.haze},.3)`;g.fillRect(x,base-h,w,h);g.beginPath();g.moveTo(x-14*k,base-h);g.lineTo(x+w/2,base-h-90*k);g.lineTo(x+w+14*k,base-h);g.closePath();g.fill();}}
function bush(g,x,y,r){g.fillStyle='#3f6b3a';g.strokeStyle=INKC;g.lineWidth=7;for(const [a,b,c] of [[0,0,1],[-.8,.3,.7],[.8,.35,.75],[0,-.6,.65]]){g.beginPath();g.arc(x+a*r,y+b*r,c*r,0,7);g.fill();g.stroke();}}
const PANELS=[
 ['EWS',{S:.24,head:.51,hy:.545,k:.35}],['WS',{S:.40,head:.49,hy:.52,k:.5}],
 ['FS',{S:.9,head:.38,hy:.45,k:.7}],['MS',{S:1.75,head:.35,hy:.50,k:1.1,blur:9}],
 ['CU',{S:2.9,head:.26,hy:.52,k:1.7,blur:12}],['high (approx)',{S:.8,head:.45,hy:.17,k:.45}],
 ['low (approx)',{S:1.25,head:.27,hy:.73,k:.9}],['profile',{S:.9,head:.38,hy:.45,k:.7,side:true}],
 ['facing 1',{S:1.75,head:.35,hy:.50,k:1.1,blur:9,facing:1}],['golden + foreground',{S:1.4,head:.36,hy:.48,k:.9,blur:7,golden:true,fg:true}]];
window.scene=(T,main,t,f)=>{const [name,P]=PANELS[f],L=LOOK[P.golden?'golden':'day'],hy=P.hy*Hh;
 const sm=document.createElement('canvas');sm.width=270;sm.height=480;const b=sm.getContext('2d');b.scale(.25,.25);backdrop(b,L,hy);houses(b,L,hy+25*P.k,P.k);
 main.filter=P.blur?`blur(${P.blur/4}px)`:'none';main.drawImage(sm,0,0,W,Hh);main.filter='none';const g=main;
 const top=P.head*Hh,sole=top+777*P.S;
 g.fillStyle=L.shadow;g.beginPath();g.ellipse(540+(P.golden?-90*P.S:0),sole,(P.golden?240:140)*P.S,22*P.S,0,0,7);g.fill();
 g.save();g.translate(540-300*P.S,sole-975*P.S);g.scale(P.S,P.S);const o={...T.PARENT,hat:null},pen=new T.Pen(g);
 if(P.side)T.bodySide(pen,o,{mode:'march',phase:.1,expr:'smile'});else T.bodyFront(pen,o,{mode:'stand',expr:'smile',facing:P.facing||0});g.restore();
 if(P.fg){const c=document.createElement('canvas');c.width=270;c.height=480;const q=c.getContext('2d');q.scale(.25,.25);bush(q,60,1780,230);g.filter='blur(3px)';g.drawImage(c,0,0,W,Hh);g.filter='none';}
 const v=g.createRadialGradient(540,960,500,540,960,1150);v.addColorStop(0,'rgba(20,8,20,0)');v.addColorStop(1,`rgba(20,8,20,${L.vig*1.6})`);g.fillStyle=v;g.fillRect(0,0,W,Hh);};
```

## Render
Save as `render.js` outside the cloned folder. Needs Node with global `typescript` and `playwright`, plus ffmpeg. Output is 1080x1920, 30 fps, silent.

```js
// node render.js <toon.ts> <scene.js> <out.mp4> [seconds]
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
for(let f=0;f<Math.round(+secs*30);f++){const url=await p.evaluate(f=>{const c=document.getElementById('c'),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);window.scene(window.exports,g,f/30,f);return c.toDataURL('image/png')},f);
fs.writeFileSync(path.join(dir,String(f).padStart(5,'0')+'.png'),Buffer.from(url.split(',')[1],'base64'));}
cp.execFileSync('ffmpeg',['-v','error','-y','-framerate','30','-i',path.join(dir,'%05d.png'),'-c:v','libx264','-pix_fmt','yuv420p',out]);
await b.close();})().catch(e=>{console.error(e);process.exit(1)});
```

Example `scene.js` (tested):

```js
window.scene=(T,g,t,f)=>{g.fillStyle='#cfe0ee';g.fillRect(0,0,1080,1920);
const o={...T.PARENT,hat:null},blink=f%47<4?[0.5,1,1,0.5][f%47]:0,S=1.4;
g.translate(540-300*S,1600-975*S);g.scale(S,S);
T.bodyFront(new T.Pen(g),o,{mode:'stand',expr:t<1.5?'neutral':'grin',wave:t<1.5?undefined:Math.sin(t*9),blink});};
```

Before sending a clip, look at a few frames to check it.