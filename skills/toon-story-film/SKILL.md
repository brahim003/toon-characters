---
name: "toon-story-film"
description: "Brahim's method for toon story videos with a voice-over: captions, camera moves, background blur, acting, lip-sync, sound. Use for any toon story film or when adding captions or camera to one."
---

# Toon story film

Use these rules by default for every story film. Brahim asked to always work this way. His request in the current chat wins over this file. Reply to him in Darija in Latin letters.

From the 2:04 wallet film (1080x1920, 30 fps, made 2026-11-27). Use with **toon-characters-2d** (characters, talk.py) and **toon-world-camp** (camp world, scene.html, render.js). In that film only still frames were checked, not motion, and the voice was not listened to.

## Order of work
1. Voice + story text -> align.py -> `phr.json` = [start,end,text,paragraph].
2. Shot list: one idea = one shot, starting 0.07 s before its phrase (`P0(i)`).
3. 2D characters on cards inside the 3D world. New places or props when the story needs them.
4. Render stills of every shot, look at them, fix, then render all.
5. Mix sound, encode, check a contact sheet, send, ask for the seconds with problems.

## Camera rules
- Never still: every shot pushes in or orbits.
- Opening: wide drone shot gliding down to the door (3.9 s), fade in.
- Walking: tracking beside the character, focus follows.
- Face / emotion: close-up push, distance 3.3 -> 2.0.
- Surprise or decision: small orbit (about 0.2-0.3 rad each side). Brahim loves this move.
- Important object: full-screen insert (open wallet, photo) over a strongly blurred background.
- Thought: wider close-up looking above the head, thought bubble with a small drawn scene.
- Meeting two people: wide two-shot, then close-ups in turn.
- Ending: pull back and rise high (1.6 -> 14.5) to show the whole place, hearts if happy, fade out.
- New place or big moment: 0.14 s warm flash. Otherwise hard cut.

## Blur (required)
**Whenever the shot focuses on a character or object, blur the background.** Strength in px: close-up 12-15, insert or bubble 13-18, walking 10-11, two-shot 5-8, wide 0. In the ending it fades 9 -> 0.

## Caption rules
- Words are the same as the spoken script, **max 2 words** (3 only when the last word is very short).
- Timed inside each phrase by letter count.
- Cairo 900, 104 px, centre x 540, y 1630, dark outline 22 px, shrink to fit 960 px, small pop (0.82, 1.07, 1).
- Colour by speaker: hero `#9dffbd`, second speaker `#ffd84a`, thoughts `#bfe8ff`, narrator white. Set TALK (phrase indices) and the thought indices per story.
- Arabic needs `<meta charset="utf-8">` and a utf-8 content type from the server, else the letters are garbage. Font: `npm i @fontsource/cairo`, load with `@font-face` (cairo-arabic-900-normal.woff2) and await `document.fonts.load` before the first frame.

## Caption code
Needs PH (phr.json rows), TALK, INKC='#241726'.
```js
const SPK={};for(const i of TALK.hamza)SPK[i]='#9dffbd';for(const i of TALK.mustafa)SPK[i]='#ffd84a';for(const i of [15,16,17,19])SPK[i]='#bfe8ff';
const CAPS=[];PH.forEach(([a,b,s],i)=>{const w=s.replace(/[«»…:،,.]/g,' ').split(/\s+/).filter(Boolean),gr=[];for(let k=0;k<w.length;){const n=(w.length-k===3&&w[k].length<3)?2:Math.min(2,w.length-k);gr.push(w.slice(k,k+n).join(' '));k+=n;}
 const len=x=>x.replace(/[^ء-يّ]/g,'').length+1,tot=gr.reduce((n,x)=>n+len(x),0);let t=a;for(const x of gr){const d=(b-a)*len(x)/tot;CAPS.push([t,t+d,x,SPK[i]||'#fff']);t+=d;}});
function caption(g,t){let c=null;for(let i=0;i<CAPS.length;i++){const [a,b]=CAPS[i],nx=CAPS[i+1]?CAPS[i+1][0]:1e9;if(t>=a-.03&&t<Math.min(nx-.03,b+.35))c=CAPS[i];}if(!c)return;
 const n=(t-c[0]+.03)*30,k=n<1?.82:n<3?1.07:1;g.save();g.translate(540,1630);g.font='900 104px Cairo';g.direction='rtl';g.textAlign='center';g.textBaseline='middle';const fit=Math.min(1,960/g.measureText(c[2]).width);g.scale(k*fit,k*fit);g.lineJoin='round';g.lineWidth=22;g.strokeStyle=INKC;g.strokeText(c[2],0,0);g.fillStyle=c[3];g.fillText(c[2],0,0);g.restore();}
```

