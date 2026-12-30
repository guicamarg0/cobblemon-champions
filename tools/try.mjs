import {chromium,serve} from './lib.mjs';import fs from 'fs';
const [s,port]=await serve();const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${port}/render.html`);await p.waitForFunction('window.ready');
const d=process.argv[2],n=process.argv[3];for(const y of [35,-35,145,215]){const u=await p.evaluate(async([d,n,y])=>{const r=await build({geo:`/a/${d}/${n}.geo.json`,texture:`/a/${d}/${n}.png`,anims:`/a/${d}/${n}.animation.json`,animName:`animation.${n}.battle_idle`});return shot(r,{yaw:y,size:320})},[d,n,y]);fs.writeFileSync(`/tmp/claude-0/s/113369759535/scratchpad/${n}${y}.png`,Buffer.from(u.split(',')[1],'base64'))}
await b.close();s.close();
