const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path')
const root=__dirname,ty={'.js':'text/javascript','.html':'text/html','.png':'image/png'}
const s=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':ty[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage()
 p.on('console',m=>['error','log'].includes(m.type())&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message))
 await p.goto(`http://127.0.0.1:${s.address().port}/index.html?w=${process.argv[4]||720}&h=${process.argv[5]||1280}`);await p.waitForFunction('window.loaded')
 const u=await p.evaluate(fs.readFileSync(process.argv[2],'utf8'));fs.writeFileSync(process.argv[3],Buffer.from(u.split(',')[1],'base64'));await b.close();s.close()})
