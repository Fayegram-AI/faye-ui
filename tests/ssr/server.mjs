import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { createElement } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { Document } from './dist/server/app.mjs';
const directory=path.join(import.meta.dirname,'dist/client');
const assets=JSON.parse(await fs.readFile(path.join(directory,'assets.json'),'utf8'));
const port = 4174;
const diagnostics={active:0,aborted:0,completed:0};
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url??'/','http://localhost');
 if(url.pathname==='/__fixture__/resources'){res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(diagnostics));return;}
 if(url.pathname==='/favicon.svg'||url.pathname==='/favicon.ico'){
  try{const icon=await fs.readFile(path.join(import.meta.dirname,'public/favicon.svg'));res.writeHead(200,{'Content-Type':'image/svg+xml','Cache-Control':'public,max-age=3600'}).end(icon);}catch(error){console.error(error);res.writeHead(500).end();}return;
 }
 if(url.pathname.startsWith('/assets/')){
  const relative=url.pathname.slice('/assets/'.length);const target=path.resolve(directory,relative);
  if(!target.startsWith(directory+path.sep)){res.writeHead(403).end();return;}
  try{const data=await fs.readFile(target);res.setHeader('Content-Type',target.endsWith('.css')?'text/css':target.endsWith('.js')?'text/javascript':'application/octet-stream');res.setHeader('Cache-Control','public,max-age=31536000,immutable');res.end(data);}catch{res.writeHead(404).end();}return;
 }
 if(url.pathname!=='/'){res.writeHead(404).end();return;}
 const nonce=randomBytes(18).toString('base64');const scheme=url.searchParams.get('scheme')==='dark'?'dark':'light';
 const state={scheme,nonce,styles:assets.css.map(file=>'/assets/'+file)};
 // Each request can cancel its own pending resource.
 diagnostics.active++;
 let ready=false;let release;const pending=new Promise(resolve=>{release=resolve;});
 // The disconnect fixture needs a pending boundary even if delivery of the shell
 // takes longer than the usual delay. The request timeout still bounds its lifetime.
 const hold = req.headers['x-fixture-stream'] === 'hold';
 const delay = hold ? undefined : setTimeout(() => { ready = true; release(); }, 80);
 const resource={read(){if(!ready)throw pending;return 'Stream complete.';}};
 let failed=false;let aborted=false;
 const stream=renderToPipeableStream(createElement(Document,{state,resource}),{
  identifierPrefix:'faye-ui-ssr-',nonce,bootstrapModules:['/assets/'+assets.entry],
  onShellReady(){res.statusCode=failed?500:200;res.setHeader('Content-Type','text/html;charset=utf-8');res.setHeader('Cache-Control','no-store');res.setHeader('Content-Security-Policy',`default-src 'self'; script-src 'nonce-${nonce}' 'strict-dynamic'; style-src-elem 'self' 'nonce-${nonce}'; style-src-attr 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`);stream.pipe(res);},
  onShellError(error){console.error(error);res.writeHead(500,{'Content-Type':'text/plain'}).end('Unable to render fixture');},
  onError(error){failed=true;if(!aborted)console.error(error);},
 });
 const timeout=setTimeout(()=>{aborted=true;stream.abort();},10000);
 let cleaned=false;
 const cleanup=()=>{if(cleaned)return;cleaned=true;clearTimeout(timeout);clearTimeout(delay);ready=true;release();diagnostics.active--;aborted?diagnostics.aborted++:diagnostics.completed++;};
 res.on('finish',cleanup);res.on('close',()=>{if(!res.writableFinished){aborted=true;stream.abort();}cleanup();});
});
server.listen(port,'127.0.0.1',()=>console.log(`Faye UI SSR fixture: http://127.0.0.1:${port}`));
