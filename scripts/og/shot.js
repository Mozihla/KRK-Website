const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
for(const k of ['console','kredit']){await p.goto('file://'+process.cwd()+'/'+k+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:k+'.png'});}
await b.close()})();
