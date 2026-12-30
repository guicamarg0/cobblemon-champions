import {chromium,serve,ASSETS} from './lib.mjs';import fs from 'fs';
const [s,port]=await serve();const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${port}/render.html`);await p.waitForFunction('window.ready');
const N=process.argv.slice(2);const out=[];
for(const q of N){const[d,n,g=n]=q.split(':');const an=`${ASSETS}/${d}/${n}.animation.json`;for(const y of [-35,145]){try{const u=await p.evaluate(async([d,n,g,y])=>{const r=await build({geo:`/a/${d}/${g}.geo.json`,texture:`/a/${d}/${n}.png`,anims:`/a/${d}/${n}.animation.json`,animName:`animation.${n}.battle_idle`});return shot(r,{yaw:y,size:200})},[d,n,g,y]);out.push(u)}catch(e){console.log(q,e.message.slice(0,150))}}}
const w=await b.newPage({viewport:{width:1200,height:200*Math.ceil(out.length/6)}});await w.setContent('<body style="margin:0;background:#ddd;font-size:0">'+out.map(u=>`<img src="${u}">`).join(''));await w.screenshot({path:'/tmp/claude-0/s/113369759535/scratchpad/multi.png'});await b.close();s.close();
