import {expect,test} from '@playwright/test';

function gate(){
 let release!:()=>void;
 const wait=new Promise<void>(resolve=>{release=resolve;});
 return {wait,release};
}

test('Первый кадр с текстом использует оба фирменных шрифта',async({page})=>{
 const fonts=gate();
 await page.route('**/*.woff2',async route=>{
  if(route.request().url().includes('/brand/fonts/'))await fonts.wait;
  await route.continue();
 });
 await page.addInitScript(()=>{
  localStorage.setItem('keys-orbita-theme','dark');
  function checkFrame(){
   const root=document.querySelector('#root');
   if(root?.textContent&&getComputedStyle(root).visibility==='visible'){
    const loaded=Array.from(document.fonts).filter(face=>face.status==='loaded').map(face=>face.family);
    document.documentElement.dataset.firstFonts=loaded.join(' ');
   }else requestAnimationFrame(checkFrame);
  }
  requestAnimationFrame(checkFrame);
 });
 try{
  await page.goto('/?catalogue=booking-hotel#booking-flow',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.hotel-review-summary')).toBeAttached();
  await expect(page.locator('html')).toHaveAttribute('data-app-theme','dark');
  await expect(page.locator('#root')).toBeHidden();
  await expect(page.locator('#root')).toHaveCSS('opacity','0');
 }finally{fonts.release();}
 await expect(page.locator('#root')).toBeVisible();
 await expect(page.locator('#root')).toHaveCSS('opacity','1');
 for(const family of ['Onest','Unbounded'])await expect(page.locator('html')).toHaveAttribute('data-first-fonts',new RegExp(family));
});

test('Зависшая загрузка шрифта не блокирует приложение и не меняет вёрстку позже',async({page})=>{
 const fonts=gate();
 await page.route('**/Unbounded-Variable.woff2',async route=>{await fonts.wait;await route.continue();});
 try{
  await page.goto('/?catalogue=find#find',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.find-page h1')).toBeVisible();
  await expect(page.locator('#brand-fonts')).toHaveJSProperty('disabled',true);
 }finally{fonts.release();}
 await page.waitForLoadState('load');
 await expect(page.locator('#brand-fonts')).toHaveJSProperty('disabled',true);
});

test('Данные поиска доступны до загрузки фотографий, видимые фото догружаются',async({page})=>{
 const photos=gate();
 await page.route(/\.(jpg|webp|jpeg)$/i,async route=>{await photos.wait;await route.continue();});
 const first=page.locator('.hotel-list-card .photo-open img').first();
 try{
  await page.goto('/?catalogue=results#results',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.discovery-results')).toHaveAttribute('aria-busy','false',{timeout:3000});
  await expect(first).toHaveAttribute('src',/.+/);
  await expect(first).toHaveJSProperty('naturalWidth',0);
 }finally{photos.release();}
 await expect(first).toHaveCSS('opacity','1');
 const last=page.locator('.discovery-results > .hotel-list-card').last().locator('.photo-open img').first();
 await expect(last).not.toHaveAttribute('src',/.+/);
 await last.scrollIntoViewIfNeeded();
 await expect(last).toHaveCSS('opacity','1');
});
