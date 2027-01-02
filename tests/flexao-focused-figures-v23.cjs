'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const a=html.indexOf('const figure=(a,id)=>{');
const b=html.indexOf('\n  };',a);
assert.ok(a>=0&&b>a,'figure entry point found');
const helper=html.lastIndexOf('function focusedFlexDiagram(',a);
const prefix=helper>=0?html.slice(helper,a):'';
let calls=[];
const ctx={window:{__struxV200Art:id=>{calls.push(id);return 'original:'+id}}};
vm.createContext(ctx);
vm.runInContext(prefix+html.slice(a,b+5)+'\nthis.figure=figure;',ctx);
const diagram=id=>ctx.figure({},id);
test('F05 mostra apenas o estado anterior à deformação',()=>{
 calls=[]; const svg=diagram('F05');
 assert.match(svg,/<svg[^>]*class="v180-flex-figure[^"]*"[^>]*role="img"/);
 assert.match(svg,/Antes da deformação/);
 assert.match(svg,/Seções transversais iniciais/);
 assert.doesNotMatch(svg,/após a deformação|permanecem planas|resposta/i);
 assert.deepEqual(calls,[],'não reutiliza arte com informação adicional');
});
test('F26 apresenta geometria sem indicar eixo neutro',()=>{
 calls=[]; const svg=diagram('F26');
 assert.match(svg,/<svg[^>]*role="img"/);
 assert.match(svg,/Faces idênticas/);
 assert.match(svg,/Núcleo centrado/);
 assert.match(svg,/Sem escala/);
 assert.doesNotMatch(svg,/eixo neutro|linha neutra|gabarito|resposta/i);
 assert.deepEqual(calls,[]);
});
test('outras 88 questões conservam caminho de arte original',()=>{
 calls=[]; const ids=Array.from({length:90},(_,i)=>'F'+String(i+1).padStart(2,'0')).filter(id=>!['F05','F26'].includes(id));
 for(const id of ids)assert.equal(diagram(id),'original:'+id);
 assert.deepEqual(calls,ids);
});
test('identificadores desconhecidos não criam figuras novas',()=>{
 calls=[];assert.equal(diagram('unknown'),'original:unknown');assert.deepEqual(calls,['unknown']);
});
