// node render.js "30,215,300" stills      single frames
// node render.js "0-899,1200-1300" frames [tabs]
// node render.js all|missing frames [tabs]   whole video, or only the frames not in the folder yet
// node render.js pops frames                 re-render only the close-up pop frames
// also writes shots.json (cuts + total) for check.py and finish.sh
const{chromium}=require('playwright'),fs=require('fs'),http=require('http'),p=require('path');
(async()=>{let fr=[];const AL=/^(all|missing|pops)$/.test(process.argv[2]);if(!AL)for(const q of process.argv[2].split(',')){const[a,b]=q.split('-').map(Number);for(let i=a;i<=(b??a);i++)fr.push(i)}const PO=AL;const N=PO?+(process.argv[4]||3):fr.length<24?1:+(process.argv[4]||3),out=process.argv[3]||'frames';fs.mkdirSync(out,{recursive:true});
const s=http.createServer((q,r)=>{const f=p.join(__dirname,q.url.split('?')[0]=='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.json':'application/json','.ttf':'font/ttf'}[p.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(r)}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const t0=Date.now();
{const g=await b.newPage();g.on('pageerror',e=>console.log('ERR',e.message));await g.goto(`http://localhost:${s.address().port}/`);await g.waitForFunction('window.ready',{timeout:60000});const M=await g.evaluate(()=>({cuts:CUTS.filter(c=>c<TOTAL),total:TOTAL,pops:POPS()}));fs.writeFileSync('shots.json',JSON.stringify({cuts:M.cuts,total:M.total}));
if(AL){const all=[...Array(M.total).keys()],w=process.argv[2];fr=w=='pops'?M.pops:w=='all'?all:all.filter(f=>!fs.existsSync(`${out}/${String(f).padStart(4,'0')}.jpg`))}await g.close()}
await Promise.all([...Array(N).keys()].map(async i=>{const g=await b.newPage();g.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));g.on('console',m=>m.type()=='error'&&console.log(m.text()));await g.goto(`http://localhost:${s.address().port}/`);await g.waitForFunction('window.ready',{timeout:60000});
 for(let j=i;j<fr.length;j+=N){const d=await g.evaluate(f=>renderFrame(f),fr[j]).catch(e=>{console.log('F',fr[j],e.message.slice(0,300));return''});if(d)fs.writeFileSync(`${out}/${String(fr[j]).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}}));
console.log(fr.length,'frames',(Date.now()-t0)/1000,'s');await b.close();s.close()})();
