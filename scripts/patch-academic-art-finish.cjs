'use strict';
const fs=require('node:fs');
function finishArt(html){
 const a=html.indexOf("  const figure=(a,id)=>{\n   const image=window.__struxV200Art(id);"),b=html.indexOf("  return Object.freeze({figure});",a);
 if(a<0||b<a)throw Error("Renderizador de Flexão não encontrado");let art=html.slice(a,b);
 const c=(from,to)=>{const i=art.indexOf(from);if(i<0||art.indexOf(from,i+from.length)>=0)throw Error("Âncora incompatível: "+from.slice(0,100));art=art.slice(0,i)+to+art.slice(i+from.length)};
 const target=JSON.parse(art.match(/if\(image&&!([^\n]+)\.includes\(id\)\)return image;/)[1]);
 const additional=["F03","F21","F22","F26","F51","F52","F53","F54","F57","F58","F59","F60","F63","F64","F89","F90"];
 const all=[...new Set([...target,...additional])].sort();
 c("if(image&&!"+JSON.stringify(target)+".includes(id))return image;","if(image&&!"+JSON.stringify(all)+".includes(id))return image;");
 c("cx=['F02','F04','F16','F18','F19','F20'].includes(id)?380:285","cx=['F02','F04','F16','F18','F19','F20','F26','F51','F52','F53','F54','F57','F58','F59','F60'].includes(id)?380:285");
 c("if(140-yy>=12)g+=load(X+i*555/12,yy,140,1.6)","if(140-yy>=12&&(!a.P||Math.abs(X+i*555/12-x(a.a))>18))g+=load(X+i*555/12,yy,140,1.6)");
 c("g+=tx(380,58,`${a.tri||a.ramp?'w máx.':'w'} = ${fmt(a.tri||a.ramp||a.w)} kN/m`","g+=tx(a.P?(x(a.a)<380?520:230):380,58,`${a.tri||a.ramp?'w máx.':'w'} = ${fmt(a.tri||a.ramp||a.w)} kN/m`");
 c("if(a.radius){g+=label('Curvatura do eixo neutro · sem escala');","if(a.radius||['F21','F22','F63','F64'].includes(id)){g+=label('Curvatura do eixo neutro · sem escala');");
 c('<path d="M557 153L563 143M578 165L584 155" stroke="${C.line}"/><path d="M560 148L581 160" stroke="${C.line}"/>`+tx(446,135,\'ρ\',\'middle\',20,C.gold)+tx(596,161,\'h\',\'start\',17,C.muted);','`+tx(446,135,\'ρ\',\'middle\',20,C.gold);if(a.h)g+=`<path d="M557 153L563 143M578 165L584 155M560 148L581 160" stroke="${C.line}"/>`+tx(596,161,\'h\',\'start\',17,C.muted);');
 c("g+=tx(380,a.radius?309:265,notes.join","g+=tx(380,a.radius||['F21','F22','F63','F64'].includes(id)?309:265,notes.join");
 new Function(art);return html.slice(0,a)+art+html.slice(b);
}
if(require.main===module){const path=process.argv[2]||'index.html';const out=finishArt(fs.readFileSync(path,'utf8'));if(!process.argv.includes('--check'))fs.writeFileSync(path,out);console.log('Revisão complementar das figuras validada');}
module.exports=finishArt;
