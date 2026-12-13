import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const root=fileURLToPath(new URL('.',import.meta.url)),port=Number(process.env.PORT||4173)
const mime={'.json':'application/json','.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain','.md':'text/plain'}
export const server=createServer(async(req,res)=>{
 try{
  let f=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1))||'index.html'
  if(!/^(?:(?:assets|data|ui|engine|vendor)\/[\w.-]+|index.html|style.css|SOURCES.md|README.md)$/.test(f)||!mime[path.extname(f)])throw Error()
  const data=await readFile(path.join(root,f))
  res.writeHead(200,{'Content-Type':mime[path.extname(f)]+(path.extname(f)==='.woff2'?'':'; charset=utf-8'),'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});res.end(data)
 }catch{res.writeHead(404);res.end('Not found')}
})
server.listen(port,'127.0.0.1',()=>console.log('ChemOlympiad  http://127.0.0.1:'+server.address().port))
