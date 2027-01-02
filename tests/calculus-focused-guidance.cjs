'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync('index.html','utf8');
const i=html.indexOf('const ClassicGuide=(()=>{'),a=html.indexOf('const rows=',i)+11,b=html.indexOf(';\n',a);
const rows=JSON.parse(html.slice(a,b));const pool=rows.filter(r=>r.ch==='c');
const start=html.indexOf('const focusedClassicMethods=',b),end=html.indexOf('\nfunction render(r,doc=D)',start);
assert.ok(start>b&&end>start);
const c={};vm.createContext(c);vm.runInContext(html.slice(start,end)+'\nthis.apply=focusedClassicMethod;this.methods=calculusMethods;',c);
const get=id=>pool.find(r=>r.id===id);
test('80 calculus records, 8 groups, stable unique IDs and 23 specific guides',()=>{
 assert.equal(pool.length,80);assert.equal(new Set(pool.map(r=>r.id)).size,80);assert.equal(Object.keys(c.methods).length,23);
 for(const k of Object.keys(c.methods)){const r=get(k);assert.ok(r,k);const v=c.apply(r);for(const f of ['id','ch','q','ans','why','context','ref'])assert.equal(v[f],r[f]);assert.ok(v.eq&&v.method&&v.check);}
 for(const r of rows)if(r.ch==='c'&&!c.methods[r.id])assert.equal(c.apply(r),r);
 assert.match(c.apply(rows.find(r=>r.ch==='5'&&r.id==='q35')).eq,/ΣFᵧ/);
});
const numeric={'fun-0':3*2,'fun-4':3**4,'fun-6':40-2*5,'der-1':5,'der-2':-3,'der-8':-4*2,'def-0':2**2/2,'def-1':2*(3-1),'def-2':3**2,'def-3':3*2**2/2,'def-4':(2**3-1)/3,'def-5':1-1/2,'def-6':(1-2**-3)/3,'def-8':.002*100-.001*100,'area-0':3*4,'area-1':6*4/2,'area-2':2*3-1*4,'area-3':(2+6)*3/2,'area-6':(-2+2)*4/2,'area-8':2**3,'area-9':(.001+.003)*200/2,'max-0':4/2,'max-1':6/2,'max-5':0,'max-7':4/2,'cond-3':9-2**2,'cond-6':.002*100,'cond-7':.02+.01*3,'cond-9':0};
for(const [id,expected] of Object.entries(numeric))test('independent reference '+id,()=>{
 const m=get(id).ans.replaceAll('−','-').replace(',','.').replace(/^x=/,'').match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?/);
 assert.ok(m);assert.ok(Math.abs(Number(m[1])/(m[2]?Number(m[2]):1)-expected)<1e-10);
});
test('domain and methods: quotient, indefinite integral, dimension, system and endpoints',()=>{
 assert.match(c.apply(get('der-6')).check,/x ≠ −2/);
 assert.match(c.apply(get('ind-8')).method,/constante arbitrária/);
 assert.match(c.apply(get('area-7')).check,/mm/);
 assert.match(c.apply(get('cond-8')).method,/substituição/);
 assert.doesNotMatch(c.apply(get('cond-8')).method,/Integr/);
 assert.match(c.apply(get('max-6')).check,/extremidades/);
 assert.match(c.apply(get('max-3')).check,/não existe/);
});
test('V24 cinematic cue and transactional common skill coexist in actual handler',()=>{
 const line=html.split('\n').find(l=>l.startsWith("dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.order"));
 assert.ok(line);assert.match(line,/HeroAV21\.play\(HeroCinematic24\.cue\(id\)\)/);
 assert.match(line,/r\.used=\[\.\.\.r\.used,id\];JourneyFlow\.capture\(\);if\(!save\(\)\)\{Object\.assign\(r,prior\)/);
});
