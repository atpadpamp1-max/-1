import {t,ar,language,icon,ib,btn,$,modal,read,save,toast,opts,esc} from './common.js'
import {editor,edit,advanced,showExamples,examples} from './editor.js'
import {rules} from '../data/rules.js'
import {rowFor,example,predict,defaults} from '../engine/predict.js'
import {convert,quantity} from '../engine/stoich.js'
import {splitSide,parse} from '../engine/formula.js'
import {results,afterResults} from './results.js'
import {pageBody,periodic,extraAction,afterPage} from './pages.js'
import {organicPages,organicMount,organicUnmount} from './organic.js'
const pages={
 ...organicPages,
 home:['home','Home|الرئيسية','A virtual chemistry lab for Olympiad preparation.|مختبر كيمياء افتراضي للاستعداد للأولمبياد.'],
 simulator:['flask','Reaction Simulator|محاكي التفاعلات','Build, predict, and analyze chemical reactions.|أنشئ التفاعلات الكيميائية وتوقّع نواتجها وحلّلها.'],
 redox:['redox','Redox Laboratory|مختبر الأكسدة والاختزال','Trace oxidation states and balance electron transfer.|تتبّع حالات التأكسد ووازن انتقال الإلكترونات.'],
 stoichiometry:['calc','Stoichiometry|الحسابات الكيميائية','Calculate limiting reactants, quantities, and yields.|احسب المتفاعل المحدد والكميات والمردود.'],
 thermo:['thermo','Thermodynamics|الديناميكا الحرارية','Explore free energy and chemical equilibrium.|استكشف الطاقة الحرة والاتزان الكيميائي.'],
 electro:['bolt','Electrochemistry|الكيمياء الكهربائية','Compare electrode potentials and cell energetics.|قارن جهود الأقطاب وطاقة الخلايا.'],
 periodic:['table','Periodic Table|الجدول الدوري','Explore all 118 elements and their properties.|استكشف العناصر الـ١١٨ وخصائصها.'],
 knowledge:['book','Knowledge Base|قاعدة المعرفة','Browse chemical rules, reference data, and reaction models.|استعرض القواعد والبيانات ونماذج التفاعلات.'],
 training:['cap','IChO Training|تدريب الأولمبياد','Practice Olympiad chemistry and track your progress.|تدرّب على كيمياء الأولمبياد وتتبع تقدمك.'],
 history:['history','Reaction History|سجل التفاعلات','Revisit reactions saved on this device.|راجع التفاعلات المحفوظة على هذا الجهاز.'],
 about:['info','About & Dedication|عن المنصة والإهداء','Science, curiosity, and the people behind this project.|العلم والفضول والأشخاص وراء هذا المشروع.']
}
let page,lab=example(rules[0]),tab='overview',level=read('level','IChO'),dark=read('dark',false),result,picking=null
const labPage=()=>['simulator','stoichiometry','redox'].includes(page)
function nav(k){return `<a class="nav ${k===page||k==='organic'&&Object.hasOwn(organicPages,page)?'active':''}" href="#${k}" ${k===page?'aria-current="page"':''}>${icon(pages[k][0])}${t(pages[k][1])}</a>`}
function render(){
 organicUnmount()
 document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';document.body.classList.toggle('dark',dark)
 const [,title,desc]=pages[page]
 document.title='ChemOlympiad · '+t(title)
 $('app').innerHTML=`<a class="skip" href="#main">${t('Skip to content|تجاوز التنقل')}</a>
 <div id="shade" data-do="menu"></div><aside>
 <a class="brand" href="#home" dir="ltr"><img alt="" src="assets/logo.svg">Chem<span>Olympiad</span></a>
 <nav><div class="navtitle">${t('Workspace|مساحة العمل')}</div>
 ${['home','simulator','organic','redox','stoichiometry','thermo','electro'].map(nav).join('')}
 <div class="navtitle">${t('Resources|الموارد')}</div>
 ${['periodic','knowledge','training','history'].map(nav).join('')}</nav>
 <div class="navfoot">${nav('about')}</div></aside>
 <div class="shell"><header><div class="flex">${ib('menu','panel','Toggle navigation|التنقل',20)}<i></i><span class="crumb">${t('Workspace|مساحة العمل')} ${icon('right',14)}</span><strong>${t(title)}</strong></div>
 <div class="flex"><label class="level">${icon('cap',18)}<select id="level" aria-label="${t('Explanation level|مستوى الشرح')}">${opts([['Beginner','Beginner|مبتدئ'],['Advanced','Advanced|متقدم'],['IChO','IChO|أولمبياد']],level)}</select>${icon('down',14)}</label>
 <button class="lang" data-do="lang" aria-label="English / العربية">${icon('globe',17)}<span>${ar?'العربية':'English'}</span>${icon('down',13)}</button><i></i>${ib('theme',dark?'sun':'moon','Change theme|تغيير المظهر',20)}</div></header>
 <main id="main"><div class="hero"><div class="gridbg"></div><img src="assets/lattice.png" alt=""><div><h1>${t(title)}</h1><p>${t(desc)}</p></div></div>
 ${Object.hasOwn(organicPages,page)?'<div id="organicRoot" class="org"></div>':labPage()?`${page==='redox'?pageBody('half'):''}${editor(lab,page==='stoichiometry'?`<details id="custom"><summary>${t('Supply my own products|إدخال نواتج مقترحة')}</summary><input class="wide" id="products" placeholder="Fe2O3 + H2O"><p>${t('Separate products with spaced + signs. This checks conservation only.|افصل النواتج بعلامة جمع محاطة بفراغات. لفحص الحفظ فقط.')}</p></details>`:'')}`:pageBody(page)}
 <footer>${icon('info',15)}${t('For study only. A balanced equation does not establish feasibility or laboratory safety.|للتعلم فقط. المعادلة الموزونة لا تثبت إمكانية التفاعل أو سلامته.')}</footer></main></div>`
 if(labPage())update()
 afterPage(page,render)
 if(Object.hasOwn(organicPages,page))organicMount(page,{level,send:(v,manual)=>{
   lab=v
   if(manual)window.addEventListener('hashchange',()=>{$('custom').open=true;$('products').value=manual;update()},{once:true})
   location.hash=manual?'stoichiometry':'simulator'
 }})
 if(['training','knowledge','home','simulator','history'].includes(page)){
  const link={training:['questions','Organic practice & timed mocks|التمارين العضوية والاختبارات'],knowledge:['named','Organic reaction encyclopedia|موسوعة التفاعلات العضوية'],home:['organic','Organic Chemistry Center|مركز الكيمياء العضوية'],simulator:['organicLab','Organic reaction simulator|محاكي التفاعلات العضوية'],history:['organicLab','Organic reaction simulator|محاكي التفاعلات العضوية']}[page]
  const a=document.createElement('a')
  a.className='organicBridge'
  a.href='#'+link[0];a.innerHTML=icon('atom')+t(link[1])+icon('arrow',16)
  document.querySelector(page==='simulator'?'footer':'.hero')[page==='simulator'?'before':'after'](a)
 }
}
function update(){
 const lastYield=$('actual')?.value,lastTarget=$('target')?.value,lastProducts=result?.eq?.right.join(' ')
 const custom=$('custom')?.open&&$('products')?.value.trim()
 try{result=predict(lab.rows,lab.env,custom?splitSide(custom).map(f=>parse(f).key):null)}
 catch(e){result={status:'INSUFFICIENT INFORMATION',reason:e.message}}
 if(!result.eq)result.inputs=lab.rows.flatMap(r=>{try{return [quantity(r,lab.env)]}catch{return []}})
 $('result').innerHTML=results(result,tab,level)
 if($('actual')&&lastYield&&lastProducts===result.eq.right.join(' ')){
  $('target').value=lastTarget
  $('actual').value=lastYield
 }
 afterResults(result)
}
function reEdit(){
 const manual=$('custom')?.open,prod=$('products')?.value
 render()
 if(manual&&$('custom')){$('custom').open=true;$('products').value=prod;update()}
}
function route(){
 $('dialog').close()
 const hash=location.hash.slice(1)
 if(hash==='main'){document.querySelector('main h1')?.scrollIntoView();return}
 page=Object.hasOwn(pages,hash)?hash:'simulator'
 tab=page==='redox'?'redox':page==='stoichiometry'?'stoich':'overview'
 if(page==='redox'&&!predict(lab.rows,lab.env).z)lab=example(rules.find(r=>r.left.join()==='Zn,CuSO4'))
 document.body.classList.remove('menuOpen')
 render();window.scrollTo(0,0)
}
function done(){picking=null;$('dialog').close();if(labPage())reEdit();else location.hash='simulator'}
function openEdit(i,r=i<0?rowFor():lab.rows[i]){
 edit(r,i,lab.env,row=>{if(i<0)lab.rows.push(row);else lab.rows[i]=row;done()})
}
function setLab(v){lab=v;if(!labPage())tab='overview';done()}
function copy(){
 const e=result.eq,side=(a,n)=>a.map((f,i)=>(e.c[i+n]===1?'':e.c[i+n])+f).join(' + ')
 const text=side(e.left,0)+(result.rule.eq?' ⇌ ':' → ')+side(e.right,e.left.length)
 navigator.clipboard?.writeText(text).then(()=>toast('Equation copied|تم نسخ المعادلة')).catch(()=>modal('Equation|المعادلة',esc(text)))||modal('Equation|المعادلة',esc(text))
}
async function sources(){
 try{
  const raw=$('sources')?.content.textContent??await fetch('SOURCES.md').then(r=>r.text())
  const lines=esc(raw).split('\n').slice(1).map(line=>{
   const body=line.replace(/\[([^\]]+)\]\((https:\/\/[^\s]+?)\)(?=\s|[.,]|$)/g,'<a rel="noopener" target="_blank" href="$2">$1 ↗</a>')
   if(!line)return ''
   return line.startsWith('## ')?'<h3>'+body.slice(3)+'</h3>':'<p>'+body.replace(/^- /,'')+'</p>'
  })
  modal('Scientific references|المراجع العلمية','<div dir="ltr" lang="en">'+lines.join('')+'</div>','large')
 }catch{toast('References in SOURCES.md|المراجع في ملف المصادر')}
}
document.addEventListener('click',e=>{
 if(e.target.closest('a[href="SOURCES.md"]')){e.preventDefault();sources();return}
 if(e.target.closest('.nav'))document.body.classList.remove('menuOpen')
 const action=e.target.closest('[data-do]')?.dataset.do
 if(!action)return
 const [cmd,arg]=action.split(':'),i=+arg
 switch(cmd){
 case 'menu':document.body.classList.toggle(matchMedia('(max-width: 980px)').matches?'menuOpen':'collapse');break
 case 'lang':language();reEdit();break
 case 'theme':dark=!dark;save('dark',dark);reEdit();break
 case 'add':openEdit(-1);break
 case 'edit':openEdit(i);break
 case 'remove':lab.rows.splice(i,1);reEdit();break
 case 'reset':lab={rows:[],env:{...defaults}};tab='overview';render();break
 case 'defaults':lab.env={...defaults};reEdit();break
 case 'advanced':advanced(lab.env);break
 case 'examples':showExamples();break
 case 'load':if($('custom'))$('custom').open=false;setLab(example(rules[i]));break
 case 'close':$('dialog').close();break
 case 'pick':case 'periodic':picking=cmd==='pick'?i:-1;modal('Periodic table|الجدول الدوري',periodic(),'large');afterPage('periodic');break
 case 'element':{
  const k=({O:'O2',N:'N2',H:'H2',I:'I2'})[arg]||arg
  if($('dialog').open&&picking!=null&&picking>=0)lab.rows[picking]=rowFor(k);else lab.rows.push(rowFor(k))
  done();break
 }
 case 'predict':{
  update()
  if(result.status==='ok'||result.manual){
   const history=read('history',[])
   history.unshift({lab,when:Date.now(),manual:result.manual?$('products')?.value:''})
   save('history',history.slice(0,100));toast('Saved to reaction history|حُفظ في سجل التفاعلات')
  }
  $('result').scrollIntoView({behavior:'smooth',block:'start'});break
 }
 case 'restore':{
  const saved=read('history',[])[i]
  lab=saved.lab
  if(saved.organic){save('carbonPreset',saved.organic);location.hash='organicLab';break}
  if(saved.manual)window.addEventListener('hashchange',()=>{$('custom').open=true;$('products').value=saved.manual;update()},{once:true})
  location.hash=saved.manual?'stoichiometry':'simulator';break
 }
 case 'tab':tab=arg;update();document.querySelector('.tabs .on')?.focus({preventScroll:true});break
 case 'copy':copy();break
 case 'expand':modal('Balanced equation|المعادلة الموزونة',$('overall').outerHTML.replace('id="overall"','')+'<p>'+t(result.rule.why)+'</p>','large');break
 default:extraAction(cmd,arg,render)
 }
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 if(e.target.id==='advanced'){
  const data=new FormData(e.target)
  Object.assign(lab.env,{medium:data.get('medium'),catalyst:data.get('catalyst'),oxygen:data.has('oxygen'),light:data.has('light')})
  done()
 }
})
document.addEventListener('input',e=>{
 const {id,value,dataset:d}=e.target
 if(id==='filterEx')$('examplelist').innerHTML=examples(value)
 if(id==='products')update()
 if(d.env){lab.env[d.env]=value;update()}
 if(d.row==='amount'||d.row==='ml'||d.row==='C'){lab.rows[+e.target.closest('.rowwrap').dataset.i][d.row]=value;update()}
})
document.addEventListener('change',e=>{
 const {id,value,dataset:d}=e.target
 if(id==='level'){level=value;save('level',level);if(Object.hasOwn(organicPages,page))render();if(labPage()){tab='learn';update();$('result').scrollIntoView({block:'start'})}}
 if(['state','unit'].includes(d.row)){
  const i=+e.target.closest('.rowwrap').dataset.i,r=lab.rows[i]
  if(d.row==='state')r.state=value
  else try{lab.rows[i]=convert(r,value,lab.env)}catch(err){r.unit=value;r.amount='';toast('Enter a new compatible quantity|أدخل كمية متوافقة')}
  reEdit()
 }
})
document.addEventListener('toggle',e=>{if(e.target.id==='custom'&&$('result'))update()},true)
window.addEventListener('hashchange',route)
route()
