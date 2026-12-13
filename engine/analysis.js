import {parse} from './formula.js'
import {R} from './thermo.js'
const valid=b=>{if(!b)throw Error('Check quantities and model limits.|تحقق من القيم وحدود النموذج.')}
const mass=s=>parse(s).mass
const gcd=(x,y)=>y?gcd(y,x%y):x
const formula=(a,k=1)=>Object.entries(a).filter(([,n])=>n).map(([s,n])=>s+(n*k===1?'':n*k)).join('')
export function composition(raw){
 const {mass:m,atoms:a,q}=parse(raw),els=Object.keys(a),d=Object.values(a).reduce(gcd,0)
 valid(!q&&m>0)
 const X=(a.Cl||0)+(a.Br||0)+(a.F||0)+(a.I||0),u=(2*a.C+2+(a.N||0)-(a.H||0)-X)/2
 return {mass:m,percent:els.map(e=>[e,a[e],mass(e),a[e]*mass(e)*100/m]),emp:formula(Object.fromEntries(els.map(e=>[e,a[e]/d]))),dbe:els.every(e=>['C','H','N','O','F','Cl','Br','I'].includes(e))&&u>=0&&Number.isInteger(u)?u:null,X}
}
export function inferCHO(m,c,h,M){
 valid([m,c,h,M].every(v=>v>0&&Number.isFinite(v)))
 let a=c/mass('CO2'),b=2*h/mass('H2O'),o=m-a*mass('C')-b*mass('H')
 valid(o>=-0.001*m)
 const arr=[a,b,Math.max(0,o)/mass('O')],counts=arr.map(v=>v*M/m),[C,H,O]=counts.map(Math.round)
 valid(C>0&&H>0&&counts.every(v=>Math.abs(v-Math.round(v))<0.08))
 const f=formula({C,H,O}),p=composition(f)
 valid(Math.abs(p.mass/M-1)<0.005&&p.dbe!==null)
 return {arr,counts,f,emp:p.emp}
}
export function optics(a,b,alpha,l,c){
 valid([a,b,alpha,l,c].every(Number.isFinite)&&a>=0&&b>=0&&a+b>0&&l>0&&c>0)
 return {ee:100*Math.abs(a-b)/(a+b),rotation:alpha/l/c}
}
export function activation(k1,T1,k2,T2){
 valid([k1,T1,k2,T2].every(v=>v>0&&Number.isFinite(v))&&T1!==T2)
 return R*Math.log(k2/k1)/(1/T1-1/T2)/1000
}
export function weak(C,pka,pb){
 valid([C,pka,pb].every(Number.isFinite)&&C>0&&C<=1&&pka>0&&pka<20&&Math.abs(pb-pka)<300)
 const ka=10**-pka
 // Monoprotic HA at 25 °C. Solve electroneutrality including water.
 let lo=1e-7,hi=1+C
 for(let i=0;i<100;i++){let h=(lo+hi)/2;if(h-1e-14/h-C*ka/(ka+h)>0)hi=h;else lo=h}
 return {ka,pH:-Math.log10(hi),h:hi,K:10**(pb-pka)}
}
export const spectra=[
 ['C4H8O2','Ethyl ethanoate','CCOC(=O)C',[[1.25,3,'t',7],[2.05,3,'s'],[4.12,2,'q',7]],[14,21,60,171],[[1740,90],[1240,65],[2980,22]],[[43,100],[61,18],[88,7]],'The deshielded quartet locates CH₂ next to O. The isolated methyl singlet fits CH₃CO.','الرباعية تخص CH₂ المجاورة للأكسجين والأحادية لميثيل الأسيتيل.'],
 ['C4H8O2','Methyl propanoate','CCC(=O)OC',[[1.1,3,'t',7.4],[2.32,2,'q',7.4],[3.68,3,'s']],[9,28,52,175],[[1740,92],[1190,69],[2980,22]],[[57,100],[29,48],[88,12]],'The methoxy singlet puts three protons next to oxygen. The quartet is α to the carbonyl.','تخص الأحادية مجموعة الميثوكسي أما الرباعية فمجاورة للكربونيل.'],
 ['C3H6O','Propanone','CC(=O)C',[[2.15,6,'s']],[30,206],[[1715,93],[2960,28]],[[43,100],[58,25]],'Two equivalent methyl groups give one proton signal. Two carbon environments include a ketone.','مجموعتا ميثيل متكافئتان تعطيان إشارة واحدة مع بيئتين للكربون.'],
 ['C3H6O','Propanal','CCC=O',[[1.1,3,'t',7.3],[2.45,2,'m'],[9.75,1,'t',2]],[7,37,202],[[1730,87],[2720,32],[2820,33]],[[29,100],[58,30]],'A proton near 10 ppm and a carbonyl identify an aldehyde. The middle CH₂ couples to both ends.','يشير بروتون قرب 10 مع الكربونيل إلى ألدهيد. تقترن المجموعة الوسطى بالطرفين.'],
 ['C2H6O','Ethanol','CCO',[[1.2,3,'t',7],[2.6,1,'br'],[3.65,2,'q',7]],[18,58],[[3350,66],[1050,76],[2960,34]],[[31,100],[46,21]],'The exchangeable OH and ethyl pattern fit ethanol. The OH position and splitting are variable.','إشارة الهيدروكسيل المتغيرة مع نمط الإيثيل تدل على الإيثانول.'],
 ['C2H6O','Dimethyl ether','COC',[[3.3,6,'s']],[59],[[1110,85],[2920,34]],[[45,100],[46,54]],'Equivalent O-bound methyl groups give a single carbon environment. No OH band is required.','الميثيلان المتصلان بالأكسجين متكافئان. لا توجد مجموعة هيدروكسيل.']
]
