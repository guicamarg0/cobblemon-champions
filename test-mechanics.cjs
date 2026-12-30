// node test-mechanics.cjs <built server>: one mechanic per player per battle
const {Battle,Dex}=require(require('path').resolve(process.argv[2])+'/dist/sim');
const m=(species,moves,item='')=>({name:species,species,ability:Dex.species.get(species).abilities[0],item,moves,nature:'Hardy',evs:{hp:252},level:100,teraType:'Water'});
const team=()=>[m('Snorlax',['splash','bodyslam'],'Normalium Z'),m('Venusaur',['splash'],'Venusaurite'),m('Blissey',['splash'])];
const Z='move bodyslam zmove',MEGA='move splash mega',TERA='move splash terastallize';let bad=0;
const state=b=>{const r=[];for(const n of [1,2,3]){const p=b.p1.pokemon.find(x=>x.species.baseSpecies===['Snorlax','Venusaur','Blissey'][n-1]);
 if(b.p1.active[0]!==p)b.makeChoices('switch '+(b.p1.pokemon.indexOf(p)+1),'move splash');const q=b.p1.activeRequest.active[0];r.push(!!(q.canZMove||q.canMegaEvo||q.canTerastallize))}return r};
const check=(n,got,want)=>{const ok=JSON.stringify(got)===JSON.stringify(want);if(!ok)bad++;console.log(ok?'PASS':'FAIL',n,JSON.stringify(got))};
const start=()=>{const b=new Battle({formatid:'gen9nationaldexcobblemon',seed:[1,2,3,4]});b.setPlayer('p1',{name:'A',team:team()});b.setPlayer('p2',{name:'B',team:[m('Aggron',['splash']),m('Venusaur',['splash'],'Venusaurite')]});b.makeChoices('team 123','team 12');return b};
check('nothing used: Z, Mega and Tera all offered',state(start()),[true,true,true]);
for(const[n,i,c]of[['Z-Move',1,Z],['Mega',2,MEGA],['Tera',3,TERA]]){const b=start();if(i>1)b.makeChoices('switch '+i,'move splash');b.makeChoices(c,'move splash');
 const log=b.log.join('\n');check(n+' happened',[/\|-zpower\|/.test(log),/\|-mega\|/.test(log),/\|-terastallize\|/.test(log)],[i===1,i===2,i===3]);
 check('after '+n+': everything locked',state(b),[false,false,false]);check('  opponent unaffected',!!b.p2.activeRequest.active[0].canTerastallize,true);
 let refused=false;const blissey=b.p1.pokemon.findIndex(x=>x.species.baseSpecies==='Blissey')+1;if(blissey>1)b.makeChoices('switch '+blissey,'move splash');try{refused=!b.p1.choose(TERA)}catch{refused=true}check('  forced Tera refused',refused,true)}
console.log('failures',bad);process.exit(bad?1:0);
