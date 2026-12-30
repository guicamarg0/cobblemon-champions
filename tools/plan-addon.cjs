// Fills the gaps in plan.json with models from Mega Showdown and AllTheMons, read the way the game does:
// resolver files name the model, texture and poser of each forme, and the poser names the animation.
// node plan-addon.cjs   (each mod's assets/ folder must be linked as addons/<msd|atmx|atm>)
const fs=require('fs'),path=require('path');const {Dex}=require('/home/user/pokemon-showdown/dist/sim');
const A='/home/user/cobblemon-assets/blockbench/pokemon',MODS=['msd','atmx','atm'];
const plan=JSON.parse(fs.readFileSync(__dirname+'/plan.json')).filter(p=>!p.mod||p.keep),have=new Set(plan.map(p=>p.id)),bad=[];
const ls=(d,b='')=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?ls(d+'/'+e.name,b+e.name+'/'):[b+e.name]):[];
const read=f=>{try{return JSON.parse(fs.readFileSync(f))}catch{return null}};
const files={},vars={},posers={};
for(const m of MODS){files[m]={};posers[m]={};vars[m]={};const root=`${A}/addons/${m}`;
  for(const f of ls(root)){const b=path.basename(f);if(/\.(geo|animation)\.json$/.test(b))files[m][b]??=`addons/${m}/${f}`;
    if(/\/posers\//.test(f)&&b.endsWith('.json'))posers[m][b.slice(0,-5)]??=`${root}/${f}`;
    if(/\/resolvers\//.test(f)&&b.endsWith('.json')){const j=read(`${root}/${f}`);if(j)(vars[m][(j.species||'').replace(/.*:/,'')]??=[]).push([j.order||0,j.variations||[]])}}
  for(const k in vars[m])vars[m][k]=vars[m][k].sort((a,b)=>a[0]-b[0]).flatMap(x=>x[1])}
const baseFiles={};for(const f of ls(A).filter(f=>/^gen/.test(f)))if(/\.(geo|animation)\.json$|\.png$/.test(f))baseFiles[path.basename(f)]??=f;
const ASP={'Mega':['mega'],'Mega-X':['mega_x'],'Mega-Y':['mega_y'],'Mega-Z':['mega_z'],'M-Mega':['mega'],'F-Mega':['mega'],'Gmax':['gmax'],'Low-Key-Gmax':['gmax'],'Rapid-Strike-Gmax':['gmax','rapid_strike-style'],
 'Galar':['galarian'],'Galar-Zen':['galarian','zen-mode'],'Hisui':['hisuian'],'Primal':['primal'],'Origin':['origin-forme'],'Therian':['therian-forme'],'Sky':['sky-forme'],'Attack':['attack-forme'],'Defense':['defense-forme'],'Speed':['speed-forme'],
 'Sunny':['sunny-form'],'Rainy':['rainy-form'],'Snowy':['snowy-form'],'Black':['black-fusion'],'White':['white-fusion'],'Resolute':['resolute-form'],'Pirouette':['pirouette-forme'],'Douse':['water-drive'],'Shock':['electric-drive'],'Burn':['fire-drive'],'Chill':['ice-drive'],
 'Eternal':['flower-eternal'],'Blade':['blade-forme'],'10%':['10-percent'],'Complete':['complete-percent'],'Unbound':['unbound'],'Pom-Pom':['pom-pom-style'],"Pa'u":['pau-style'],'Sensu':['sensu-style'],'Busted':['busted-form'],
 'Dusk-Mane':['dusk-fusion'],'Dawn-Wings':['dawn-fusion'],'Ultra':['ultra-fusion'],'Original':['original-color'],'Gulping':['gulping-form'],'Gorging':['gorging-form'],'Crowned':['crowned'],'Eternamax':['eternamax'],'Rapid-Strike':['rapid_strike-style'],'Ice':['ice-rider'],'Shadow':['shadow-rider'],'Bloodmoon':['bloodmoon'],
 'Wellspring':['wellspring-mask'],'Hearthflame':['hearthflame-mask'],'Cornerstone':['cornerstone-mask'],'Teal-Tera':[],'Wellspring-Tera':['wellspring-mask'],'Hearthflame-Tera':['hearthflame-mask'],'Cornerstone-Tera':['cornerstone-mask'],'Terastal':['terastal-form'],'Stellar':['stellar-form'],
 'Cosplay':['cosplay'],'Rock-Star':['rock_star'],'Belle':['belle'],'Pop-Star':['pop_star'],'PhD':['phd'],'Libre':['libre'],'Bond':[]};
const IDLE=['battle_idle','ground_idle','air_battle_idle','air_idle','hover','idle','standing','water_idle','surfacewater_idle'];
for(const s of Dex.species.all()){
  if(s.num<=0||s.num>1025||['Custom','CAP'].includes(s.isNonstandard)||/Totem/.test(s.forme)||have.has(s.spriteid)||s.name.startsWith('Arceus-')||s.name==='Orbeetle-Gmax')continue; // its Gmax model renders empty
  const want=s.name==='Floette-Mega'?['flower-eternal','mega']:!s.forme||s.baseSpecies==='Silvally'?[]:ASP[s.forme];
  const sp=Dex.toID(s.baseSpecies);if(!want||s.forme==='Bond'){bad.push(s.name);continue}
  let r=null,why='no model';
  for(const m of MODS){const L=vars[m][sp];if(!L)continue;const key=want.slice().sort().join();
    if(!L.some(v=>(v.aspects||[]).slice().sort().join()===key&&(v.model||v.texture)))continue;
    const o={};for(const v of L)if((v.aspects||[]).every(a=>want.includes(a)))for(const k of['model','texture','poser'])if(v[k])o[k]=v[k];
    if(!o.model||!o.texture){why='incomplete '+m;continue}
    let t=typeof o.texture==='string'?o.texture:o.texture.frames[0];t=t.includes(':')?t:'cobblemon:'+t;const [ns,tp]=t.split(':');
    let tex=`addons/${m}/${ns}/${tp}`;if(!fs.existsSync(`${A}/${tex}`)&&baseFiles[path.basename(tp)])tex=baseFiles[path.basename(tp)];const gf=o.model.replace(/.*:/,'')+'.json',geo=files[m][gf]||baseFiles[gf];
    if(!geo||!fs.existsSync(`${A}/${tex}`)){why=`${m}: ${geo?t:gf} missing`;continue}
    // animation: the idle pose in the poser file, else the forme's or species' own file
    let anim,animName;const pf=o.poser&&posers[m][o.poser.replace(/.*:/,'')],src=pf?fs.readFileSync(pf,'utf8'):'';
    const refs=[...src.matchAll(/bedrock(?:_stateful)?\(\s*['"]([\w-]+)['"]\s*,\s*['"]([\w-]+)['"]/g)].map(x=>[x[1],x[2]]);
    const file=g=>files[m][g+'.animation.json']||baseFiles[g+'.animation.json'];
    const tryGroup=g=>{const f=file(g);if(!f)return;const ks=Object.keys(read(`${A}/${f}`)?.animations||{});const n=IDLE.map(i=>ks.find(k=>k.endsWith('.'+i))).find(Boolean)||ks.find(k=>/idle/.test(k))||ks.find(k=>k.endsWith('.pose'));if(n){anim=f;animName=n;return true}};
    for(const i of IDLE){const h=refs.find(x=>x[1]===i&&file(x[0]));if(h){const f=file(h[0]),k=Object.keys(read(`${A}/${f}`)?.animations||{}).find(k=>k.endsWith('.'+i));if(k){anim=f;animName=k;break}}}
    if(!anim)[...new Set([...refs.map(x=>x[0]),(o.poser||'').replace(/.*:/,''),gf.replace(/\.geo\.json$/,''),sp])].some(g=>g&&tryGroup(g));
    r={id:s.spriteid,name:s.name,geo,tex,anim,animName,mod:m};break}
  if(r){plan.push(r);have.add(r.id)}else bad.push(s.name+(why==='no model'?'':' ('+why+')'))}
fs.writeFileSync(__dirname+'/plan.json',JSON.stringify(plan));
const add=plan.filter(p=>p.mod);console.log('plan',plan.length,'added',add.length,MODS.map(m=>m+' '+add.filter(p=>p.mod===m).length).join(', '),'\nno animation:',add.filter(p=>!p.animName).map(p=>p.name).join(', '),'\nstill missing:',bad.join(', '));