## align.py (phrase timing, no speech-to-text)
`python3 -I align.py voice.wav story.txt seconds` (Arabic-letter script, one paragraph per line). Timing comes from pauses and phrase length, so some words can be early or late: tell him. If a word-level transcript is possible, use it. To fix by hand edit phr.json (re-running overwrites it).
```python
import re,subprocess,json,sys
A,STORY=sys.argv[1:3];D=float(sys.argv[3])
log=subprocess.run(['ffmpeg','-i',A,'-af','silencedetect=n=-35dB:d=0.18','-f','null','-'],capture_output=True,text=True).stderr
S=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)];E=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
if len(E)<len(S):E.append(D)
segs=[];t=0
for s,e in zip(S,E):
    if s-t>.12: segs.append([t,s])
    t=e
if D-t>.12: segs.append([t,D])
chunks=[]
for p,line in enumerate(open(STORY).read().split('\n')):
    for m in re.finditer(r'[^،.؟:…]+(?:[،.؟:…]+»?\.?)?',line):
        c=m.group(0).strip()
        if not re.search(r'\w',c): continue
        end=3 if re.search(r'[.؟]',c[-3:]) else 2 if re.search(r'[…:]',c[-2:]) else 1
        chunks.append([c,end,p])
    if chunks: chunks[-1][1]=4
n=len(chunks);m=len(segs);L=lambda c:len(re.findall(r'[ء-يٱ-ۓّ]',c))
rate=sum(b-a for a,b in segs)/sum(L(c[0]) for c in chunks)
gap=[segs[j+1][0]-segs[j][1] if j+1<m else 1.2 for j in range(m)]
INF=1e18;best=[[INF]*(m+1) for _ in range(n+1)];bk={};best[0][0]=0
for i in range(n+1):
  for j in range(m+1):
    if best[i][j]>=INF: continue
    for a,b in [(1,k) for k in range(1,6)]+[(k,1) for k in range(2,5)]:
        if i+a>n or j+b>m: continue
        exp=sum(L(c[0]) for c in chunks[i:i+a])*rate;got=sum(y-x for x,y in segs[j:j+b])
        cost=(exp-got)**2/(exp+.3)*3
        end=chunks[i+a-1][1];g=gap[j+b-1]
        cost+=(g-{1:.55,2:.7,3:.95,4:1.05}[end])**2*1.2
        cost+=sum(max(0,gap[k]-.6)**2*3 for k in range(j,j+b-1))
        cost+=sum(.35*(chunks[k][1]>=3) for k in range(i,i+a-1))
        if best[i][j]+cost<best[i+a][j+b]: best[i+a][j+b]=best[i][j]+cost;bk[(i+a,j+b)]=(i,j)
path=[];k=(n,m)
while k!=(0,0): path.append((bk[k],k));k=bk[k]
out=[]
for (i,j),(I,J) in path[::-1]:
    t0,t1=segs[j][0],segs[J-1][1];tot=sum(L(c[0]) for c in chunks[i:I]);t=t0
    for c in chunks[i:I]:
        d=(t1-t0)*L(c[0])/tot;out.append([round(t,2),round(t+d,2),c[0],c[2]]);t+=d
json.dump(out,open('phr.json','w'),ensure_ascii=False)
for k,r in enumerate(out):print(k,*r)
```

