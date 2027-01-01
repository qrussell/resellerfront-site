// Opens the page in a browser at many widths and checks layout, menu, themes, demos and links. Needs Playwright.
// RF_NODE: a file name inside a node_modules folder that has Playwright. RF_SHOTS: a folder for screenshots.
import {createRequire} from 'node:module';import path from 'node:path';import fs from 'node:fs';
const require=createRequire(process.env.RF_NODE||import.meta.url);const {chromium}=require('playwright');
const docs=path.resolve(import.meta.dirname,'../docs'),U='file://'+docs+'/index.html',S=process.env.RF_SHOTS;let bad=0,n=0;
const ok=(c,m,x='')=>{n++;if(!c){bad++;console.log('FAIL',m,x)}};
const html=fs.readFileSync(docs+'/index.html','utf8');
ok(fs.readFileSync(docs+'/CNAME','utf8').trim()==='resellerfront.cielocloud.org','CNAME');
ok(!/resellerfront-pro["'/)]/.test(html.replace(/resellerfront-pro\.zip/g,'')),'no link to the private add-on');
for(const[,f]of html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g))ok(fs.existsSync(docs+'/'+f),'file is there',f);
const b=await chromium.launch();
const open=async(w,q='',o={})=>{const c=await b.newContext({viewport:{width:w,height:900},...o});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));await p.goto(U+q,{waitUntil:'load'});return p};
await Promise.all([1440,1280,1024,981,980,861,860,761,760,390,360,320].map(async w=>{
  for(const t of['light','dark']){const p=await open(w,'?theme='+t);
    const r=await p.evaluate(()=>({o:document.documentElement.scrollWidth-document.documentElement.clientWidth,pos:getComputedStyle(document.querySelector('.site-header')).position,h:document.querySelector('.site-header').offsetHeight,c:document.documentElement.className,wide:[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('.rf-scroll,pre,.rf-awn,.rf-hid')).slice(0,3).map(e=>e.className||e.tagName)}));
    ok(r.o===0&&!r.wide.length,`no overflow ${w}`,JSON.stringify(r));ok(r.pos===(w>860?'sticky':'relative'),'header '+w,r.pos);ok(r.h<62,'header height '+w,r.h);ok(r.c.includes(t),'theme');ok(!p.errs.length,'no errors',p.errs.join());
    if(S&&[1440,860,390,320].includes(w)){await p.evaluate(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));await document.fonts.ready});await p.screenshot({path:`${S}/${w}-${t}.png`,fullPage:true})}
    if(w<=390&&t==='light'){const m=p.locator('[aria-controls=site-nav]');await m.click();ok(await p.locator('#site-nav').isVisible()&&await m.getAttribute('aria-expanded')==='true','menu opens');if(S)await p.screenshot({path:`${S}/menu-${w}.png`});await p.keyboard.press('Escape');ok(!await p.locator('#site-nav').isVisible(),'Escape closes');await m.click();await p.click('#site-nav a[href="#pro"]');ok(!await p.locator('#site-nav').isVisible(),'link closes')}
    await p.context().close()}}));
const p=await open(1280);const T=s=>p.textContent(s);
await p.click('.rf-theme');ok(await p.evaluate(()=>gpTheme.get())==='light','switch');await p.click('.rf-theme');await p.reload();ok(await p.evaluate(()=>gpTheme.get())==='dark','remembered');
await p.evaluate(()=>dispatchEvent(new CustomEvent('igp:scheme',{detail:{scheme:'light'}})));ok((await p.getAttribute('html','data-theme'))==='light','embed event');
for(const[f,n]of[[1,5],[2,4],[3,4],[4,4]]){await p.check('#rf-firm'+f);ok(await p.locator('.rf-firm:visible').count()===1&&await p.locator('.rf-firm-'+f).isVisible(),'company '+f);
  for(let i=n-1;i>=0;i--){const k=i||n;await p.check(`#rf-s${f}${i}`);const g=p.locator(`.rf-firm-${f} .rf-pane img`);ok(await p.locator(`.rf-firm-${f} .rf-pane img:visible`).count()===1&&await g.nth(k-1).isVisible(),`shop ${f}.${i}`);ok(await g.nth(k-1).evaluate(e=>e.decode().then(()=>e.naturalWidth===1440)),`picture ${f}.${i}`)}
  await p.check(`#rf-s${f}0`);ok(await p.locator(`.rf-firm-${f} .rf-awn`).evaluate(e=>getComputedStyle(e).backgroundImage!=='none'),'awning behind the counter '+f);const V=await p.inputValue('#rf-dfirm');ok(V===['print','tees','repair','drop'][f-1],'demo follows the company',V);await p.click('[data-send]');ok(await p.locator('[data-slip]').isVisible()===(f===3),'address to send a repair to');ok(await p.locator('[data-qty]').isVisible()===(f!==3),'quantity');await p.click('[data-approve]');for(let i=0;i<3;i++)await p.click('[data-next]');ok((await p.textContent('#demo [data-status]'))===(f===3?'Shipped back':'Shipped'),'last step '+f)}
