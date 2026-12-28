// episode.js exports THUMB; this draws it to thumbnail.png and thumbnail.jpg (1080x1920)
const{chromium}=require('playwright'),fs=require('fs'),http=require('http'),p=require('path');(async()=>{
const s=http.createServer((q,r)=>{const f=p.join(__dirname,q.url=='/'?'index.html':q.url);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.ttf':'font/ttf','.json':'application/json'}[p.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(r)}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),g=await b.newPage();g.on('pageerror',e=>console.log(e.message));await g.goto(`http://localhost:${s.address().port}/`);await g.waitForFunction('window.ready');
const d=await g.evaluate(async()=>{window.NOCAP=1;const{fig}=await import('./cast.js'),{SH,THUMB:Q}=await import('./episode.js');if(!Q)throw Error('episode.js has no THUMB');const load=u=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.src=u});
 const mk=()=>{const C=document.createElement('canvas');C.width=1080;C.height=1920;return[C,C.getContext('2d')]},[C,c]=mk(),bg=await load(renderFrame(Q.frame??SH.find(s=>s.thumb).a));c.drawImage(bg,0,0);
 let q=c.createRadialGradient(540,880,150,540,900,900);q.addColorStop(0,'rgba(255,226,150,.42)');q.addColorStop(.55,'rgba(40,50,120,.05)');q.addColorStop(1,'rgba(10,14,50,.55)');c.fillStyle=q;c.fillRect(0,0,1080,1920);
 // lightning bolt
 if(Q.bolt){c.save();c.translate(150,-30);c.shadowColor='#CFE0FF';c.shadowBlur=50;c.fillStyle='#F4F8FF';c.beginPath();for(const[x,y]of[[40,-10],[-60,190],[0,180],[-75,400],[95,150],[30,160],[110,-10]])c.lineTo(x,y);c.fill();c.restore()}
 const[O,o]=mk();for(const a of Q.cast){o.save();o.translate(a.x,a.y);o.scale(a.s,a.s);if(a.r)o.rotate(a.r);a.d?a.d(o):fig(o,a.n,a.o);o.restore()}
 const[M,m]=mk();m.drawImage(O,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#fff';m.fillRect(0,0,1080,1920);
 c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=40;c.drawImage(M,0,8);c.restore();for(let a=0;a<48;a++)c.drawImage(M,Math.cos(a/48*6.283)*14,Math.sin(a/48*6.283)*14);c.drawImage(O,0,0);
 if(Q.rain)for(let i=0;i<70;i++){const x=(i*397)%1200-40,y=(i*733)%1500-60,l=70+i%4*30;c.lineCap='round';c.lineWidth=3+i%3;c.strokeStyle=`rgba(228,238,255,${.35+i%4*.1})`;c.beginPath();c.moveTo(x,y);c.lineTo(x-l*.14,y+l);c.stroke()}
 q=c.createLinearGradient(0,1240,0,1920);q.addColorStop(0,'rgba(8,10,36,0)');q.addColorStop(.3,'rgba(8,10,36,.72)');q.addColorStop(.6,'rgba(8,10,36,.97)');q.addColorStop(1,'rgba(8,10,36,1)');c.fillStyle=q;c.fillRect(0,1240,1080,680);
 c.textAlign='center';c.lineJoin='round';const T=(t,y,col,W)=>{let z=220;do{c.font=`${--z}px M`}while(c.measureText(t).width>W);c.save();c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=18;c.shadowOffsetY=9;c.lineWidth=32;c.strokeStyle='#0A0612';c.strokeText(t,540,y);c.restore();c.fillStyle=col;c.fillText(t,540,y)};
 for(const[w,y,col]of Q.lines)T(w,y,col||'#fff',940);return C.toDataURL('image/png')});
fs.writeFileSync('thumbnail.png',Buffer.from(d.split(',')[1],'base64'));require('child_process').execSync('ffmpeg -v error -y -i thumbnail.png -q:v 2 thumbnail.jpg');console.log('thumbnail.png + .jpg');await b.close();s.close()})()
