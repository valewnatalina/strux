'use strict';
// Exercise the real loader and its transformation pipeline in a restricted VM.
// Only local immutable binary bytes are served by a deterministic fetch fixture.
// Does not execute scripts in the resulting HTML, open a browser, or contact Supabase.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
const root=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]||'.');
const source=fs.readFileSync(path.join(root,'index.html'),'utf8').split('\n');
function pos(p){const hits=source.map((s,i)=>s.startsWith(p)?i:-1).filter(i=>i>=0);assert.equal(hits.length,1,'source anchor '+p);return hits[0]}
const span=(a,b)=>source.slice(pos(a),pos(b)).join('\n');
function block(prefix,end){const start=pos(prefix),stop=source.findIndex((s,i)=>i>start&&s===end);assert(stop>start,prefix);return source.slice(start,stop+1).join('\n')}
// V190+ defines the library in a separate script; extract the real function, not a stub.
const library=source.some(s=>s.startsWith('function struxV190Library(){'))?[block('function struxV190Library(){','}')]:[];
const code=[span('function struxSupremeCollection(){','// Eri V16:'),span('function eriReplaceOnce(','function loadGameHtml(){'),block('function loadGameHtml(){','}'),block('window.struxV32Apply=function(html){','};'),source[pos('window.struxV49Apply=function(html)')],...library].join('\n');
function fixture(mode){
  const calls=[],diagnostics=[],payload={textContent:'placeholder'};
  const context=vm.createContext({URL,Blob,Response,DecompressionStream,AbortController,crypto:webcrypto,setTimeout,clearTimeout,location:{protocol:'http:'},document:{baseURI:'http://127.0.0.1/strux/'},current:'account', $:id=>id==='gamePayload'?payload:{textContent:''},struxSleep:()=>Promise.resolve(),diagnostic:()=>diagnostics.push('retry')});
  context.window=context;
  context.fetch=async (url,options)=>{
    const u=new URL(url); const file=path.basename(u.pathname);
    assert.match(file,/^jogo-[a-z0-9-]+\.bin$/);
    assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');
    const n=calls.filter(c=>c.file===file).length;
    calls.push({file,origin:u.origin,cache:options.cache});
    // Never contact any URL. Even the configured public mirror is simulated.
    assert.ok(['http://127.0.0.1','https://raw.githubusercontent.com'].includes(u.origin),'unexpected URL');
    if(file==='jogo-v6-01.bin'&&mode==='fail')return new Response(null,{status:503});
    if(file==='jogo-v6-01.bin'&&mode==='retry'&&n===0)return new Response(null,{status:503});
    let bytes=fs.readFileSync(path.join(root,file));
    if(file==='jogo-v6-01.bin'&&mode==='corrupt'&&n===0){bytes=Buffer.from(bytes);bytes[0]^=1;}
    return new Response(bytes);
  };
  vm.runInContext("let gameHtml=null;\n"+code+"\nglobalThis.launch=()=>loadGameHtml();globalThis.cached=()=>gameHtml;globalThis.partsHeld=()=>verifiedGameParts.size;",context,{timeout:5000});
  return {context,calls,payload,diagnostics,recover(){mode="normal"}};
}
function nested(html){
 const marker='const games={7:',start=html.indexOf(marker)+marker.length;
 assert(start>=marker.length&&html[start]==='"','nested Torção document missing');
 let end=start+1;while(end<html.length&&html[end]!=='"'){if(html[end]==='\\')end++;end++}
 assert(end<html.length,'unterminated nested Torção');return JSON.parse(html.slice(start,end+1));
}
async function main(){
 const baseline=fixture('normal');let p=baseline.context.launch();assert.equal(p,baseline.context.launch(),'concurrent load must share promise');
 let html=await p;assert.equal(baseline.calls.length,4);assert.equal(baseline.context.partsHeld(),0);assert.equal(baseline.payload.textContent,'');assert.equal(await baseline.context.launch(),html);assert.equal(baseline.calls.length,4);
 const inner=nested(html);if(library.length){for(const document of [html,inner])assert.equal((document.match(/id="strux-v190-library"/g)||[]).length,1,'library must be injected exactly once per chapter');}assert.ok(inner.startsWith('<!doctype html>')||inner.startsWith('<html')||inner.startsWith('<!DOCTYPE html>'),'nested HTML envelope');
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'transformed.html'),html);fs.writeFileSync(path.join(out,'torsion.html'),inner);
 const baseHash=require('node:crypto').createHash('sha256').update(html).digest('hex');
 html=null;
 for(const mode of ['retry','corrupt']){
   const f=fixture(mode),result=await f.context.launch();
   assert.equal(require('node:crypto').createHash('sha256').update(result).digest('hex'),baseHash,'recovered artifact differs');
   assert.equal(f.calls.length,5);assert.equal(f.diagnostics.length,1);assert.equal(f.context.partsHeld(),0);
   assert.deepEqual(f.calls.filter(c=>c.file==='jogo-v6-01.bin').map(c=>c.cache),['force-cache','reload']);
 }
 const fail=fixture('fail');let rejected=false;try{await fail.context.launch()}catch(e){rejected=true;}
 assert.ok(rejected,'permanent failure must reject');assert.equal(fail.context.cached(),null);assert.equal(fail.calls.filter(c=>c.file==='jogo-v6-01.bin').length,3);assert.equal(fail.calls.length,6);assert.equal(fail.context.partsHeld(),3);fail.recover();const recovered=await fail.context.launch();assert.equal(require('node:crypto').createHash('sha256').update(recovered).digest('hex'),baseHash,'retry after failure changed artifact');assert.equal(fail.calls.length,7);assert.equal(fail.context.partsHeld(),0);
 console.log(JSON.stringify({scenarios:5,parts:4,normal_requests:4,retry_requests:5,corrupt_requests:5,permanent_failure_requests:6,recovery_total_requests:7,transformed_bytes:fs.statSync(path.join(out,'transformed.html')).size,nested_bytes:fs.statSync(path.join(out,'torsion.html')).size}));
}
main().catch(e=>{console.error('Transform check failed: '+(e.name==='AssertionError'?String(e.message).slice(0,180):e.name));process.exitCode=1});