await p.selectOption('#rf-dfirm','print');
ok(await p.locator('#demo [data-empty]').first().isVisible(),'demo starts empty');ok(!await p.locator('#demo [data-sent]:visible').count(),'nothing sent at first');ok(!await p.locator('#rf-pctrow').isVisible(),'no percentage at first');
await p.selectOption('#rf-item','Enamel mugs');await p.fill('#rf-qty','3');await p.click('[data-send]');ok((await T('#demo [data-keep]'))==='$129.00','share',await T('#demo [data-keep]'));ok(await p.isDisabled('[data-next]'),'waits for approval');
await p.click('[data-approve]');for(let i=0;i<3;i++)await p.click('[data-next]');ok((await T('#demo [data-status]'))==='Shipped','shipped');await p.check('[data-paid]');ok((await T('[data-cpay]'))==='Paid','paid');
await p.check('#rf-d1');ok(!await p.locator('#demo .rf-pro').first().isVisible(),'free view');await p.click('[data-reset]');ok(await p.isEnabled('[data-send]'),'start over');
await p.check('#rf-ff');ok(!await p.locator('#features [data-k=pro]').isVisible(),'filter free');await p.check('#rf-fp');ok(!await p.locator('#features [data-k=free]').first().isVisible(),'filter pro');
for(let i=1;i<=10;i++){await p.check('#rf-t'+i);ok(await p.locator('.rf-shots figure:visible').count()===1&&await p.locator('.rf-g'+i).isVisible(),'screen '+i)}
const set=(s,v)=>p.locator(s).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);
await p.check('#rf-w3');await set('#rf-p',200);await set('#rf-k',10);await set('#rf-n',5);ok((await T('#rf-v3'))==='$20'&&(await T('#rf-v4'))==='$900','percentage',await T('#rf-v4'));
await p.check('#rf-w1');await set('#rf-c',250);ok((await T('#rf-v1'))==='$250','price not below cost');
for(const[r,c]of[[20,'$199'],[21,'$349'],[80,'$599'],[160,'$999'],[320,'$1,699'],[321,'Ask us']]){await set('#rf-r',r);ok((await T('#rf-cost'))===c,'plan '+r,await T('#rf-cost'))}
ok((await p.evaluate(()=>[...document.querySelectorAll('a[href^="http"]')].filter(a=>a.target!=='_top').length))===0,'links leave the frame');
// Contrast of every text on its own background, in both themes
for(const t of['light','dark']){const q=await open(1280,'?theme='+t);const l=await q.evaluate(()=>{document.querySelectorAll('*').forEach(e=>e.style.transition='none');const P=c=>{const m=c.match(/[\d.]+/g).map(Number);return c.startsWith('color(')?[m[0]*255,m[1]*255,m[2]*255,m[3]??1]:[m[0],m[1],m[2],m[3]??1]},L=c=>[.2126,.7152,.0722].reduce((s,w,i)=>{const v=c[i]/255;return s+w*(v<=.03928?v/12.92:((v+.055)/1.055)**2.4)},0);const out=[];for(const e of document.querySelectorAll('main *,.site-header *,.rf-foot *')){if(![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())||!e.getClientRects().length||e.closest('.rf-hid,option'))continue;let b=e,bg;while(b&&((bg=P(getComputedStyle(b).backgroundColor))[3]<.8))b=b.parentElement;const a=L(P(getComputedStyle(e).color)),c=L(b?bg:[255,255,255]);const r=(Math.max(a,c)+.05)/(Math.min(a,c)+.05);if(r<4.5)out.push((e.className||e.tagName)+' '+e.textContent.trim().slice(0,24)+' '+r.toFixed(2))}return[...new Set(out)]});ok(!l.length,'contrast '+t,l.slice(0,12).join(' | '))}
const j=await open(390,'',{javaScriptEnabled:false});ok(await j.locator('#site-nav a').first().isVisible()&&await j.locator('#demo [data-keep]').isVisible()&&!await j.locator('.rf-theme').isVisible()&&!await j.locator('[data-send]').isVisible(),'works without scripts');
if(S){await j.screenshot({path:S+'/nojs.png',fullPage:true})}
await b.close();console.log(`${n-bad}/${n} passed`);process.exit(bad?1:0);
