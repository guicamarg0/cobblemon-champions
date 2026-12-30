// Renders plan.json to ../sprites/{front,back}/*.webp plus one icon sheet and ../sprites/index.json
import {chromium,serve} from './lib.mjs';import fs from 'fs';import path from 'path';
const plan=JSON.parse(fs.readFileSync('plan.json')),out=path.resolve('../sprites');for(const d of['front','back','.icons'])fs.mkdirSync(out+'/'+d,{recursive:true});
const [s,port]=await serve();const W=+process.argv[2]||4;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const icons=new Array(plan.length),bad=[];let i=0;const save=(f,u)=>fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));
await Promise.all(Array.from({length:W},async()=>{const p=await b.newPage();await p.goto(`http://localhost:${port}/render.html`);await p.waitForFunction('window.ready');
 while(i<plan.length){const k=i++,q=plan[k],ic=`${out}/.icons/${q.id}.png`;if(fs.existsSync(ic)){icons[k]='data:image/png;base64,'+fs.readFileSync(ic,'base64');continue}try{const r=await p.evaluate(async q=>{const root=await build({geo:'/a/'+q.geo,texture:'/a/'+encodeURI(q.tex),anims:q.anim&&'/a/'+q.anim,animName:q.animName});
   const web=async u=>{const im=new Image;im.src=u;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);return c.toDataURL('image/webp',.9)};
   const r=[await web(shot(root,{yaw:-35,size:256})),await web(shot(root,{yaw:145,size:256})),shot(root,{yaw:-28,pitch:8,size:64,pad:1})];
   root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}});return r},q);
   save(`${out}/front/${q.id}.webp`,r[0]);save(`${out}/back/${q.id}.webp`,r[1]);icons[k]=r[2];save(ic,r[2])}catch(e){bad.push(q.name+': '+e.message.split('\n')[0].slice(0,120))}}}));
// icon sheet: 80x60 cells (shown at 40x30)
const COL=32,ids=[],use=[];plan.forEach((q,k)=>{if(icons[k]){ids.push(q.id);use.push(icons[k])}});
const p=await b.newPage();const sheet=await p.evaluate(async([L,C])=>{const c=document.createElement('canvas');c.width=C*80;c.height=Math.ceil(L.length/C)*60;const x=c.getContext('2d');for(let i=0;i<L.length;i++){const m=new Image;m.src=L[i];await m.decode();x.drawImage(m,i%C*80+11,Math.floor(i/C)*60+1,58,58)}return c.toDataURL('image/webp',.92)},[use,COL]);
save(out+'/icons.webp',sheet);fs.writeFileSync(out+'/index.json',JSON.stringify(ids));
console.log('rendered',ids.length,'failed',bad.length,bad.slice(0,15).join('\n'));await b.close();s.close();
