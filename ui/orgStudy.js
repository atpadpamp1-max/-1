import {t,$,ar,read,save,esc,icon} from './common.js'
import {lessons,units} from '../data/lessons.js'
import {bar,block,select,button,jump,show} from './orgKit.js'
export const lessonLink=l=>l.ch?`<a href="https://openstax.org/books/organic-chemistry/pages/${l.ch}-summary" target="_blank" rel="noopener">McMurry · Ch. ${l.ch} ↗</a>`:'<a href="SOURCES.md">References ↗</a>'
export function mountStudy(root,page,ctx){
 const bio=page==='bio',source=bio?lessons.filter(l=>l.unit===6):lessons
 let active=source.find(l=>l.id===read('lesson',0))||source[0]
 const done=new Set(read('studied',[]))
 root.innerHTML=block(bio?'Biomolecular chemistry|كيمياء الجزيئات الحيوية':'Interactive textbook|الكتاب التفاعلي',`
 <div class="grid2"><input id="findLesson" type="search" aria-label="Search lessons" placeholder="${t('Search concepts or examples|ابحث في الدروس')}">
 ${bio?'':select('lessonUnit','Chapter|الفصل',[['all','All chapters|جميع الفصول'],...units.map((u,i)=>[i,u])],'all')}</div>
 <div class="studySplit"><div id="lessonList"></div><article id="lesson"></article></div>`,'book','<span class="badge" id="studied"></span>')
 function render(){
  const q=$('findLesson').value.trim().toLowerCase(),u=$('lessonUnit')?.value||'all'
  const list=source.filter(l=>(u==='all'||l.unit===+u)&&Object.values(l).join(' ').toLowerCase().includes(q))
  if(!list.includes(active))active=list[0]
  $('studied').textContent=source.filter(l=>done.has(l.id)).length+' / '+source.length
  show('lessonList',list.map(l=>`<button class="${l===active?'selected':''}" data-read="${l.id}">${done.has(l.id)?'✓ ':''}${esc(l.title)}</button>`).join('')||t('No match|لا نتائج'))
  if(!active){show('lesson','');return}
  const l=active
  save('lesson',l.id)
  const tool=['draw','stereo','organicLab','mechanisms','named','spectra','draw','practical'][l.unit]
  show('lesson',`<span class="tag">${t(units[l.unit])}</span><h3 dir="auto">${esc(l.title)}</h3>
  <p>${ar?l.ar:l.en}</p><details ${ctx.level==='Beginner'?'':'open'}><summary>${t('Advanced reasoning|تعمق بالمصطلحات الإنجليزية')} · IChO</summary><p dir="ltr">${l.advanced}</p></details>
  <h3>${t('Test yourself|اختبر نفسك')}</h3><p dir="ltr">${l.question}</p>
  <textarea id="lessonNote" placeholder="${t('Explain your reasoning before comparing.|اكتب تحليلك قبل المقارنة.')}">${esc(read('notes'+l.id,''))}</textarea>
  <details><summary>${t('Compare reasoning|قارن تحليلك')}</summary><p dir="ltr">${l.answer}</p></details>
  ${bar(button('studiedBtn',done.has(l.id)?'Mark unread|إلغاء الإكمال':'Complete lesson|إتمام الدرس','primary'),button('lessonNext','Next|التالي','outline','arrow'))}
  ${bar(jump(tool,'Explore in lab|استكشف'),jump('tutor','Tutor|المرشد'),lessonLink(l))}`)
  $('lessonNote').oninput=e=>save('notes'+l.id,e.target.value)
  $('studiedBtn').onclick=()=>{if(done.has(l.id))done.delete(l.id);else done.add(l.id);save('studied',[...done]);render()}
  $('lessonNext').onclick=()=>{active=list[(list.indexOf(active)+1)%list.length];render();$('lessonList').querySelector('.selected')?.scrollIntoView({block:'nearest'})}
 }
 $('findLesson').oninput=render
 if(!bio)$('lessonUnit').onchange=render
 $('lessonList').onclick=e=>{if(e.target.dataset.read){active=lessons[+e.target.dataset.read];render()}}
 render()
}
