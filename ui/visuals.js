import {t,$,opts,chem,fmt,field} from './common.js'
import {strongPH} from '../engine/thermo.js'
// Idealized connectivity and geometry. No bond assignment is inferred from atom counts.
const models={
 H2O:[['O',0,0,0],['H',-.79,.61,0],['H',.79,.61,0]],
 H2:[['H',-.55,0,0],['H',.55,0,0]],
 HCl:[['Cl',-.55,0,0],['H',.7,0,0]],
 CH4:[['C',0,0,0],...[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(v=>['H',...v.map(q=>q*.76)])],
 NH3:[['N',0,-.34,0],['H',0,.23,1],['H',.866,.23,-.5],['H',-.866,.23,-.5]],
 CO2:[['C',0,0,0],['O',-1.3,0,0],['O',1.3,0,0]],
 O2:[['O',-.58,0,0],['O',.58,0,0]],
 N2:[['N',-.58,0,0],['N',.58,0,0]]
}
export function visuals({st,z,rule}){
 const list=st.left.concat(st.right).map(a=>a.key).filter(k=>models[k])
 return `<h3>${t('Interactive models|نماذج تفاعلية')}</h3><div class="grid2">
 ${field('View|المخطط',`<select id="view">${opts([['extent','Reaction progress|تقدم التفاعل'],['time','Concentration vs time|التركيز والزمن'],['energy','Energy & activation barrier|الطاقة وحاجز التنشيط'],['shift','Equilibrium shift|إزاحة الاتزان'],['titrate','Titration curve|منحنى المعايرة'],...(z?[['electron','Electron transfer|انتقال الإلكترونات']]:[]),...[...new Set([...list,...Object.keys(models)])].map(k=>[k,t('Structure|البنية')+' · '+k])],'extent')}</select>`)}
 ${field('Explore|استكشف','<input id="fraction" type="range" min="0" max="100" value="40">')}</div>
 <div id="plot" dir="ltr"></div><p id="plotDesc"></p>`
}
const colors=['#6552f1','#05a795','#eb9656','#5289fa','#b271c2']
function structure(key,f){
 const a=f*6.283,b=.42
 const points=models[key].map(([e,x,y,z])=>{
  const X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a)
  return {e,x:260+X*82,y:128+82*(y*Math.cos(b)-Z*Math.sin(b)),z:y*Math.sin(b)+Z*Math.cos(b)}
 })
 const o=points[0]
 return points.slice(1).map(v=>`<path d="M${o.x} ${o.y} L${v.x} ${v.y}" stroke="#adb2cb" stroke-width="10"/>`).join('')+points.sort((a,b)=>a.z-b.z).map(({e,x,y,z},i)=>`<radialGradient id="pt${i}" cx=".3" cy=".25" r=".78"><stop stop-color="white"/><stop offset=".4" stop-color="${({H:'#edf2ff',Cl:'#4ed578',C:'#5e677e',N:'#5684ff',O:'#ef5353'})[e]}"/><stop offset="1" stop-color="#3b365a"/></radialGradient><circle cx="${x}" cy="${y}" r="${(e==='H'?19:28)+z*2}" fill="url(#pt${i})"/><text x="${x}" y="${y+4}" text-anchor="middle" fill="${e==='H'?'#222':'#fff'}">${e}</text>`).join('')
}
export function activateVisuals({st,z,t:therm}){
 function draw(){
  const key=$('view').value,f=+$('fraction').value/100
  const plot=$('plot'),desc=$('plotDesc')
  let svg='',note='',extra=''
  const line=(x,y,X,Y,c,w=2)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}"/>`
  const label=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="currentColor">${s}</text>`
  function graph(fn,xlabel,ylabel,max=1){
   const x=v=>53+430*v,y=v=>210-v*164/max
   return line(53,30,53,210,'currentColor',1)+line(53,210,490,210,'currentColor',1)+label(65,19,ylabel)+label(280,246,xlabel)+`<polyline fill="none" stroke="#7560fa" stroke-width="3" points="${Array.from({length:401},(_,i)=>[x(i/400),y(fn(i/400))].join(',')).join(' ')}"/>`+line(x(f),210,x(f),y(fn(f)),'#0bb196')+`<circle cx="${x(f)}" cy="${y(fn(f))}" r="5" fill="#0bb196"/>`
  }
  if(models[key]){svg=structure(key,f);note=t('Rotate a reference molecule. Idealized gas-phase geometry, single connectors show adjacency only. Independent of solution speciation.|دوّر جزيئًا مرجعيًا. تمثيل تقريبي للطور الغازي، الخطوط للاتصال فقط وليست لرتبة الروابط أو الأنواع المائية.')}
  else if(key==='extent'){
   const all=st.left.concat(st.right),max=Math.max(...all.map(a=>a.n))
   plot.innerHTML=all.map((s,i)=>{
    const n=i<st.left.length?s.n-s.c*st.extent*f:s.n*f
    return `<p>${chem(s.key)} · ${fmt(n)} mol</p><div class="bar"><div style="width:${Math.max(0,n/max*100)}%;background:${colors[i%5]}"></div></div>`
   }).join('')
   desc.textContent='ξ = '+fmt(st.extent*f)+' mol · '+t('Stoichiometric path only, ignoring equilibrium and kinetics.|مسار كمي دون حساب الاتزان والحركية.');return
  }else if(key==='energy'){
   const sign=therm.H==null?0:Math.sign(therm.H)
   const fn=x=>.25+(.4+.2*f)*Math.sin(x*Math.PI)**2+.2*sign*(3*x*x-2*x*x*x)
   svg=graph(fn,'Reaction coordinate','Energy')+line(268,169,268,210-164*fn(.5),'#dc8530')+label(290,120,'Eₐ')
   note=t('Illustration only. Adjust the hypothetical barrier. No mechanism or activation energy is known here. Endpoints use only the sign of ΔH when available.|رسم توضيحي. غيّر حاجز الطاقة الافتراضي. لا يُستنتج مسار أو طاقة تنشيط. تستخدم النهايتان إشارة الإنثالبي عند توفرها.')
  }else if(key==='time'){
   svg=graph(x=>Math.exp(-5*x),'kt','[A] / [A]₀')
   note=t('Illustrative first-order decay, independent of this reaction. No measured rate constant.|اضمحلال افتراضي من الرتبة الأولى مستقل عن التفاعل دون ثابت سرعة مقاس.')+'  [A]/[A]₀ = exp(−'+fmt(5*f)+') = '+fmt(Math.exp(-5*f))
  }else if(key==='shift'){
   svg=graph(x=>1/(1+10**(4*x-2)),'log₁₀(Q/K)','K / (K + Q)')
   note='Q/K = '+fmt(10**(4*f-2))+' · '+t(f===.5?'Equilibrium|اتزان':f<.5?'Forward favored|الاتجاه الأمامي مفضل':'Reverse favored|الاتجاه العكسي مفضل')+' · '+t('Trial activity ratio, not a conversion fraction.|نسبة نشاط افتراضية وليست نسبة التحول.')
  }else if(key==='electron'){
   svg=label(74,130,z.reducer)+label(447,130,z.oxidizer)+line(132,125,388,125,'#9081f8')+`<circle cx="${132+256*f}" cy="125" r="10" fill="#7054ef"/>`+label(260,100,z.e+' e⁻ →')
   note=t('Formal electron count per balanced reaction, not an electron trajectory.|عدد الإلكترونات الصوري لكل تفاعل موزون، وليس مسارًا فعليًا.')
  }else{
   const fn=x=>strongPH(.1*(1-2*x)/(1+2*x))
   svg=graph(fn,'NaOH (mL)','pH',14)+label(38,131,'7')+label(267,226,'25')+label(483,226,'50')
   note=t('Independent ideal titration at 25 °C. 25 mL of 0.100 M strong acid versus 0.100 M strong base.|معايرة مثالية مستقلة عند ٢٥ درجة. ٢٥ مل من حمض قوي بتركيز ٠٫١ مولاري مقابل قاعدة قوية بنفس التركيز.')+' V = '+fmt(f*50)+' mL · pH = '+fmt(fn(f))
  }
  plot.innerHTML=`<svg viewBox="0 0 520 260" role="img" aria-label="${note}">${svg}</svg>`
  desc.textContent=note
 }
 $('fraction').oninput=draw;$('view').onchange=draw;draw()
}
