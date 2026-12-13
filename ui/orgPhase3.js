import {t,ar,$,esc,fmt,save,read,kv} from './common.js'
import {block,button,bar,select,input,jump,show,tags,logAttempt} from './orgKit.js'
import {named} from '../data/named.js'
import {groups,edges,reagents,routes} from '../data/transform.js'
import {models,preset,labelFor} from '../engine/carbon.js'
const openModel=i=>{save('carbonPreset',preset(i));location.hash='organicLab'}
const all=['','All|الكل'], indexed=a=>a.map((r,i)=>[i,r])
const example={6:19,16:18,167:7}
const degree=r=>[6,14,15,16,90,167].includes(+r.id.slice(5))?1:['Pericyclic','Cross-coupling','Rearrangement','Ring formation'].includes(r.family)?3:2
const levels=['','Core|أساسي','Advanced|متقدم','Extension|توسع']
function names(root){
 root.innerHTML=block('Reaction index|فهرس التفاعلات',bar(input('rxSearch','Name, group or mechanism|الاسم أو المجموعة أو الآلية','','search'),select('rxFamily','Family|العائلة',[all,...new Set(named.map(r=>r.family))],''),select('rxLevel','Study level|المستوى',[all,...indexed(levels).slice(1)],''))+
 '<div class="studySplit"><div id="rxList" class="picklist"></div><article id="rxCard"></article></div>'+
 '<p class="hint">Names and IDs · <a href="https://github.com/rsc-ontologies/rxno">RSC RXNO</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · '+t('Original study notes. Schemes omit coproducts and include variants.|ملخصات تعليمية تشمل تنويعات التفاعلات. المخططات تختصر النواتج الجانبية.')+'</p>','book','<span class="badge" id="rxCount"></span>')
 let current=read('rxID','RXNO_0000006')
 function render(){
  const rows=named.filter(r=>(!$('rxFamily').value||r.family===$('rxFamily').value)&&(!$('rxLevel').value||degree(r)===+$('rxLevel').value)&&Object.values(r).join(' ').toLowerCase().includes($('rxSearch').value.trim().toLowerCase()))
  const r=rows.find(m=>m.id===current)||rows[0]
  $('rxCount').textContent=rows.length+' / '+named.length
  show('rxList',rows.map(m=>`<button data-rx="${m.id}" class="${m===r?'selected':''}">${esc(m.name)}</button>`).join('')||t('No match|لا نتائج'))
  if(!r)return show('rxCard','')
  current=r.id;save('rxID',current)
  const [left,right]=r.scheme.split(/\s*[→⇌]\s*/),model=example[+r.id.slice(5)]
  const options=[...new Set([right,...named.map(m=>m.scheme.split(/\s*[→⇌]\s*/)[1]).filter(v=>v!==right)])].slice(0,3).sort()
  show('rxCard',tags([r.family,levels[degree(r)]])+`<h3 dir="ltr">${esc(r.name)}</h3><p class="orgFormula" dir="ltr">${esc(left)} → ?</p>`+bar(select('rxAns','Product in this scheme|الناتج في المخطط',[['','—'],...options],''),button('rxCheck','Check|تحقق','primary'))+`<div id="rxFeedback" role="status"></div>
  <details id="rxExplanation"><summary>${t('Review the transformation|مراجعة التحول')}</summary><p class="orgFormula" dir="ltr">${esc(r.scheme)}</p>
  <h4>${t('Mechanistic principle|المبدأ الآلي')}</h4><p dir="ltr">${esc(r.principle)}</p><h4>${t('Selectivity and limits|الانتقائية والقيود')}</h4><p dir="ltr">${esc(r.limit)}</p>
  ${model===undefined?'':button('rxExample','Load worked example|افتح مثالًا محسوبًا')}</details>`+bar(`<a href="https://purl.obolibrary.org/obo/${r.id}" target="_blank" rel="noopener">${r.id} ↗</a>`,jump('map','Explore groups|المجموعات'),jump('reagents','Reagents|الكواشف')))
  $('rxCheck').onclick=()=>{if(!$('rxAns').value)return;const ok=$('rxAns').value===right
   logAttempt('Reactions',r.id,ok);$('rxCheck').disabled=true;$('rxExplanation').open=true
   $('rxFeedback').textContent=ok?t('Correct|صحيح'):t('Review the product class below.|راجع فئة الناتج أدناه.')}
  if($('rxExample'))$('rxExample').onclick=()=>openModel(model)
 }
 for(const id of ['rxSearch','rxFamily','rxLevel'])$(id).oninput=render
 $('rxList').onclick=e=>{if(e.target.dataset.rx){current=e.target.dataset.rx;render()}};render()
}
function compare(root){
 const options=indexed(reagents.map(r=>r[0]))
 root.innerHTML=block('Reagent comparison|مقارنة الكواشف',bar(input('rFilter','Find role or group|ابحث عن دور أو مجموعة','','search'),select('rCat','Family|الفئة',[all,...new Set(reagents.map(r=>r[1]))],''))+'<div class="picklist horizontal" id="rList"></div>'+bar(select('rA','A',options,9),select('rB','B',options,10))+'<div class="grid2" id="rCards"></div><p class="hint">'+t('Conceptual roles only. Hazard reminders are incomplete. Never use this guide as a protocol.|للتعلم فقط. تنبيهات المخاطر مختصرة ولا تصلح دليلاً عمليًا.')+'</p>'+jump('organicLab','Compare pathways|قارن المسارات'),'tubes')
 function render(){
  show('rList',reagents.map((r,i)=>r.join(' ').toLowerCase().includes($('rFilter').value.toLowerCase())&&(!$('rCat').value||$('rCat').value===r[1])?`<button data-r="${i}">${r[0]}</button>`:'').join('')||t('No matches|لا نتائج'))
  show('rCards',['rA','rB'].map(id=>{const [name,cat,group,role,limit,safety]=reagents[$(id).value]
   return `<article class="orgInset"><h3>${name}</h3>${tags([cat,group])}<p dir="ltr">${role}</p><b>${t('Common pitfall|خطأ شائع')}</b><p dir="ltr">${limit}</p><div class="note" dir="ltr">${safety}</div></article>`}).join(''))
 }
 $('rList').onclick=e=>{if(e.target.dataset.r){$('rA').value=e.target.dataset.r;render()}}
 root.oninput=render;render()
}
function map(root){
 let focus=0
 root.innerHTML=block('Transformation network|شبكة التحولات',bar(input('groupQ','Find a group|ابحث عن مجموعة','','search'),select('node','Focus|المركز',indexed(groups),0),'<label class="field">'+t('Zoom|التكبير')+'<input id="zoomGraph" type="range" min="65" max="180" value="100"></label>')+'<div id="mapViewport" dir="ltr"></div><div id="mapList"></div><p class="hint">'+t('Select a node to expand its neighbors. Each link requires a suitable substrate. The map does not predict feasibility.|اختر عقدة لعرض جيرانها. كل انتقال مشروط ببنية مناسبة، ولا يثبت الرسم إمكان حدوث التفاعل.')+'</p>','redox')
 function render(){
  const related=edges.filter(([a,b])=>a===focus||b===focus),nodes=[...new Set(related.map(([a,b])=>a===focus?b:a))],h=Math.max(340,Math.ceil(nodes.length/2)*76+40),x=360,y=h/2
  const node=(id,x,y)=>`<g role="button" tabindex="0" data-group="${id}" transform="translate(${x} ${y})"><rect x="-88" y="-22" rx="10" width="176" height="44" fill="var(--pale)" stroke="var(--violet)"/><text text-anchor="middle" y="5" font-size="14" fill="var(--violet)">${groups[id]}</text></g>`
  let lines='',labels=node(focus,x,y)
  nodes.forEach((id,i)=>{const s=i%2===0?-1:1,Y=h*(Math.floor(i/2)+1)/(Math.ceil((nodes.length-i%2)/2)+1),X=x+s*252
   lines+=`<path d="M${x+s*90} ${y} L${X-s*90} ${Y}" stroke="var(--violet)" fill="none" ${related.some(r=>r[0]===id)?'marker-start="url(#tip)"':''} ${related.some(r=>r[1]===id)?'marker-end="url(#tip)"':''}/>`
   labels+=node(id,X,Y)})
  show('mapViewport',`<svg viewBox="0 0 720 ${h}" width="${7.2*$('zoomGraph').value}"><defs><marker id="tip" markerWidth="9" markerHeight="8" refX="8" refY="4" orient="auto-start-reverse"><path d="M0 0L8 4L0 8" fill="var(--violet)"/></marker></defs>${lines+labels}</svg>`)
  show('mapList',related.map(([a,b,info,model])=>`<div class="kv" dir="ltr"><button class="chip" data-group="${a===focus?b:a}">${groups[a]} → ${groups[b]}</button><span>${info}</span>${model===undefined?'':`<button class="outline" data-model="${model}">${t('Model|نموذج')}</button>`}</div>`).join(''))
  $('node').value=focus
 }
 $('groupQ').oninput=e=>{const i=groups.findIndex(g=>g.toLowerCase().includes(e.target.value.toLowerCase()));e.target.setCustomValidity(i<0?'No matching group':'');if(i>=0){focus=i;render()}else e.target.reportValidity()}
 $('node').oninput=e=>{focus=+e.target.value;render()};$('zoomGraph').oninput=render
 root.onclick=e=>{const n=e.target.closest('[data-group]');if(n){focus=+n.dataset.group;render()}if(e.target.dataset.model)openModel(+e.target.dataset.model)}
 root.onkeydown=e=>{if(e.target.dataset.group&&['Enter',' '].includes(e.key)){e.preventDefault();focus=+e.target.dataset.group;render()}};render()
}
function retro(root){
 root.innerHTML=block('Plan a two-step route|خطط لمسار من خطوتين',select('targetMol','Target|الهدف',indexed(routes.map(r=>r.name)),0)+'<div id="planning"></div>','history')
 const choices=[['','—'],...[13,7,1,15,8,11,18,0,9].map(i=>[i,[models[i].from,models[i].reagent].map(labelFor).join(' + ')+' · '+models[i].kind])]
 function render(){
  const r=routes[$('targetMol').value]
  show('planning',`<p class="orgFormula" dir="ltr">${r.name} ⟸ ? ⟸ ${r.start}</p><p>${t('Propose the forward steps. Treat additional coproducts as separated and partners as excess.|اقترح الخطوات الأمامية. نفترض فصل النواتج الجانبية وفائضًا من الشركاء الآخرين.')}</p>`+
  [1,2].map(i=>bar(select('stage'+i,t('Step|المرحلة')+' '+i,choices,''),input('yield'+i,'Assumed yield %|مردود مفترض %',100))).join('')+
  bar(input('feedMol','Initial mol|المولات الابتدائية',1),button('reviewRoute','Review route|راجع المسار','primary'))+'<div id="routeResult" aria-live="polite"></div>')
  $('reviewRoute').onclick=()=>{
   const path=[1,2].map(i=>$('stage'+i).value),ys=[1,2].map(i=>+$('yield'+i).value),feed=+$('feedMol').value
   if(path.includes('')||ys.some((v,i)=>!$('yield'+(i+1)).value||v<0||v>100)||!Number.isFinite(feed)||feed<=0)return show('routeResult',t('Choose both steps and valid quantities.|اختر المرحلتين وأدخل قيمًا صالحة.'))
   const err=path.findIndex((s,i)=>+s!==r.steps[i]),ok=err<0,percent=ys[0]*ys[1]/100
   logAttempt('Synthesis',r.name,ok);$('reviewRoute').disabled=true
   show('routeResult',`<h3>${ok?t('Route matches|المسار مطابق'):t('Review step|راجع المرحلة')+' '+(err+1)}</h3><p>${ar?r.ar:r.reason}</p>`+r.steps.map((s,i)=>`<p dir="ltr">${i+1}. ${[models[s].from,models[s].reagent].map(labelFor).join(' + ')} ${models[s].eq?'⇌':'→'} ${models[s].products.map(labelFor).join(' + ')}</p>`).join('')+(ok?kv('Maximum · 1∶1|الحد الأقصى',fmt(feed)+' mol')+kv('Scenario|الافتراض',ys.join('% × ')+'% = '+fmt(percent)+'% → '+fmt(feed*percent/100)+' mol'):t('This proposal is outside the selected teaching route. Check that step 1 supplies the fragment consumed in step 2.|هذا الاقتراح خارج المسار المدرسي المحدد. تحقق من إنتاج الجزء المطلوب للخطوة الثانية أولاً.'))+bar(button('loadStep','Inspect first step|افحص الخطوة الأولى')))
   $('loadStep').onclick=()=>openModel(r.steps[0])
  }
  $('planning').oninput=()=>{$('reviewRoute').disabled=false;show('routeResult','')}
 }
 $('targetMol').onchange=render;render()
}
export async function mount(root,page,ctx){
 if(page==='math'||page==='spectra'){const m=await import('./orgAnalysis.js');if(ctx.alive())m.mount(root,page);return}
 return ({named:names,reagents:compare,map,retro})[page](root)
}
