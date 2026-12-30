// Applies the Cobblemon layer to a built Showdown client: node install.mjs <client/play.pokemonshowdown.com>
import fs from 'fs';import path from 'path';const P=process.argv[2],H=import.meta.dirname;
fs.cpSync(H+'/cobblemon',P+'/cobblemon',{recursive:true});fs.cpSync(H+'/sprites',P+'/cobblemon/sprites',{recursive:true,filter:f=>!f.includes('.icons')});
fs.writeFileSync(P+'/cobblemon/sprites.js','window.CobblemonSprites='+fs.readFileSync(H+'/sprites/index.json','utf8')+';');
let h=fs.readFileSync(P+'/testclient-new.html','utf8');const rep=(a,b)=>{if(!h.includes(a))throw Error('anchor not found: '+a);h=h.replace(a,b)};
rep('<title>Showdown!</title>','<title>Cobblemon Champions</title>');
h=h.replace('href="favicon.ico"','href="cobblemon/logo.svg"').replace('https://play.pokemonshowdown.com/iconbeta.png','cobblemon/logo.svg');
rep('linkStyle("style/font-awesome.css");','linkStyle("style/font-awesome.css");\n\t\tlinkStyle("cobblemon/cobblemon.css");');
h=h.replace(/<h4>Test client<\/h4>[\s\S]*?<\/p><p>&mdash;[\s\S]*?<\/p>/,'<h4>Regras da tier</h4><p>Pelo menos <strong>1 inicial</strong>. No máximo <strong>1 lendário, mítico ou Ultra Beast</strong>. Restritos do VGC e Arceus banidos.</p><p>Na partida, cada jogador usa <strong>só uma mecânica</strong>: Mega, Z-Move ou Terastal. O time pode levar todas.</p><p><small>Modelos: equipe do <a href="https://cobblemon.com" target="_blank">Cobblemon</a>, <a href="https://creativecommons.org/licenses/by-nc/3.0/" target="_blank">CC BY-NC 3.0</a>, <a href="https://modrinth.com/mod/cobblemon-mega-showdown" target="_blank">Mega Showdown</a> e <a href="https://modrinth.com/mod/allthemons" target="_blank">AllTheMons</a>, usados com permissão e convertidos em imagens (<a href="https://github.com/guicamarg0/cobblemon-champions/blob/main/sprites/CREDITS.md" target="_blank">créditos de cada artista</a>). Cliente: Pokémon Showdown, AGPLv3. Projeto de fãs, sem fins comerciais e sem vínculo com eles.</small></p>');
rep('\t\tConfig.testclient = true;','\t\tConfig.testclient = true;\n\t\tConfig.cobblemonGuestNames = true;\n\t\tConfig.defaultserver = {id: "cobblemon", host: "cobblemon-champions-server.onrender.com", port: 443, httpport: 443, altport: 443};\n\t\tif (/^(localhost|127\\.)/.test(location.hostname)) Config.defaultserver = {id: "cobblemon", host: "localhost", port: 8000, httpport: 8000, altport: 8000};');
rep('<script src="js/battle-teams.js"></script>','<script src="cobblemon/sprites.js"></script>\n\t<script src="cobblemon/cobblemon.js"></script>\n\t<script src="js/battle-teams.js"></script>');
rep('<script src="js/client-main.js"></script>','<script src="js/client-main.js"></script>\n\t<script>if (Config.defaultserver.host === "localhost") PS.server.protocol = "http";</script>');
rep('<script src="js/battle-searchresults.js?"></script>','<script>CobblemonInit();</script>\n\t<script src="js/battle-searchresults.js?"></script>');
// Preselect our tier instead of Random Battle
const M=P+'/js/panel-mainmenu.js',js=fs.readFileSync(M,'utf8'),R=/"gen"\s*\+\s*Dex\.gen\s*\+\s*"randombattle"/;
if(R.test(js))fs.writeFileSync(M,js.replace(R,'"gen9nationaldexcobblemon"'));else if(!js.includes('"gen9nationaldexcobblemon"'))throw Error('default format not found');
fs.writeFileSync(P+'/index.html',h);console.log('ok',P+'/index.html');
