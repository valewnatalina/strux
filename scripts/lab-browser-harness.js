// Fixture seams: synthetic local art, settings/sound sink, deterministic frame
// scheduling. Real browser elements, lab renderer, solver, setup and click action.
const D = document, dlg = {open:true}, view = D.getElementById('sxView');
const state={settings:{motion:true,quality:'high'}};
let screen='flexlab',frame=0,bojiShotEpoch=0,labUpdate=()=>{},tick=0,sequence=0;
const pending=new Map(),audio=[];
function requestAnimationFrame(fn){const id=++sequence;pending.set(id,fn);return id}
function cancelAnimationFrame(id){pending.delete(id)}
function flushFrames(){for(let i=0;pending.size&&i<100;i++){const jobs=[...pending];pending.clear();tick+=16;for(const [,fn] of jobs)fn(tick)}if(pending.size)throw Error('Frame drain did not converge')}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(label,action)=>'<button type="button" data-action="'+esc(action)+'">'+esc(label)+'</button>';
const blankPose='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3"/></svg>');
const BojiArt={src:()=>blankPose,alt:pose=>'Pose sintética '+pose};
