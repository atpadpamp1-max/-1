import {t,chem,$,signed,esc,icon} from './common.js'
import {block,select,button,bar,show,notice,logAttempt,jump} from './orgKit.js'
import {mechanisms,trace,grade,validateStep} from '../engine/arrows.js'
const kinds=[['','Choose|اختر'],['concerted','Backside inversion, no intermediate|انقلاب متزامن بلا وسيط'],['retention','Retention at carbon|احتفاظ بالتهيئة'],['tetrahedral','Tetrahedral intermediate|وسيط رباعي السطوح'],['collapse','Acyl collapse and leaving group|انهيار وخروج مجموعة'],['proton','Proton transfer|انتقال بروتون'],['resonance','Resonance contributor|صيغة رنين']]
function diagram(m,state,moves,selected){
 const {pairs}=validateStep(m,state),targets={}
 let html='',arrows=''
 const target=(id,x,y,label)=>{targets[id]=[x,y];return `<g class="hot" data-point="${id}" role="button" tabindex="0" aria-label="${id}"><circle cx="${x}" cy="${y}" r="24" fill="${selected===id?'#6754ee30':'transparent'}"/>${label}</g>`}
 for(const [k,n] of Object.entries(state.bonds)){
  const [,x,y]=m.v[k[0]],[,u,v]=m.v[k[1]],dist=Math.hypot(u-x,v-y),dx=(u-x)/dist,dy=(v-y)/dist
  for(let j=0;j<n;j++){
   const offset=(j-.5*(n-1))*8
   html+=`<path d="M${x+dx*31-dy*offset} ${y+dy*31+dx*offset}L${u-dx*31-dy*offset} ${v-dy*31+dx*offset}" stroke="currentColor" stroke-width="3"/>`
  }
  html+=target(k,(x+u)/2,(y+v)/2,'')
 }
 for(const [k,[l,x,y]] of Object.entries(m.v)){
  const q=state.charges[k]||0
  html+=target(k,x,y,`<text x="${x}" y="${y+7}" text-anchor="middle" font-size="22" font-weight="600" fill="${l.startsWith('O')?'#df5164':'currentColor'}">${l.replace('3','₃')}${q?'⁻':''}</text>
   <text x="${x-20}" y="${y+27}" font-size="13" fill="var(--sub)">${k.toUpperCase()}</text>
   ${Array.from({length:pairs[k]},(_,j)=>`<text x="${x+(j===2?-27:j===3?29:0)}" y="${y+[-11,24,4,4][j]}" font-size="12" text-anchor="middle" fill="currentColor">••</text>`).join('')}`)
 }
 for(const [i,move] of moves.entries()){
  const [a,b]=move.split('>'),[x,y]=targets[a],[u,v]=targets[b]
  const sign=i%2?1:-1,dx=u-x,dy=v-y,len=Math.max(Math.hypot(dx,dy),1)
  const cx=(x+u)/2-sign*dy*60/len,cy=(y+v)/2+sign*dx*60/len
  const scale=22/Math.hypot(cx-u,cy-v)
  arrows+=`<path class="flowArrow" d="M${x} ${a.length===1?y-15:y} Q${cx} ${cy} ${u+scale*(cx-u)} ${v+scale*(cy-v)}" marker-end="url(#tip)" fill="none" stroke="var(--violet)" stroke-width="3.2"/>`
 }
 return `<svg viewBox="0 -26 650 329" dir="ltr"><defs><marker id="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path fill="var(--violet)" d="M0 0L10 5L0 10Z"/></marker></defs>${html}<g pointer-events="none">${arrows}</g></svg>`
}
export function mountMechanism(root){
 root.innerHTML=block('Electron-pair movement|حركة أزواج الإلكترونات',`<div class="grid2">
 ${select('mechanism','Pathway|المسار',mechanisms.map((m,i)=>[i,m.name]),0)}
 ${select('modeMech','Mode|الوضع',[['learn','Guided steps|الشرح'],['exam','Draw the arrows|ارسم الأسهم']],'learn')}</div>
 <div id="movement"></div>
 <div id="arrowExam"></div>
 <div id="mechAnswer" aria-live="polite"></div>
 ${bar(button('backStep','Previous|السابق'),button('forwardStep','Next step|الخطوة التالية','primary','arrow'),button('again','Restart|إعادة','outline','reset'),jump('organicLab','Organic reactions|التفاعلات'))}
 <p class="note">${t('Each arrow moves one pair. All arrows shown in one frame act together. Fixed fragments preserve mapped atoms. The verifier checks total charge and ordinary valence after each step. Positions are schematic.|ينقل كل سهم زوجًا وتحدث الأسهم في الإطار الواحد معًا. تبقى الذرات المعينة محفوظة وتُفحص الشحنة والتكافؤ بعد كل خطوة. المواضع تخطيطية.')}</p>`,'redox')
 let index=0,chosen='',moves=[],solved=false,drag
 function reset(i=0){index=i;moves=[];chosen='';solved=false;render()}
 function render(){
  const mi=+$('mechanism').value,m=mechanisms[mi],states=trace(m),state=states[index],step=m.steps[index],exam=$('modeMech').value==='exam'&&step&&!solved
  const val=validateStep(m,state)
  show('movement',`<div class="spread"><strong>${step?t('Step|الخطوة')+' '+(index+1)+' / '+m.steps.length:t('Final structure|البنية النهائية')}</strong><span class="badge">${t('Atoms & charge|الذرات والشحنة')} ✓ &nbsp; q = ${val.q}</span></div><div id="mechView"></div>`)
  const repaint=()=>show('mechView',diagram(m,state,exam?moves:step?.move||[],chosen))
  repaint()
  $('backStep').disabled=!index;$('forwardStep').disabled=!step||Boolean(exam)
  show('arrowExam','')
  if(!exam){
   show('mechAnswer',`<p class="hint">${step?t(step.note):t('All mapped atoms and net charge are preserved.|جميع الذرات والشحنة محفوظة.')} ${step&&m.transition?'<br>'+t('Transition state|الحالة الانتقالية')+' · '+m.transition:''}</p>`)
   return
  }
  show('mechAnswer','')
  show('arrowExam',`<p>${t('Drag from an atom with a lone pair or the middle of a bond to an atom. You can also select both endpoints in sequence.|اسحب من ذرة تحمل زوجًا حرًا أو منتصف رابطة إلى ذرة. يمكنك أيضًا اختيار الطرفين بالتتابع.')}</p>
  <div id="arrowList" dir="ltr"></div><div class="grid2">${select('chargeAfter',t('Next charge on |الشحنة التالية على ')+step.move[0][0].toUpperCase(),['',-1,0,1],'')}
  ${select('eventKind','Outcome|النتيجة',kinds,'')}</div>
  ${bar(button('checkArrows','Check step|تحقق من الخطوة','primary','check'),button('clearPair','Clear arrows|مسح الأسهم'))}`)
  const pick=k=>{
   if(!chosen)chosen=k
   else if(k.length===1&&k!==chosen){moves.push(chosen+'>'+k);chosen=''}
   else chosen=''
   $('arrowList').textContent=moves.map(x=>x.toUpperCase().replace('>',' → ')).join('   ·   ')+'   '+chosen.toUpperCase()
   repaint()
  }
  const box=$('mechView')
  box.onpointerdown=e=>{drag=e.target.closest('[data-point]')?.dataset.point}
  box.onpointerup=e=>{
   const k=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-point]')?.dataset.point
   if(!k)return
   if(drag&&drag!==k)chosen=drag
   pick(k);drag=null
  }
  box.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();const k=e.target.closest('[data-point]')?.dataset.point;if(k){pick(k);box.querySelector('[data-point="'+k+'"]').focus()}}}
  $('clearPair').onclick=()=>reset(index)
  $('checkArrows').onclick=()=>{
   const msg=grade(m,index,moves,$('chargeAfter').value,$('eventKind').value)
   logAttempt('Mechanisms','arrows'+mi+'-'+index,!msg)
   if(msg)show('mechAnswer','<p class="hint">'+esc(t(msg))+'</p>')
   else{solved=true;render();$('mechAnswer').insertAdjacentHTML('afterbegin','<span class="badge">'+t('Correct|صحيح')+'</span>')}
  }
 }
 $('modeMech').onchange=$('mechanism').onchange=$('again').onclick=()=>reset()
 $('backStep').onclick=()=>reset(index-1);$('forwardStep').onclick=()=>reset(index+1)
 reset()
}
