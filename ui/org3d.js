import {t,$,esc,fmt,save,kv,icon} from './common.js'
import {bar,block,select,button,jump,download,notice,show,logAttempt} from './orgKit.js'
import {loadStructure,conformer,inspect} from '../engine/molecules.js'
import {sketch} from './orgStructure.js'
const colors={C:'#444e70',H:'#dee6f8',N:'#316ae5',O:'#ed4e63',Cl:'#2db07d',F:'#22c6a9',Br:'#b65431',S:'#eeb635',P:'#ec8b39'}
const problems=[
 ['C[C@H](O)C(=O)O','S','OH > CO₂H > CH₃ > H. Look with H pointing away. The first three ligands read counterclockwise.|انظر مع توجيه الهيدروجين للخلف. الترتيب عكس عقارب الساعة.'],
 ['C[C@@H](O)C(=O)O','R','OH > CO₂H > CH₃ > H. The carboxyl carbon wins the tie because O,O,O outrank H,H,H. Read clockwise with H away.|يتفوق الكربوكسيل بسبب ذرات الأكسجين. الترتيب مع عقارب الساعة والهيدروجين للخلف.'],
 ['C/C=C/C','E','Each methyl outranks H on its own carbon. The two methyl groups lie on opposite sides of the π bond.|تتقدم كل مجموعة ميثيل على الهيدروجين وتقعان على جهتين متقابلتين.'],
 ['C/C=C\\C','Z','The methyl groups have higher priority than H and lie on the same side.|الميثيل أعلى أولوية من الهيدروجين وتقع المجموعتان على الجهة نفسها.'],
 ['C[C@@H](C(=O)O)N','S','NH₂ > CO₂H > CH₃ > H. Priority uses atomic number first. With H away the path is counterclockwise.|الأولوية بالعدد الذري أولًا. الترتيب عكس عقارب الساعة عند توجيه الهيدروجين للخلف.'],
 ['C[C@H](F)Cl','R','Cl > F > CH₃ > H. Read with H behind the center.|يُقرأ الترتيب مع وضع الهيدروجين خلف المركز.']
]
export {problems}
let cache
async function resources(){
 if(!cache)cache=$('resources')?.textContent||await fetch('vendor/resources.json').then(r=>r.text())
 return cache
}
export function mount3d(root,stereo,ctx){
 const opts=[['custom','My drawing|رسمي'],['C1CCCCC1','Cyclohexane'],['CCO','Ethanol'],['CC(=O)O','Ethanoic acid'],['c1ccccc1','Benzene'],['C[C@@H](O)C(=O)O','(R)-Lactic acid'],['C[C@H](O)C(=O)O','(S)-Lactic acid'],['CC(C)C','2-Methylpropane']]
 root.innerHTML=block(stereo?'Assign the configuration|حدّد التهيئة':'Ball-and-stick model|نموذج الكرات والعصي',`
 <div class="grid2">${stereo?'<div><h3 id="question3d"></h3><p>'+t('Use the atomic numbers to rank ligands. Rotate the model before answering.|رتّب البدائل حسب العدد الذري ودوّر النموذج قبل الإجابة.')+'</p></div>':select('viewMol','Model|الجزيء',opts,'custom')}
 ${bar(button('resetView','Reset|إعادة','outline','reset'),button('hydrogens','Hydrogens|الهيدروجين'),button('labels','Labels|الرموز'))}</div>
 <div id="scene" tabindex="0" dir="ltr" aria-label="Rotate with arrow keys or drag. Zoom with plus or minus."></div>
 <p id="modelError" role="alert"></p>
 <div class="spread"><label class="orgField">${t('Zoom|التكبير')} <input id="modelZoom" type="range" min="45" max="200" value="100"></label><span id="modelName"></span></div>
 <p class="note">${t('Drag or use arrow keys to rotate. Generated OpenChemLib conformer, one possible geometry. Unspecified stereocenters may be assigned arbitrarily. No measured distances or energies.|اسحب أو استخدم الأسهم للتدوير. تمثيل هندسي محتمل من المكتبة. قد يُعيّن التشكيل غير المحدد عشوائيًا. لا قياسات تجريبية.')}</p>
 ${stereo?'<div id="configs" class="orgbar"></div><div class="feedback" id="stereoMsg" aria-live="polite"></div>'+button('next3d','Next structure|البنية التالية','primary','arrow'):bar(button('save3d','Export 3D MOL|تصدير البنية'),button('draw3d','Open in editor|افتح في المحرر'),jump('stereo','Stereo challenge|تحدي الفراغية'))}`,'atom')
 let ax=.38,ay=.56,zoom=1,H=true,labels=stereo,scene=null,index=0,serial=0,text='',drag,frame
 const viewport=$('scene')
 function render(){
  if(!scene)return
  const atoms=scene.atoms,mean=[0,1,2].map(i=>atoms.reduce((a,b)=>a+b.xyz[i],0)/atoms.length)
  const points=atoms.map(({el,xyz},id)=>{
   const [x,y,z]=xyz.map((n,i)=>n-mean[i])
   const X=x*Math.cos(ay)+z*Math.sin(ay),Z=z*Math.cos(ay)-x*Math.sin(ay)
   return {id,el,x:X,y:-(y*Math.cos(ax)-Z*Math.sin(ax)),z:Z*Math.cos(ax)+y*Math.sin(ax)}
  })
  const scale=zoom*161/(.55+Math.max(...points.map(a=>Math.hypot(a.x,a.y,a.z))))
  const layers=[],gradients=new Set()
  const screen=(v,d)=>d+v*scale
  const visible=p=>H||p.el!=='H'
  for(const p of points.filter(visible)){
   const radius=scale*(p.el==='H'?.2:.33),x=screen(p.x,340),y=screen(p.y,191)
   gradients.add(p.el)
   layers.push([p.z+.09,`<circle cx="${x}" cy="${y}" r="${radius}" fill="url(#ball${p.el})"/><title>${p.el}</title>${labels?`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${Math.min(18,radius*1.2)}" fill="${p.el==='H'?'#222':'white'}">${p.el}</text>`:''}`])
  }
  for(const [i,j,n] of scene.bonds){
   const a=points[i],b=points[j]
   if(!visible(a)||!visible(b))continue
   const theta=Math.atan2(b.y-a.y,b.x-a.x)
   for(let k=0;k<n;k++)for(let u=0;u<10;u++){
    const offset=(k-(n-1)/2)*.18,x=t=>screen(a.x+(b.x-a.x)*t+offset*Math.sin(theta),340),y=t=>screen(a.y+(b.y-a.y)*t-offset*Math.cos(theta),191)
    const d=u/10,e=(u+1)/10
    layers.push([a.z+(b.z-a.z)*(d+.05)-.1,`<path d="M${x(d)} ${y(d)}L${x(e)} ${y(e)}" stroke="${u<5?'#969fbc':'#8996b7'}" stroke-width="${scale*(n===1?.15:.092)}" stroke-linecap="round"/>`])
   }
  }
  viewport.innerHTML=`<svg viewBox="0 0 680 382"><defs>${[...gradients].map(e=>`<radialGradient id="ball${e}" cx=".32" cy=".24" r=".78"><stop stop-color="#fff"/><stop offset=".34" stop-color="${colors[e]||'#a489ec'}"/><stop offset=".8" stop-color="${colors[e]||'#a489ec'}"/><stop offset="1" stop-color="#363155"/></radialGradient>`).join('')}</defs>${layers.sort((a,b)=>a[0]-b[0]).map(l=>l[1]).join('')}</svg>`
 }
 const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}
 viewport.onpointerdown=e=>{drag=[e.clientX,e.clientY];viewport.setPointerCapture(e.pointerId)}
 viewport.onpointermove=e=>{if(drag){ay+=(e.clientX-drag[0])*.014;ax+=(e.clientY-drag[1])*.014;drag=[e.clientX,e.clientY];schedule()}}
 viewport.onpointerup=viewport.onpointercancel=()=>{drag=null}
 viewport.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();ay+=(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*.16;ax+=(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)*.16;schedule()}else if(['+','-'].includes(e.key)){$('modelZoom').value=zoom*100+(e.key==='+'?10:-10);$('modelZoom').oninput()}}
 $('modelZoom').oninput=()=>{zoom=+$('modelZoom').value/100;schedule()}
 $('resetView').onclick=()=>{zoom=1;ax=.38;ay=.56;$('modelZoom').value=100;schedule()}
 $('hydrogens').onclick=()=>{H=!H;schedule()};$('labels').onclick=()=>{labels=!labels;schedule()}
 async function load(){
  const n=++serial
  scene=null;viewport.innerHTML='';notice('','modelError')
  try{
   text=stereo?problems[index][0]:$('viewMol').value==='custom'?sketch():$('viewMol').value
   const m=await loadStructure(text),data=await resources()
   if(!ctx.alive()||serial!==n)return
   scene=conformer(m,data)
   const a=inspect(m)
   $('modelName').textContent=stereo?a.formula:(a.entry?.name||a.formula)
   if(stereo){
    const [,answer,why]=problems[index]
    if(!a.stereo.some(s=>s.endsWith(answer)))throw Error('Stereo assignment differs from reference.')
    const options='RS'.includes(answer)?['R','S']:['E','Z']
    $('question3d').textContent=(index+1)+' / '+problems.length+' · '+options.join(' or ')+'?'
    show('configs',options.map(x=>button('pick'+x,x)).join(''));notice('','stereoMsg')
    $('next3d').disabled=true
    options.forEach(x=>$('pick'+x).onclick=()=>{
     const ok=x===answer
     logAttempt('Stereochemistry','3d'+index,ok)
     show('stereoMsg',`<b>${t(ok?'Correct|صحيح':'Recheck the orientation|راجع الاتجاه')} · ${answer}</b><p>${t(why)}</p>`)
     $('next3d').disabled=false
     options.forEach(u=>$('pick'+u).disabled=true)
    })
   }
   render()
  }catch(e){if(ctx.alive())notice(e.message,'modelError')}
 }
 if(stereo)$('next3d').onclick=()=>{index=(index+1)%problems.length;H=true;load()}
 else{
  $('viewMol').onchange=load
  $('save3d').onclick=()=>{if(scene)download(scene.mol,'model-3d.mol')}
  $('draw3d').onclick=async()=>{if(scene){save('drawing',(await loadStructure(text)).toIsomericSmiles());location.hash='draw'}}
 }
 load()
 return ()=>cancelAnimationFrame(frame)
}
