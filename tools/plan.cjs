// Matches every Showdown species with a Cobblemon model, texture and animation. Writes plan.json.
const fs=require('fs'),path=require('path');const {Dex}=require('/home/user/pokemon-showdown/dist/sim');
const A='/home/user/cobblemon-assets/blockbench/pokemon';const dirs={};
for(const g of fs.readdirSync(A))if(/^gen\d/.test(g))for(const d of fs.readdirSync(path.join(A,g))){const m=/^(\d+)_(.+)$/.exec(d);if(m)(dirs[+m[1]]??=[]).push(g+'/'+d)}
const walk=(d,b=d)=>fs.readdirSync(path.join(A,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name,b):[d+'/'+e.name]);
const REG={Alola:'alolan',Galar:'galarian',Hisui:'hisuian',Paldea:'paldean'};
const WORDS=/(alola|galar|hisui|paldea|mega|gmax|gigantamax|primal|origin|therian|unbound|crowned|ultra|dusk|dawn|ash|cap|captain|detective|fluff|cosmetic|shiny|alpha|emissive|transparency|transparent|flame|glow|sleep|closed|christmas|halloween|saddle|valencian|lure|overlay|layer|eyes?)/;
const pick=(L,...tests)=>{for(const t of tests){const r=L.filter(t).sort((a,b)=>a.length-b.length)[0];if(r)return r}};
const plan=[],miss=[];
for(const s of Dex.species.all()){ if(s.num<=0||s.num>1025||['Custom','CAP'].includes(s.isNonstandard)||/Totem/.test(s.forme))continue;
  let r=null;
  for(const d of dirs[s.num]||[]){ const all=walk(d),n=path.basename(d).replace(/^\d+_/,''),bn=f=>path.basename(f).toLowerCase(),rel=f=>f.slice(d.length+1).toLowerCase();
    const geos=all.filter(f=>f.endsWith('.geo.json')),pngs=all.filter(f=>f.endsWith('.png')&&!/_(shiny|alpha|emissive|transparen\w*|glow)/i.test(f)),an=all.filter(f=>f.endsWith('.animation.json'));
    let geo,tex,anim;
    const isBase=!s.forme||s.baseForme&&s.name===s.baseSpecies;
    if(isBase){ const w=(s.baseForme||'').toLowerCase().replace(/[^a-z]+/g,'_');
      geo=pick(geos,f=>bn(f)===n+'.geo.json',f=>bn(f)===n+'_male.geo.json',f=>w&&rel(f).includes(w),f=>!WORDS.test(rel(f)),f=>/standard|normal|base/.test(rel(f)));
      tex=pick(pngs,f=>bn(f)===n+'.png',f=>bn(f)===n+'_male.png',f=>w&&rel(f).includes(w),f=>!WORDS.test(rel(f).replace(n,'')));
      anim=pick(an,f=>bn(f)===n+'.animation.json',f=>!WORDS.test(rel(f)),()=>true);
    } else { const w=(REG[s.forme.split('-')[0]]?[REG[s.forme.split('-')[0]],...s.forme.toLowerCase().split('-').slice(1)].join('_'):s.forme.toLowerCase().replace(/[^a-z0-9]+/g,'_'));
      const alt=s.forme==='F'?'female':w; const re=new RegExp('(^|[_/])'+alt+'([_./]|$)'); const strict=f=>re.test(rel(f))&&!(alt==='mega'&&/mega_[xyz]/.test(rel(f)));
      geo=pick(geos,f=>strict(f)&&!/female/.test(rel(f)),strict);tex=pick(pngs,f=>strict(f)&&!/female/.test(rel(f)),strict);
      if(tex&&!geo&&!s.isMega)geo=pick(geos,f=>bn(f)===n+'.geo.json',f=>bn(f)===n+'_male.geo.json');
      if(geo&&!tex)geo=null;
      anim=pick(an,strict,f=>bn(f)===n+'.animation.json',()=>true); }
    if(geo&&tex){r={id:s.spriteid,name:s.name,geo,tex,anim};if(anim){let j={};try{j=JSON.parse(fs.readFileSync(path.join(A,anim)))}catch{}
      const k=Object.keys(j.animations||{});r.animName=['battle_idle','ground_idle','air_battle_idle','air_idle','hover','idle','standing','water_idle','surfacewater_idle'].map(x=>k.find(y=>y.endsWith('.'+x))).find(Boolean)||k.find(y=>/idle/.test(y))}break}
  }
  if(r)plan.push(r);else miss.push(s.name) }
fs.writeFileSync(__dirname+'/plan.json',JSON.stringify(plan));
const rt=Dex.formats.getRuleTable(Dex.formats.get('gen9cobblemonchampions'));
const mb=miss.filter(n=>!Dex.species.get(n).forme);
console.log('planned',plan.length,'no animation',plan.filter(p=>!p.animName).length,'\nmissing base',mb.length,mb.join(', '),'\nmissing formes',miss.length-mb.length,miss.filter(n=>Dex.species.get(n).forme).join(', '));
