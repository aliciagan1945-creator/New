// node make_profile.js <folder with the sprites and fonts> : writes profile_picture.png
const {chromium}=require('playwright'),fs=require('fs'),d=process.argv[2]; fs.copyFileSync(__dirname+'/profile.html',d+'/profile.html');
(async()=>{ const b=await chromium.launch(),p=await b.newPage({viewport:{width:1024,height:1024}}); await p.goto('file://'+d+'/profile.html'); await p.waitForFunction(()=>document.title=='ok'); await p.waitForLoadState('networkidle'); await p.screenshot({path:__dirname+'/profile_picture.png'}); await b.close(); })();
