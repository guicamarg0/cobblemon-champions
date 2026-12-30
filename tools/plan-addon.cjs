// Adds the Mega Showdown models marked "Free to use" in the mod's credits sheet to plan.json.
// Everything else in that sheet needs the artist's written permission: do not add it without one.
// node plan-addon.cjs   (assets/cobblemon of the mod must be linked as <ASSETS>/addon-msd)
const fs=require('fs'),path=require('path');const {Dex}=require('/home/user/pokemon-showdown/dist/sim');
const A='/home/user/cobblemon-assets/blockbench/pokemon',M='addon-msd';
const megas='Abomasnow Aerodactyl Alakazam Ampharos Beedrill Camerupt Charizard-X Charizard-Y Diancie Gallade Garchomp Gardevoir Glalie Gyarados Heracross Houndoom Latias Latios Lopunny Metagross Pidgeot Salamence Sharpedo Steelix Tyranitar'.split(' ');
const FREE=[...megas.map(n=>n.replace(/(-[XY])?$/,'-Mega$1').replace(/-Mega$/,'-Mega')),'Diancie','Greninja-Ash','Eevee-Gmax'];
const ls=(d,b='')=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?ls(d+'/'+e.name,b+e.name+'/'):[b+e.name]):[];
const plan=JSON.parse(fs.readFileSync(__dirname+'/plan.json')),bad=[];
for(const name of FREE){const s=Dex.species.get(name),d=ls(path.join(A,M,'bedrock/pokemon/models')).map(f=>f.split('/')[0]).find(x=>+x.slice(0,4)===s.num);
  if(!s.exists||!d){bad.push(name+' no folder');continue}
  // The mod's resolver files name the exact model and texture of each forme
  const asp={'':[],'mega':['mega'],'mega-x':['mega_x'],'mega-y':['mega_y'],'gmax':['gmax'],'ash':['ash']}[(s.forme||'').toLowerCase()],R=path.join(A,M,'bedrock/pokemon/resolvers',d);
  let v;for(const f of ls(R))for(const x of JSON.parse(fs.readFileSync(path.join(R,f))).variations||[]){const as=x.aspects||[];
    if(x.model&&x.texture&&!as.includes('shiny')&&(s.forme==='Ash'?/ash/.test(as+x.model):as.length===asp.length&&asp.every(q=>as.includes(q))))v??=x}
  if(!v||typeof v.texture!=='string'){bad.push(name+' no variation');continue}
  const local=x=>M+'/'+x.replace(/^cobblemon:/,''),mf=v.model.replace(/^cobblemon:/,'')+'.json',tex=local(v.texture);
  const geo=ls(path.join(A,M,'bedrock/pokemon/models')).filter(x=>path.basename(x)===mf).map(x=>`${M}/bedrock/pokemon/models/${x}`)[0];
  if(!geo||!fs.existsSync(path.join(A,tex))){bad.push(name+' '+v.model+' '+v.texture);continue}
  // Own animation when the mod gives the forme a poser, otherwise the base Pokemon's
  const stem=(v.poser||'').replace(/^cobblemon:/,''),own=stem&&ls(path.join(A,M,'bedrock/pokemon/animations',d)).find(x=>path.basename(x)===stem+'.animation.json');
  const basePlan=plan.find(p=>p.id===Dex.species.get(s.baseSpecies).spriteid)||{};
  const r={id:s.spriteid,name:s.name,geo,tex,anim:own?`${M}/bedrock/pokemon/animations/${d}/${own}`:basePlan.anim,animName:basePlan.animName};
  if(own){const k=Object.keys(JSON.parse(fs.readFileSync(path.join(A,r.anim))).animations||{});r.animName=['battle_idle','ground_idle','air_battle_idle','air_idle','hover','idle','standing'].map(x=>k.find(y=>y.endsWith('.'+x))).find(Boolean)||k.find(y=>/idle/.test(y))}
  const i=plan.findIndex(p=>p.id===r.id);if(i<0)plan.push(r);else plan[i]=r;console.log(r.id,path.basename(geo),path.basename(tex),r.animName||'NO ANIM',v.poser||'')}
fs.writeFileSync(__dirname+'/plan.json',JSON.stringify(plan));console.log('plan',plan.length,'problems',bad);
