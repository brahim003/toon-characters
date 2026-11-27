# run after bake.js: turns out/*.png into plates.js
import base64,json
P={k:'data:image/png;base64,'+base64.b64encode(open(f'out/{k}.png','rb').read()).decode() for k in ['wide','fg']+[f'open{i}' for i in range(7)]}
open('plates.js','w').write('window.IM={};for(const [k,u] of Object.entries(%s)){const i=new Image();i.src=u;window.IM[k]=i;}\n'%json.dumps(P))
