const INKC='#241726',FLOOR=1485,S=.9;
function sky(g){const s=g.createLinearGradient(0,0,0,900);s.addColorStop(0,'#6f6597');s.addColorStop(.5,'#d98f8c');s.addColorStop(1,'#ffd08a');g.fillStyle=s;g.fillRect(-200,-200,1480,2300);
 const sun=g.createRadialGradient(850,690,10,850,690,420);sun.addColorStop(0,'rgba(255,250,215,1)');sun.addColorStop(.14,'rgba(255,232,160,.95)');sun.addColorStop(.17,'rgba(255,210,140,.5)');sun.addColorStop(1,'rgba(255,200,130,0)');g.fillStyle=sun;g.fillRect(-200,200,1480,1100);
 for(const [x,y,k] of [[210,330,1],[760,200,.75],[520,560,.55],[1010,470,.6]]){g.fillStyle='rgba(255,196,170,.9)';g.beginPath();for(const [a,b,r] of [[-120,15,55],[-45,-15,80],[50,-5,68],[125,20,45]]){g.moveTo(x+(a+r)*k,y+b*k);g.arc(x+a*k,y+b*k,r*k,0,7);}g.fill();g.fillRect(x-160*k,y+14*k,320*k,48*k);}
 for(const [base,amp,col] of [[800,90,'#a9738c'],[850,60,'#8f6a6a']]){g.fillStyle=col;g.beginPath();g.moveTo(-200,1100);for(let x=-200;x<=1280;x+=40)g.lineTo(x,base-amp*(.55*Math.sin(x/190+base)+.45*Math.sin(x/83)));g.lineTo(1280,1100);g.fill();}
 g.fillStyle='#b99352';g.fillRect(-200,864,1480,1300);}
function shadow(g,x,k){g.fillStyle='rgba(70,45,110,.34)';g.beginPath();g.ellipse(x-85*k,FLOOR+2,190*k,24*k,0,0,7);g.fill();}
function actor(T,g,o,x,side,opts,k=1){const s=S*k;shadow(g,x,k);g.save();g.translate(x,FLOOR);g.scale(s,s);g.translate(-300,-975);(side?T.bodySide:T.bodyFront)(new T.Pen(g),o,opts);g.restore();}
function star(g,x,y,r,a){g.save();g.translate(x,y);g.globalAlpha=a;g.fillStyle='#fff6b0';g.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,R=i%2?r*.22:r;g.lineTo(Math.cos(q)*R,Math.sin(q)*R);}g.fill();g.restore();}
function caption(g,f,text,f0,col='#fff',y=1650){const n=f-f0,k=n<2?.78:n<4?1.08:1;g.save();g.setTransform(1,0,0,1,0,0);g.translate(540,y);g.scale(k,k);g.font='900 112px Poppins, "DejaVu Sans"';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=24;g.strokeStyle=INKC;g.strokeText(text,0,0);g.fillStyle=col;g.fillText(text,0,0);g.restore();}
const small=()=>{const c=document.createElement('canvas');c.width=270;c.height=480;return c;};
// chest insert
function insert(g,f,f0,openAt){const n=f-f0;let i=0;if(openAt!=null&&f>=openAt)i=Math.min(6,Math.floor((f-openAt)/1.5)+1);
 let z=1.06+n*.0022,dx=0,roll=0;for(const k of openAt!=null?[openAt]:[f0+16,f0+32]){const m=f-k;if(m>=0&&m<9){dx=18*(m%2?-1:1)*(1-m/9);roll=.012*(m%2?-1:1)*(1-m/9);}}
 g.setTransform(1,0,0,1,0,0);g.translate(540+dx,1050);g.rotate(roll);g.scale(z,z);g.translate(-530,-1050);g.drawImage(IM['open'+i],0,0,1080,1920);
 const open=openAt!=null&&f>=openAt+8;
 if(openAt==null||open)for(let s=0;s<9;s++){const ph=((f+s*13)%34)/34,a=Math.sin(ph*Math.PI);star(g,250+(s*227)%600,(open?520:760)+(s*173)%(open?620:700),18+36*a,a);}
 g.setTransform(1,0,0,1,0,0);const gl=g.createRadialGradient(850,300,0,850,300,1100);gl.addColorStop(0,'rgba(255,190,90,.3)');gl.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=gl;g.fillRect(0,0,1080,1920);}
