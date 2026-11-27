# Treasure test (10 s, no sound)

Not part of the skill yet. Environment: Kenney CC0 models rendered to 2D images.

Needs: Node (global typescript, playwright), `npm i three@0.175.0` in this folder, Python, ffmpeg,
toon.ts from this repo, and the Kenney assets from https://github.com/brahim003/cartoon-studio.
In bake.js, change the '/kenney/' path to your copy of assets/kenney.

    mkdir out
    node bake.js
    python make-plates.py
    cat director.js plates.js scene.js > full.js      (Windows CMD: copy /b director.js+plates.js+scene.js full.js)
    node render.js <path-to-toon.ts> full.js treasure-test.mp4 10
