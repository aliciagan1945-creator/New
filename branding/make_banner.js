// node make_banner.js <folder with the sprites and fonts> : writes youtube_banner.png
const {chromium}=require('playwright'),fs=require('fs'),d=process.argv[2]; fs.copyFileSync(__dirname+'/banner.html',d+'/banner.html');
(async()=>{ const b=await chromium.launch(),p=await b.newPage({viewport:{width:2560,height:1440}}); await p.goto('file://'+d+'/banner.html'); await p.waitForFunction(()=>document.title=='ok'); await p.waitForLoadState('networkidle'); await p.screenshot({path:__dirname+'/youtube_banner.png'}); await b.close(); })();
