const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync('index.html','utf8'),tag='<script id="strux-v24-expansion">',start=h.indexOf(tag)+tag.length,code=h.slice(start,h.indexOf('</script>',start));new vm.Script(code);
const a=code.indexOf('const HeroPowers22='),b=code.indexOf('// END V22 hero powers',a),p=code.indexOf('function profile(){'),q=code.indexOf('\nfunction merchant(){',p);
assert.ok(a>=0&&b>a&&p>=0&&q>p);
const state={identity:{character:'kiavi',heroPowers:['kick'],name:'Jogador',picture:'data:image/png;base64,AA'},xp:250,avatar:'base',items:[],classic:['a'],records:{},coins:10,crystals:2};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const c={state,esc,PlayerNarrative18:{get:()=>state.identity.character?{id:state.identity.character,name:state.identity.character==='kiavi'?'Kiavi':'Rien'}:null},button:(label,action)=>'<button data-action="'+action+'">'+esc(label)+'</button>',tile:(label,desc,icon,action)=>'<button data-action="'+action+'">'+esc(label)+'</button>',stats:()=>'<div>STATS</div>',Museum:{showcase:()=>'<section>MUSEUM</section>'},level:()=>1+Math.floor(state.xp/100),title:()=> 'Explorador',shop:[],ico:()=>''};
vm.createContext(c);vm.runInContext(code.slice(a,b)+'\n'+code.slice(p,q)+'\nthis.render=profile;',c);

const {chromium}=require('playwright');
const styles=[...h.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].filter(m=>m[1].includes('.sx58-profile-hero')||m[1].includes('.v340-character-picker')||m[1].includes('.v26-')||m[1].includes('.v27-')||m[1].includes('.v23-power-symbol')||m[1].includes('.v19-hero-card')).map(m=>m[1]).join('\n');
const dataUri=id=>'data:image/jpeg;base64,'+fs.readFileSync('docs/assets/characters/'+id+'.jpg').toString('base64');
const body=html=>'<style>'+styles+'\n*{box-sizing:border-box}body{margin:0;background:#1c2921;color:#e9f0e7;font:15px system-ui}#sx24{position:relative!important;display:block!important;width:100%!important;max-width:100%!important;height:auto!important;max-height:none!important;margin:0!important;padding:12px!important;overflow:visible!important}</style><div id="sx24" data-quality="high">'+html.replace(/docs\/assets\/characters\/(kiavi|rien)\.jpg/g,(_,id)=>dataUri(id))+'</div>';
(async()=>{const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.setContent(body(c.render()));
 assert.equal(await page.locator('.v26-character-fold').evaluate(el=>el.open),false);
 assert.equal(await page.locator('.v26-profile-hero img').evaluate(el=>el.complete&&el.naturalWidth>0),true);
 assert.equal(await page.locator('.v26-milestone').count(),2);
 await page.locator('.v26-character-fold>summary').click();
 assert.equal(await page.locator('.v26-character-fold').evaluate(el=>el.open),true);
 assert.equal(await page.locator('[data-action="character:rien"]').isVisible(),true);
 assert.equal(await page.locator('#v340Identity').count(),1);
 for(const width of [390,820]){
  await page.setViewportSize({width,height:844});
  const overflow=await page.locator('.v26-profile-hero,.v26-milestones,.v26-milestone-grid,.v26-milestone').evaluateAll(nodes=>nodes.filter(n=>n.getBoundingClientRect().right>innerWidth+1||n.scrollWidth>n.clientWidth+2).map(n=>n.className));
  assert.deepEqual(overflow,[],'Profile overflow at '+width+': '+overflow.join(','));
 }
 state.identity.character='';await page.setContent(body(c.render()));assert.equal(await page.locator('.v26-character-fold').evaluate(el=>el.open),true);assert.equal(await page.locator('.v26-milestones').count(),0);
 await page.setContent(body('<div data-v27-rest="flexphase"><aside class="v350-boji-boss"><img src="'+dataUri('kiavi')+'" alt=""></aside></div>'));
 const img=page.locator('.v350-boji-boss img');
 assert.equal(await img.evaluate(el=>getComputedStyle(el).animationName),'v27-boj-rest');
 assert.equal(await img.evaluate(el=>getComputedStyle(el).animationIterationCount),'2');
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await img.evaluate(el=>getComputedStyle(el).animationName),'none');
 console.log('PASS: Chromium profile fixture at 390/820px, image, disclosure, no-selection state, finite motion and reduced-motion CSS.');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
