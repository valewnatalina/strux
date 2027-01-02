'use strict';
const fs=require('node:fs'),zlib=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),parts=JSON.parse(html.match(/const GAME_PARTS=(\[[^\n]+\]);/)[1]),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const blobs=parts.map(p=>{const b=fs.readFileSync(p.file);assert.equal(b.length,p.size);assert.equal(hash(b),p.sha);return b});
const packed=Buffer.concat(blobs);assert.equal(hash(packed),html.match(/shaHex\(bytes\)!=='([a-f0-9]{64})'/)[1]);
const axial=zlib.gunzipSync(packed).toString('utf8'),marker='const games={7:',i=axial.indexOf(marker)+marker.length;assert(i>=marker.length&&axial[i]==='"');let j=i+1;for(;j<axial.length&&axial[j]!=='"';j++){if(axial[j]==='\\')j++}const tor=JSON.parse(axial.slice(i,j+1)),ax=axial.slice(0,i)+axial.slice(j+1);
const clean=s=>s.replace(/[A-Za-z0-9+/=]{120,}/g,'[asset]').replace(/\s+/g,' ').slice(0,800);
function scan(s,name,ids){
 const records={};for(const id of ids){const pattern=new RegExp('(["\\\'])'+id+'\\1','g'),matches=[...s.matchAll(pattern)];records[id]=matches.map(m=>({offset:m.index,context:clean(s.slice(Math.max(0,m.index-75),m.index+500))})).slice(0,3)}
 console.log(name+' excerpts '+JSON.stringify(records));
 const declarations=[...s.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\[/g)].map(m=>({name:m[1],offset:m.index,sample:clean(s.slice(m.index,m.index+160))})).filter(m=>/q01|t01|quest|bank|sisi|level|stage|mission|phase|group|unit|block|region/i.test(m.name+' '+m.sample)).slice(0,40);
 console.log(name+' declarations '+JSON.stringify(declarations));
}
scan(ax,'axial',['q01','q11','q63','q70','q71','q80','fun','ind','area']);
scan(tor,'torsion',['t01','t59','t60','t90']);
console.log('Packed bank integrity: '+parts.length+' assets; verified complete SHA-256. Diagnostic extracts only; no runtime grading verification yet.');