## Camera code
A camera value is [px,py,pz, lx,ly,lz] (position, look-at). FOV 48.
```js
const lerp=(a,b,u)=>a+(b-a)*u,c01=x=>Math.max(0,Math.min(1,x));
const ease=u=>{const x=c01(u);return x*x*x*(x*(6*x-15)+10);};
const P0=i=>PH[i][0]-.07;
const beat=(t,list)=>{let e=list[0][1];for(const [a,b] of list)if(t>=a)e=b;return e;};
const mv=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const HY=1.33,MY=1.72; // face heights: boy, man
const one=(x,y,z,d,yaw=0,dy=.12,drop=.16)=>[x+Math.sin(yaw)*d,y+dy,z+Math.cos(yaw)*d,x,y-drop,z];
const push=(a,b)=>(t,u)=>mv(a,b,ease(u*.9+.05));
const orbit=(x,y,z,d0,d1,a0,a1,dy=.15,drop=.2)=>(t,u)=>one(x,y,z,lerp(d0,d1,ease(u)),lerp(a0,a1,ease(u)),dy,drop);
const SH=[];const shot=(start,cam,focus,blur,actors,x={})=>SH.push({start,cam,focus,blur,actors,...x});
```
Examples (ZA = street z, DOOR = hut door [x,z]):
```js
// close-up push
shot(P0(3),push(one(-3.7,HY,ZA,2.5,.1),one(-3.7,HY,ZA,1.95,.05)),[-3.7,HY,ZA],15,actors);
// small orbit
shot(P0(12),orbit(-1.45,HY,ZA,3.1,2.6,-.2,.2,.16,.3),[-1.45,HY,ZA],12,actors);
// walking track, focus follows
shot(P0(2),(t,u)=>{const x=lerp(-5.7,-3.7,u);return [x+1.0-u*.5,1.5,ZA+3.5,x+.2,.95,ZA];},t=>[lerp(-5.7,-3.7,c01((t-P0(2))/2.15)),1.1,ZA],11,actors);
// opening drone
shot(0,(t,u)=>mv([6,15,27,-5,1.5,-7],[DOOR[0]+3.2,3.1,DOOR[1]+8.2,DOOR[0]+.6,1.05,DOOR[1]+.4],ease(t/3.9)),null,0,actors,{fadeIn:true});
// ending: pull back and rise
const ending=(t,u)=>{const a=ease((t-P0(61)-1.1)/4.2),h=ease((t-P0(61)-.8)/3.8);const p=mv([-.75,1.6,11.55,-.8,1.1,7.7],[1.5,1.6,37,0,2.2,-8],a);p[1]=lerp(1.6,14.5,h);return p;};
```
Inserts and bubbles use focus=null with the blur strength, which blurs the whole scene.

