import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import path from 'node:path'
const read=f=>readFileSync(f,'utf8')
const url=(f,mime)=>'data:'+mime+';base64,'+readFileSync(f).toString('base64')
const assets={'assets/logo.svg':url('assets/logo.svg','image/svg+xml'),'assets/lattice.png':url('assets/lattice.png','image/png'),'assets/inter.woff2':url('assets/inter.woff2','font/woff2')}
const inline=s=>s.replace(/assets\/(?:logo\.svg|lattice\.png|inter\.woff2)/g,f=>assets[f])
// Convert relative imports to an embedded import map. ES module bindings remain live.
const imports={}
for(const dir of ['data','engine','ui','vendor']){
 for(const f of readdirSync(dir).filter(v=>v.endsWith('.js'))){
  const raw=read(dir+'/'+f)
  const src=dir==='vendor'?raw:inline(raw).replace(/import\('(\.[^']+)'\)/g,(_,v)=>"import('chem/"+path.posix.normalize(dir+'/'+v)+"')").replace(/from '(\.[^']+)'/g,(_,v)=>"from 'chem/"+path.posix.normalize(dir+'/'+v)+"'")
  imports['chem/'+dir+'/'+f]='data:text/javascript;base64,'+Buffer.from(src).toString('base64')
 }
}
const css=inline(read('style.css').replace('@import url("ui/pages.css");',()=>read('ui/pages.css')).replace('@import url("ui/organic.css");',()=>read('ui/organic.css')))
const source=read('SOURCES.md').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const resources=read('vendor/resources.json').replaceAll('<','\\u003c')
const licenses=['vendor/OCL-LICENSE.txt','vendor/InChI-LICENSE.txt'].map(read).join('\n').replaceAll('<','&lt;')
const html=inline(read('index.html')).replace(/<script id="local">.*?<\/script>/,'').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace('<script type="module" src="ui/app.js"></script>',()=>'<script type="application/json" id="resources">'+resources+'</script><template id="licenses">'+licenses+'</template><template id="sources">'+source+'</template><script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">import "chem/ui/app.js"</script>')
 .replace('</html>','<!--\\n'+read('assets/Inter-LICENSE.txt').replaceAll('--','—')+'\\n--></html>')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',html)
console.log('Built standalone dist/index.html · '+Math.round(Buffer.byteLength(html)/1024)+' KiB')
writeFileSync('dist/Organic.html','<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=index.html#organic"><title>ChemOlympiad</title><a href="index.html#organic">Organic Chemistry Center</a>')
