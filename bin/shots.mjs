// Draws the icons and the sharing picture from the page's own logo. Needs Playwright.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';
const require=createRequire(process.env.RF_NODE||import.meta.url);const {chromium}=require('playwright');
const docs=path.resolve(import.meta.dirname,'../docs'),html=fs.readFileSync(docs+'/index.html','utf8');
const svg=html.match(/class="brand"[^>]*>(<svg[\s\S]*?<\/svg>)/)[1].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
const b=await chromium.launch(),p=await b.newPage();
for(const n of[32,180]){await p.setViewportSize({width:n,height:n});await p.setContent(`<style>body{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${n===180?svg.replace('rx="7"','rx="0"'):svg}`);await p.screenshot({path:`${docs}/assets/icon-${n}.png`,omitBackground:true})}
await p.setViewportSize({width:1200,height:630});
const img='data:image/webp;base64,'+fs.readFileSync(docs+'/assets/shop-maple.webp','base64');
await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@500;800"><style>body{margin:0;background:#17121f;color:#f3eff8;font-family:Gabarito,sans-serif;overflow:hidden;height:630px}h1{font-size:112px;font-weight:800;letter-spacing:-.035em;margin:44px 60px 0;line-height:1}p{font-size:36px;margin:12px 62px 34px;font-weight:500}.a{height:74px;margin:0 48px;position:relative;z-index:1;background:repeating-linear-gradient(90deg,#a8401f 0 40px,#f4e3d8 40px 80px);-webkit-mask:linear-gradient(#000 0 0) top/100% 54px no-repeat,radial-gradient(circle 20px at 50% 0,#000 97%,transparent) bottom left/40px 20px repeat-x}img{display:block;width:1080px;margin:-22px auto 0}</style><h1>ResellerFront</h1><p>A website for every reseller. You do the work behind the counter.</p><div class="a"></div><img src="${img}">`);
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);await p.screenshot({path:docs+'/assets/og.png'});await b.close();
