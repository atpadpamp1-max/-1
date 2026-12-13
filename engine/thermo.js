export const R=8.314462618,F=96485.33212
// Enthalpy of formation (kJ/mol), molar entropy (J/mol/K), 298.15 K.
export const standard={'H^+':[0,0],'OH^-':[-230,-10.75],H2O:[-285.83,69.95],O2:[0,205.2],N2:[0,191.6],H2:[0,130.7],NH3:[-45.9,192.8],CH4:[-74.6,186.3],CO2:[-393.51,213.8],
 C2H4:[52.4,219.3],C2H5OH:[-277.6,160.7],CaCO3:[-1220,110],'Ca^2+':[-542.96,-53.04],
 'HCO3^-':[-691.11,95],'CO3^2-':[-677.1,-56.9]}
export const gibbs=(h,s,T)=>h-T*s/1000
export const equilibriumK=(g,T)=>Math.exp(-1000*g/(R*T))
export const nernst=(E,n,Q,T)=>E-(R*T/(n*F))*Math.log(Q)
export function strongPH(diff){
 // Solve [H+] - Kw/[H+] = excess acid concentration without cancellation.
 const c=(Math.abs(diff)+Math.hypot(diff,2e-7))/2
 return diff>=0?-Math.log10(c):14+Math.log10(c)
}
export function weakIon(C,k){return 2*C/(1+Math.sqrt(1+4*C/k))}
export function thermo(rule,net,z,st,env){
 const T=298.15,ref=+env.temp===25,t={ref},V=st.liters
 if(rule.strong||rule.carbonate||rule.cats.includes('combustion')||rule.left.includes('N2')||rule.eq&&rule.dry&&!rule.cats.includes('ester')){
  const keys=net.left.concat(net.right)
  ;[t.H,t.S]=[0,1].map(index=>keys.reduce((v,f,i)=>v+standard[f][index]*net.c[i]*(i<net.left.length?-1:1),0))
  t.G=gibbs(t.H,t.S,T)
 }else if(z?.E!=null)t.G=-z.e*F*z.E/1000
 else if(rule.Ksp)t.K=1/rule.Ksp
 else if(rule.weak)t.K=rule.Ka||rule.Kb
 else if(rule.Kf)t.K=rule.Kf
 else if(rule.Ka||rule.Kb)t.K=(rule.Ka||rule.Kb)/1e-14
 if(t.G!=null)t.K=equilibriumK(t.G,T)
 else if(t.K)t.G=-R*T*Math.log(t.K)/1000
 if(!ref||!V)return t
 const [a,b]=st.left
 const unbuffered=env.pH===''&&env.medium==='auto'
 if(unbuffered&&rule.strong&&!rule.diprotic){
  t.diff=(a.n/a.c-b.n/b.c)*Math.max(a.c,b.c)/V
  t.pH=strongPH(t.diff)
 }
 if(unbuffered&&rule.weak&&a.n/V>1e-5&&b.n>10*a.n){
  const x=weakIon(a.n/V,t.K)
  t.pH=rule.Ka?-Math.log10(x):14+Math.log10(x)
  t.eqMol=x*V
 }
 if(rule.Ksp){
  const A=a.n/V,B=b.n*(rule.anions||1)/V
  t.Qsp=A*B
  t.mixed=[A,B]
  // Stable root of (A-x)(B-x)=Ksp for 1:1 precipitation.
  t.eqMol=Math.max(0,2*(A*B-rule.Ksp)/(A+B+Math.hypot(A-B,2*Math.sqrt(rule.Ksp))))*V
 }
 if(t.pH!=null)t.pOH=14-t.pH
 return t
}
