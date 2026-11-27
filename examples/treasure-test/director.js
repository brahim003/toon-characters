// 2D director: camera grammar and voice-timed acting, adapted from the skill's story.ts / cast.ts
const D=window.D={};
const c01=x=>Math.max(0,Math.min(1,x));
D.glide=u=>{const x=c01(u);return x*x*x*(x*(6*x-15)+10);};
// keys: {f, x, y, z (zoom), roll(rad), push (rate per frame), dur (glide frames) | none = hard cut}
const hold=(k,f)=>({x:k.x,y:k.y,z:k.z*Math.exp((k.push??0.002)*Math.max(0,f-k.f)),roll:k.roll||0});
D.cam=(keys,f,kicks=[])=>{let i=0;while(i+1<keys.length&&f>=keys[i+1].f)i++;let c=hold(keys[i],f);
 const k=keys[i];if(i&&k.dur&&f<k.f+k.dur){const a=hold(keys[i-1],f),u=D.glide((f-k.f)/k.dur);for(const n in c)c[n]=a[n]+(c[n]-a[n])*u;}
 for(const [f0,g] of kicks){const n=f-f0;if(n>=0&&n<7){const s=g*(n%2?-1:1)*Math.pow(1-n/7,1.5);c.y+=14*s;c.roll+=0.008*s;}}
 return c;};
D.apply=(g,c,depth=1)=>{const z=1+(c.z-1)*depth;g.setTransform(1,0,0,1,0,0);g.translate(540,960);g.rotate(c.roll*depth);g.scale(z,z);g.translate(-(540+(c.x-540)*depth),-(960+(c.y-960)*depth));};
// acting: [seconds of the word onset, expr]; the change lands 2 frames before, hidden by a blink
const LID=[0.5,1,1,0.5];
D.expr=(beats,f)=>{let e=beats[0][1];for(const [t,x] of beats)if(f>=Math.round(t*30)-2)e=x;return e;};
D.lid=(beats,f)=>{for(const [t] of beats.slice(1)){const k=f-(Math.round(t*30)-2)+1;if(k>=0&&k<4)return LID[k];}
 let s=20,n=0;while(s<=f){const k=f-s;if(k<4)return LID[k];n++;s+=15+((n*37)%54);}return 0;};