## Blur code (depth of field)
```js
const mkRT=n=>{const r=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:n});r.depthTexture=new THREE.DepthTexture(W,H);return r;};const RT=mkRT(0),RTA=mkRT(4);
const dofMat=new THREE.ShaderMaterial({uniforms:{tc:{value:RT.texture},td:{value:RT.depthTexture},focus:{value:3},R:{value:0},near:{value:.1},far:{value:600},px:{value:new THREE.Vector2(1/W,1/H)}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tc,td;uniform float focus,R,near,far;uniform vec2 px;varying vec2 v;
 float dist(vec2 p){float z=texture2D(td,p).x*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
 float coc(float d){return R*clamp((abs(d-focus)-.45)/(focus*.75),0.,1.);}
 void main(){float d=dist(v),c=coc(d);vec3 col=texture2D(tc,v).rgb;
  if(c>.6){float w=1.;for(int i=1;i<28;i++){float r=sqrt(float(i)/28.)*c,a=float(i)*2.39996;vec2 p=v+vec2(cos(a),sin(a))*r*px;float ds=dist(p),k=1.;if(ds<d-.5)k=clamp(coc(ds)/c,0.04,1.);col+=texture2D(tc,p).rgb*k;w+=k;}col/=w;}
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`,depthTest:false,depthWrite:false});
const quad=new THREE.Scene();quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),dofMat));const qcam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
// per frame (R = renderer, s = scene, S = current shot)
const R0=typeof S.blur==='function'?S.blur(t):S.blur;
const fp=typeof S.focus==='function'?S.focus(t):S.focus;dofMat.uniforms.R.value=R0;dofMat.uniforms.focus.value=fp?cam.position.distanceTo(new THREE.Vector3(...fp)):.2;
const T0=R0<8?RTA:RT;dofMat.uniforms.tc.value=T0.texture;dofMat.uniforms.td.value=T0.depthTexture;R.setRenderTarget(T0);R.render(s,cam);R.setRenderTarget(null);R.render(quad,qcam);
```
Then on a 2D canvas, in this order: the WebGL image, warm light (radial at 950,420, radius 1300, rgba(255,196,100,.2) to 0), vignette (radius 600-1200, rgba(40,15,45,0 to .4)), effects and inserts, flash, caption, fade. Output JPEG 0.92.

## Characters in the world
- Each actor is a 1200x1200 canvas on a plane, 1 design unit = 0.0025 m. Draw with `translate(300,125)`, anchor y 1100. MeshBasicMaterial, alphaTest .5, so objects can hide them. The card turns toward the camera. Add a soft round shadow.
- Side view faces the walking direction; mirror it according to the camera's right vector.
- Walk without sliding: phase = (distance/(740*stride*0.0025))%1. Sad or searching walk: lean 11-30 degrees.
- Blink: every 71 frames, 4 frames [.5,1,1,.5], different offset per actor.
- Expressions: calm = `smile`, worried or sad = `nervous`, joy = `grin` or `smile_closed`, surprise = `shock`. `neutral`, `stern` and a half-closed front blink look smug: avoid.
- Change expression with P0(phrase). While talking add head tilt 2.2*sin(t*7).
- Tears: two blue drops from design points (262,356) and (338,356).
- Picking something up: side push mode, d goes 0->1->0 over about 1.35 s, pose:d, bend:40*d, crouch:d, hand from [400,720] to [520,905]; the object appears in the hand at 0.68 s. Hand-over: both in push mode, object moves from one to the other.
- Roads: cobbled strip with separate stone kerb blocks.

## Character file
Run talk.py (toon-characters-2d) on the pinned toon.ts with start 0 and the voice length, then `python3 -I patch.py toon-talk.ts toon-film.ts`. Tested: frames identical to the film. In the scene call T.setTalk(LV[f]||0) only for the speaker, 0 otherwise. For an object held in two hands: prop `hold` and T.setHold((ctx,x,y)=>draw).
```python
# python3 -I patch.py <toon-talk.ts> <toon-film.ts>   (adds holding arms + bend/crouch)
import sys
s=open(sys.argv[1]).read()
def sub(old,new):
    global s
    assert s.count(old)==1,old
    s=s.replace(old,new,1)
H='  const drawArm = (a: Arm)'
sub(H,'''  const holding = (prop as any) === "hold";
  if (holding) { arms.length = 0; for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.25 * T.a + 8 * u), sh(side)[1] + 0.62 * HH], [tcx + side * 0.72 * T.a, sh(side)[1] + 0.7 * HH]], front: true }); }
'''+H)
K='  if (prop === "shako")'
sub(K,'  if (holding && holdFn) { holdFn(p.g, (arms[0].pts[2][0] + arms[1].pts[2][0]) / 2, arms[0].pts[2][1]); for (const a of arms) p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); }\n'+K)
sub('/** face v2','let holdFn: any = null;\nexport const setHold = (f: any) => { holdFn = f; };\n\n/** face v2')
sub('hipY = ankY - 0.87 * legLen','hipY = ankY - (0.87 - 0.3 * ((opts as any).crouch ?? 0)) * legLen')
sub('lean = 14 * pose','lean = 14 * pose + ((opts as any).bend ?? 0)')
open(sys.argv[2],'w').write(s)
```

## Sound
- Voice about -16 LUFS (the film: +6 dB). Music about -27 LUFS (-15.6 dB), fade in 1 s, fade out 2.5 s.
- `amix=normalize=0` then `alimiter=limit=0.89:level=false`.
- Brahim supplies voice and music. The film had no SFX. When adding SFX use real recorded sounds, at half the voice level or lower.

## Render
- Playwright Chromium with swiftshader (see render.js in toon-world-camp). Run two processes in parallel, about 450 frames each per call under 10 minutes. About 40 min for 2 minutes of film.
- Encode: `ffmpeg -framerate 30 -i fr/%05d.jpg -i mix.wav -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest out.mp4`
- For fixes re-render only the changed frames (frame = seconds x 30).
- Report honestly what was not checked (listening, motion).