const KEYS=[
 {f:51,x:540,y:960,z:1.001,push:.0009},
 {f:92,x:605,y:1050,z:1.2,dur:26,push:.0012},
 {f:123,x:570,y:1190,z:2.05,push:.0022},
 {f:147,x:570,y:1180,z:2.25,dur:8,push:.003},
 {f:211,x:575,y:1160,z:2.7,push:.0035},
 {f:241,x:520,y:1120,z:1.25,push:.001},
 {f:272,x:430,y:1150,z:1.5,dur:12,push:.0022}];
window.scene=(T,g,t,f)=>{
 if(f<51){insert(g,f,0,null);caption(g,f,f<22?'A SECRET':'TREASURE!',f<22?0:22,f<22?'#fff':'#ffd84a');}
 else if(f>=166&&f<211){insert(g,f,166,180);if(f>=191)caption(g,f,'A BURGER?!',191,'#ffd84a');else caption(g,f,'FINALLY...',166);}
 else{
  const c=D.cam(KEYS,f,[[147,.8],[256,1.6]]);
  const bg=small(),b=bg.getContext('2d');D.apply(b,c,1);let m=b.getTransform();b.setTransform(.25,0,0,.25,0,0);b.transform(m.a,m.b,m.c,m.d,m.e,m.f);sky(b);
  const blur=Math.max(0,Math.min(9,(c.z-1.3)*9));
  g.setTransform(1,0,0,1,0,0);if(blur>.3){b.drawImage(IM.wide,0,0,1080,1920);g.filter=`blur(${blur/4}px)`;g.drawImage(bg,0,0,1080,1920);g.filter='none';}
  else{D.apply(g,c,1);sky(g);g.drawImage(IM.wide,0,0,1080,1920);}
  D.apply(g,c,1);
  // kid
  const kid=T.KID,ks=.95;
  if(f<96){const u=Math.min(1,(f-51)/45),x=90+480*u;actor(T,g,kid,x,true,{mode:'march',expr:'whistle',phase:((x-90)/(740*S*ks*.8))%1,stride:.8,blink:D.lid([[0,'a']],f)},ks);}
  else{const beats=[[0,'neutral'],[3.5,'shock'],[3.9,'grin'],[4.97,'laugh'],[7.1,'shock'],[7.65,'neutral'],[8.55,'shock'],[8.95,'nervous']];
   const e=D.expr(beats,f),hop=f>=147&&f<165?Math.abs(Math.sin((f-147)/18*Math.PI*2))*26:0;
   g.save();g.translate(0,-hop);actor(T,g,kid,570,false,{mode:'stand',expr:e,blink:D.lid(beats,f),look:f>=252?-1:(f<123?1:0),facing:f>=252?-1:(f<123?1:0),headTilt:e==='laugh'?5*Math.sin(f*.5):e==='nervous'?-5:1.5*Math.sin(f/14)},ks);g.restore();}
  // officer
  if(f>=241){const u=Math.min(1,(f-241)/15),x=60+215*u;
   if(f<254)actor(T,g,T.OFFICER,x,true,{mode:'march',expr:'stern',phase:(f-241)/18%1,stride:.8,stomp:1},1.02);
   else actor(T,g,T.OFFICER,275,false,{mode:'stand',expr:'stern',blink:D.lid([[0,'a'],[8.55,'b']],f),look:1,facing:1,tilt:f>=256?4:0},1.02);}
  if(f>=92&&f<166)for(let s=0;s<5;s++){const ph=((f+s*9)%30)/30,a=Math.sin(ph*Math.PI);star(g,780+(s*71)%170,1180+(s*97)%250,8+16*a,a);}
  if(c.z>1.8){g.setTransform(1,0,0,1,0,0);g.filter='blur(7px)';g.drawImage(IM.fg,-30,-30,1080,1920);g.filter='none';}
  if(f>=96&&f<123)caption(g,f,f<108?'ONE KID':'FOUND IT!',f<108?96:108);
  else if(f>=123&&f<166)caption(g,f,f<147?'ALL MINE!':'SO RICH!',f<147?123:147,f<147?'#fff':'#ffd84a');
  else if(f>=222&&f<241)caption(g,f,'...LUNCH?',222);
  else if(f>=256)caption(g,f,'MY LUNCH!',256,'#ff6a4a');
 }
 g.setTransform(1,0,0,1,0,0);
 const v=g.createRadialGradient(540,960,560,540,960,1180);v.addColorStop(0,'rgba(40,15,45,0)');v.addColorStop(1,'rgba(40,15,45,.42)');g.fillStyle=v;g.fillRect(0,0,1080,1920);
 const fl=f>=49&&f<53?[.5,1,.7,.3][f-49]:0;if(fl){g.fillStyle=`rgba(255,248,225,${fl})`;g.fillRect(0,0,1080,1920);}
};
