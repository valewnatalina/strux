'use strict';
const fs=require('node:fs'),zlib=require('node:zlib'),crypto=require('node:crypto'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),parts=JSON.parse(html.match(/const GAME_PARTS=(\[[^\n]+\]);/)[1]),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const bytes=Buffer.concat(parts.map(p=>{const b=fs.readFileSync(p.file);assert.equal(b.length,p.size);assert.equal(hash(b),p.sha);return b}));assert.equal(hash(bytes),html.match(/shaHex\(bytes\)!=='([a-f0-9]{64})'/)[1]);
const axial=zlib.gunzipSync(bytes).toString('utf8'),marker='const games={7:',i=axial.indexOf(marker)+marker.length;assert(i>=marker.length&&axial[i]==='"');let j=i+1;for(;j<axial.length&&axial[j]!=='"';j++){if(axial[j]==='\\')j++}const tor=JSON.parse(axial.slice(i,j+1)),ax=axial.slice(0,i)+axial.slice(j+1);
function literal(s,rx){const match=rx.exec(s);assert(match,'Literal ausente: '+rx);let a=match.index+match[0].length-1,stack=[],quote=null;for(let i=a;i<s.length;i++){const c=s[i];if(quote){if(c==='\\'){i++;continue}if(c===quote)quote=null;continue}if(c==='"'||c==="'"||c.charCodeAt(0)===96){quote=c;continue}if(c==='['||c==='{')stack.push(c);else if(c===']'||c==='}'){assert.equal(stack.pop(),c===']'?'[':'{');if(!stack.length){const data=vm.runInNewContext('('+s.slice(a,i+1)+')',Object.create(null),{timeout:500,contextCodeGeneration:{strings:false,wasm:false}});return JSON.parse(JSON.stringify(data))}}}throw Error('Literal não terminou: '+rx)}
const qa=literal(ax,/\bconst Q\s*=\s*\[(?=\s*\{\s*"id"\s*:\s*"q01")/),qe=literal(ax,/\bconst extraQs\s*=\s*\[/),qn=literal(ax,/\bconst newQuestions\s*=\s*\[(?=\s*\{\s*"id"\s*:\s*"q71")/),qt=literal(tor,/\bconst Q\s*=\s*\[(?=\s*\{\s*"id"\s*:\s*"t01")/);
const B=literal(ax,/\bconst B\s*=\s*\{/),Bextra=literal(ax,/\bconst Bextra\s*=\s*\{/);
const calc=Object.entries(B).flatMap(([k,v])=>[...v,...(Bextra[k]||[])].map((x,i)=>({id:k+'-'+i,question:x[0],opts:x[1],answer:x[2]})));
const records=[...qa,...qe,...qn].map(q=>({...q,ch:'5'})).concat(qt.map(q=>({...q,ch:'7',question:q.q,answer:q.opts?q.a:undefined,number:q.opts?undefined:q.a})),calc.map(q=>({...q,ch:'c'})));
assert.equal(qa.length+qe.length+qn.length,80);assert.equal(qt.length,90);assert.equal(calc.length,80);assert.equal(new Set(records.map(q=>q.ch+':'+q.id)).size,250);
const row=html.split('\n').find(l=>l.startsWith('const rows=[{"ch":"5"'));assert(row);const catalog=JSON.parse(row.slice(row.indexOf('['),row.lastIndexOf(']')+1));
const norm=x=>String(x??'').normalize('NFKC').replace(/[−–—]/g,'-').replace(/\s+/g,'').toLowerCase();
const num=x=>{let s=String(x).replace(/[−–—]/g,'-').replace(/^[\s≈~]+/,'');const m=s.match(/^[+-]?\d[\d ]*(?:[,.]\d+)?/);return m?Number(m[0].replace(/\s/g,'').replace(',','.')):NaN};
const stats={records:records.length,textExact:0,choices:0,choiceExact:0,numeric:0,numericWithinTol:0},issues=[],levelReport={};
for(const q of records){
 const r=catalog.find(x=>x.ch===q.ch&&x.id===q.id);if(!r){issues.push({id:q.id,issue:'catalog missing'});continue}
 if(norm(q.question)===norm(r.q))stats.textExact++;else issues.push({id:q.id,issue:'question text',actual:q.question,catalog:r.q});
 if(q.opts){stats.choices++;if(!Array.isArray(q.opts)||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.opts.length){issues.push({id:q.id,issue:'invalid answer index'});continue}if(new Set(q.opts.map(norm)).size!==q.opts.length)issues.push({id:q.id,issue:'duplicated alternative'});const actual=q.opts[q.answer];if(norm(actual)===norm(r.ans))stats.choiceExact++;else issues.push({id:q.id,issue:'option differs',actual,catalog:r.ans});}
 else{stats.numeric++;const v=num(r.ans),actual=q.number,tol=q.tol;if(!Number.isFinite(actual)||!Number.isFinite(tol)||tol<0)issues.push({id:q.id,issue:'numeric grading metadata',actual,tol});else if(Number.isFinite(v)&&Math.abs(v-actual)<=tol+1e-12)stats.numericWithinTol++;else issues.push({id:q.id,issue:'number differs',actual,tol,catalog:r.ans});}
 if(q.level){const k=q.ch+':'+q.level;(levelReport[k]??=[]).push(q.id)}
}
const clean=s=>s.replace(/[A-Za-z0-9+/=]{120,}/g,'[asset]').replace(/\s+/g,' ');
for(const [name,s] of [['ax',ax],['tor',tor]]){const snippets=[...s.matchAll(/\bQ\.filter\(/g)].map(m=>clean(s.slice(Math.max(0,m.index-55),m.index+140))).filter(t=>/level|region|phase|selected/i.test(t)).slice(0,16);console.log(name+' filtros de progressão: '+JSON.stringify(snippets));const grading=[...s.matchAll(/Math\.abs\([^;\n]{0,140}(?:q\.tol|q\.number|q\.a)[^;\n]{0,60}/g)].map(m=>clean(m[0]).slice(0,240)).slice(0,12);console.log(name+' tolerâncias locais: '+JSON.stringify(grading));}
console.log('CLASSIC_AUDIT '+JSON.stringify({stats,levelReport,issues}));
assert.equal(records.length,250);assert(!issues.some(x=>['invalid answer index','duplicated alternative','catalog missing','numeric grading metadata'].includes(x.issue)));
console.log('Inventário: 250 registros reais, índices e tolerâncias estruturalmente válidos. Divergências de conteúdo listadas separadamente; não representa teste do servidor.');
