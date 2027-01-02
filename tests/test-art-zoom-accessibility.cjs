'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync(process.env.STRUX_HTML||process.argv[2]||'index.html','utf8');
const extract=(tag,id)=>{
 const opener='<'+tag+' id="'+id+'">';
 const start=html.indexOf(opener),end=html.indexOf('</'+tag+'>',start);
 if(start<0)return '';
 assert.ok(end>start&&html.indexOf(opener,start+opener.length)<0,'unique '+id);
 return html.slice(start+opener.length,end);
};
const code=extract('script','strux-v180-art-zoom');
const style=extract('style','strux-v180-art')+'\n'+extract('style','strux-v180-art-accessibility');
assert.ok(code);
function fixture(){
 let click,dialog,active,clones=[];
 const viewport={scrollTop:0,scrollLeft:0,replaceChildren(...children){this.children=children;}};
 const close={addEventListener(_,f){this.click=f;},focus(options){active=this;this.options=options;}};
 const document={addEventListener(_,f){click=f;},body:{append(d){dialog=d;}},createElement(tag){assert.equal(tag,'dialog');return {open:false,attrs:{},setAttribute(k,v){this.attrs[k]=v;},querySelector(s){return s==='.v180-art-viewport'?viewport:close;},addEventListener(_,f){this.onclose=f;},showModal(){this.open=true;},close(){this.open=false;this.onclose();}};}};
 vm.runInNewContext(code,{document});
 function button(){
  const clone={querySelectorAll(){return []}};
  const art={cloneNode(deep){assert.equal(deep,true);clones.push(clone);return clone;}};
  const b={isConnected:true,parentElement:{querySelector(){return art;}},focus(options){active=this;this.options=options}};
  return b;
 }
 function launch(b){
  const event={target:{closest(){return b;}},preventDefault(){this.prevented=true;},stopPropagation(){this.stopped=true;}};
  click(event);return event;
 }
 return {viewport,close,button,launch,clones,get dialog(){return dialog},get active(){return active}};
}
test('scroll viewport has an explicit tab stop, accessible name and matching hint',()=>{
 const h=fixture();h.launch(h.button());const markup=h.dialog.innerHTML;
 assert.match(markup,/<div class="v180-art-viewport"[^>]*tabindex="0"/);
 assert.match(markup,/role="region"/);assert.match(markup,/aria-label="[^"]+"/);
 assert.match(markup,/aria-describedby="v180ArtHint"/);
 assert.match(markup,/<p id="v180ArtHint">[^<]*setas do teclado/);
 assert.equal(h.dialog.attrs['aria-labelledby'],'v180ArtTitle');
});
test('viewport focus styling is scoped and close control has 44px targets',()=>{
 assert.match(style,/#v180ArtDialog \.v180-art-viewport:focus\{[^}]*outline-width:3px;outline-style:solid;outline-color:#b9ef73/);
 assert.match(style,/#v180ArtDialog \[data-v180-close\]\{[^}]*min-width:44px;min-height:44px/);
});
test('new art begins at top left even if prior scroll position persisted',()=>{
 const h=fixture(),first=h.button(),second=h.button();
 h.launch(first);h.viewport.scrollLeft=87;h.viewport.scrollTop=42;
 h.close.click();h.launch(second);
 assert.equal(h.viewport.scrollLeft,0);assert.equal(h.viewport.scrollTop,0);
 assert.deepEqual(h.viewport.children,[h.clones[1]]);
});
test('close receives focus without scroll and closing restores connected trigger',()=>{
 const h=fixture(),b=h.button();const e=h.launch(b);
 assert.equal(e.prevented,true);assert.equal(e.stopped,true);assert.equal(h.active,h.close);
 assert.equal(h.close.options?.preventScroll,true);
 h.close.click();assert.equal(h.active,b);assert.equal(b.options.preventScroll,true);
 assert.equal(h.viewport.children.length,0);
});
test('no action for a non-trigger click or absent artwork',()=>{
 const h=fixture();h.launch(null);assert.equal(h.dialog,undefined);
 h.launch({parentElement:{querySelector(){return null}}});assert.equal(h.dialog,undefined);assert.equal(h.clones.length,0);
});
if(process.env.STRUX_ART_ZOOM_FIXTURE){
 // Synthetic artwork; no source answers, data or endpoints are copied into fixture.
 const dst=process.env.STRUX_ART_ZOOM_FIXTURE;
 assert.ok(!/<\/(?:script|style)/i.test(code)&&!/<\/style/i.test(style));
 const script=`
 const btn=document.getElementById('zoomA'),next=document.getElementById('zoomB');
 const result=document.getElementById('result'),checks={};
 function open(button){button.click();return document.getElementById('v180ArtDialog')}
 async function run(){
  const dlg=open(btn),v=dlg.querySelector('.v180-art-viewport'),close=dlg.querySelector('[data-v180-close]');
  checks.modalName=dlg.open&&dlg.getAttribute('aria-labelledby')==='v180ArtTitle'&&!!document.getElementById('v180ArtTitle');
  checks.initialFocus=document.activeElement===close;
  checks.viewportSemantics=v.tabIndex===0&&v.getAttribute('role')==='region'&&!!v.getAttribute('aria-label')&&v.getAttribute('aria-describedby')==='v180ArtHint'&&document.getElementById('v180ArtHint').textContent.includes('teclado');
  v.focus();checks.viewportFocus=document.activeElement===v;
  const outline=getComputedStyle(v),focusRule=[...document.styleSheets].flatMap(sheet=>[...sheet.cssRules]).some(r=>r.selectorText==='#v180ArtDialog .v180-art-viewport:focus'&&r.style.outlineWidth==='3px'&&r.style.outlineStyle==='solid'&&r.style.outlineOffset==='-3px');checks.focusStyle=focusRule&&outline.outlineStyle==='solid'&&outline.outlineWidth==='3px'&&outline.outlineColor==='rgb(185, 239, 115)'&&outline.outlineOffset==='-3px';
  const box=close.getBoundingClientRect();checks.closeTarget=box.width>=44&&box.height>=44;
  const range=v.scrollWidth-v.clientWidth;
  checks.responsiveOverflow=innerWidth>600||range>100;
  v.scrollLeft=Math.min(90,range);checks.scrollReachable=range<=0||v.scrollLeft>0;
  await new Promise(resolve=>{dlg.addEventListener('close',resolve,{once:true});close.click()});
  checks.returnFocus=document.activeElement===btn;
  const dlg2=open(next),v2=dlg2.querySelector('.v180-art-viewport');
  checks.reset=v2.scrollLeft===0&&v2.scrollTop===0&&v2.querySelector('svg')!==next.parentElement.querySelector('svg')&&v2.querySelector('svg').getAttribute('aria-label')==='Segunda figura';
  result.textContent=JSON.stringify({checks,width:innerWidth,status:Object.values(checks).every(Boolean)?'ok':'fail'});
 }
 run().catch(e=>{result.textContent=JSON.stringify({status:'error',message:String(e)})});
 `;
 const doc='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';script-src \'unsafe-inline\';style-src \'unsafe-inline\';img-src data:"><style>'+style+'</style><section id="sx24"><div><svg viewBox="0 0 800 140" role="img" aria-label="Primeira figura"><rect x="10" y="10" width="780" height="120" /></svg><button type="button" id="zoomA" data-v180-zoom>Ampliar</button></div><div><svg viewBox="0 0 800 140" role="img" aria-label="Segunda figura"><rect x="10" y="10" width="780" height="120" /></svg><button type="button" id="zoomB" data-v180-zoom>Ampliar Segunda</button></div></section><pre id="result">PENDING</pre><script>'+code+'</script><script>'+script+'</script></html>';
 fs.writeFileSync(dst,doc);
}
