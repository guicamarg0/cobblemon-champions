import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
export const {chromium}=createRequire('/opt/')('playwright');
export const ASSETS='/home/user/cobblemon-assets/blockbench/pokemon';const here=import.meta.dirname;
export const serve=()=>new Promise(r=>{const s=http.createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=u.startsWith('/a/')?path.join(ASSETS,u.slice(3)):path.join(here,u);fs.readFile(f,(e,d)=>{if(e){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});a.end(d)})}).listen(0,()=>r([s,s.address().port]))});
