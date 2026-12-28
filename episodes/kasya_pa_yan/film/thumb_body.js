window.grab=()=>{t=1.1;l=1;x=.5;clock.t=t;reset();dayIn();sunAt(0,1.4,2,5,[.35,.6,.8]);hemi.intensity=2.0;B.gar.visible=B.mid.visible=B.glass.visible=false
 const d=act('drv','m_idle_neutral_01',.10,.18,1.72);d.turn('Spine',0,.12);d.look(-.05,-.08,.10);shock(d,1,1.15,0,0);d.ik('L',V(.52,1.62,2.02),V(1,-.8,0));d.hand('L',V(.1,1,.15));
 const h=act('hero','m_idle_neutral_01',-.22,.24,1.50);h.turn('Spine',0,.1,-.10);h.look(.22,.02,.20);creep(h,{mouth:.55,gy:.30,bl:0})
 cow(.37,.50,.42,0,.95,.08,-.25)
 ;[['stu',-.52,.30,1.25,.25],['lolo',-.12,.46,.95,.05],['grd',-.62,.52,.85,.3],['lola',.66,.10,1.35,-.35]].forEach(([k,X,y,z,r],i)=>{const a=act(k,idl(k),X,y,z);a.look(r,.02,-r*.6);shock(a,.8,.5+.1*i,r*.4)})
 key.intensity=2.6;key.position.set(.2,1.5,3.2);key.target.position.set(0,1.8,1.6);look([.03,1.76,3.12],[.02,1.86,1.6],53,-.03);S.updateMatrixWorld(true);R.render(S,cam);return R.domElement.toDataURL('image/jpeg',.95).split(',')[1]}
window.loaded=1
