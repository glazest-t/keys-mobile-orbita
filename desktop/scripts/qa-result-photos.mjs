import {createRequire} from 'node:module';

const require=createRequire(new URL('../../app/package.json',import.meta.url));
const {chromium,webkit,expect}=require('@playwright/test');
const engine=process.argv.includes('--webkit')?webkit:chromium;
const browser=await engine.launch({executablePath:process.env.DESKTOP_QA_BROWSER||engine.executablePath()});
const page=await browser.newPage({viewport:{width:1440,height:960}});
const cards=page.locator('.desktop-results-list > .hotel-list-card');
const offers=page.locator('.desktop-results-list > .results-special-offers');
const rail=offers.locator('.find-hotel-rail');
const errors=[];
page.on('pageerror',error=>errors.push(error.message));

async function checkList(scene,widths){
 const variant=scene==='results-style-sochi'?'full':'research';
 await page.goto(`http://127.0.0.1:5180/?variant=${variant}&catalogue=${scene}&guestProfile=yes&icons=new&text=edited#results`,{waitUntil:'domcontentloaded'});
 await expect(cards.first()).toBeVisible();
 await page.evaluate(()=>document.fonts.ready);
 for(const width of widths){
  await page.setViewportSize({width,height:960});
  const issues=await cards.evaluateAll(items=>items.flatMap(card=>{
   const rect=selector=>card.querySelector(selector)?.getBoundingClientRect();
   const photo=rect('.discovery-photo'),image=rect('.photo-open img'),info=rect('.hotel-list-card-info');
   const rating=rect('.discovery-rating'),price=rect('.discovery-price'),badge=rect('.hotel-card-stayed');
   const vertical=card.parentElement.getBoundingClientRect().width<560;
   const name=card.querySelector('h2').textContent;
   const failures=[];
   if(Math.abs(photo.width-image.width)>1||Math.abs(photo.height-image.height)>1)failures.push(name+' cropped frame');
   if(photo.width/photo.height>1.82||photo.height<190)failures.push(name+' short photo');
   if(vertical){
    if(photo.width<card.clientWidth-1||photo.bottom>info.top+1||badge?.bottom>photo.top+1)failures.push(name+' stacked layout');
   }else if(photo.width<card.clientWidth*.44||Math.abs(photo.height-info.height)>1||badge?.left<info.left){
    failures.push(name+' side layout');
   }
   if(price&&(rating?.right>price.left||price.right>info.right))failures.push(name+' price overlap');
   return failures;
  }));
  expect(issues,`${scene} at ${width}px`).toEqual([]);
  if(scene==='results'){
   const problems=await rail.evaluate(row=>{
    const bounds=row.getBoundingClientRect(),cards=Array.from(row.querySelectorAll('.hotel-list-card'));
    const top=cards[0].querySelector('.hotel-list-card-info').getBoundingClientRect().top;
    const previews=[];
    const problems=cards.flatMap(card=>{
     const rect=selector=>card.querySelector(selector).getBoundingClientRect();
     const frame=card.getBoundingClientRect(),photo=rect('.discovery-photo'),image=rect('.photo-open img');
     const visible=Math.min(frame.right,bounds.right)-Math.max(frame.left,bounds.left);
     const errors=[];
     if(visible>1&&visible<frame.width-1)previews.push(visible);
     if(photo.height<175||photo.width/photo.height>2||Math.abs(photo.height-image.height)>1)errors.push('photo size');
     if(Math.abs(photo.bottom-top)>1)errors.push('misaligned photo');
     if(rect('.discovery-rating').right>rect('.discovery-price').left)errors.push('price overlap');
     return errors;
    });
    if(previews.length!==1||previews[0]<40)problems.push('missing next hotel preview');
    if(bounds.width>=592&&bounds.width<896){
     const gap=parseFloat(getComputedStyle(cards[0].parentElement).columnGap);
     const half=(bounds.width-gap)/2;
     const growth=cards[0].getBoundingClientRect().width/half;
     if(growth<1.2||growth>1.3)problems.push('offer width');
     if(cards[1].getBoundingClientRect().left>=bounds.right||cards[1].getBoundingClientRect().right<=bounds.right)problems.push('second hotel preview');
    }
    return problems;
   });
   expect(problems,`Offers at ${width}px`).toEqual([]);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 console.log(`${scene}: ${await cards.count()} cards, ${widths.length} viewport sizes`);
}

try{
 // Keep the map column in place, without requiring the external map service for layout checks.
 if(!process.argv.includes('--live-map'))await page.route('https://mapgl.2gis.com/api/js/v1*',route=>route.abort());
 await checkList('sanatorium-results',[1024,1280,1536,1920]);
 await checkList('results-style-sochi',[1183,1184,1440,1600,1920]);
 await checkList('results',[768,900,1024,1100,1101,1183,1184,1200,1250,1280,1366,1500,1501,1536,1600,1680,1839,1840,1900,1901,1920,2048,2560,3200,3840,1440]);
 const offer=rail.locator('.hotel-list-card').first();
 await offers.evaluate(el=>el.scrollIntoView({block:'center'}));
 await offer.locator('.discovery-photo').hover();
 await offer.getByRole('button',{name:/Следующее фото/}).click();
 await expect(offer.locator('.photo-counter')).toHaveText(/^2 \/ /);
 await expect(rail).toHaveJSProperty('scrollLeft',0);
 await offers.getByRole('button',{name:'Следующие отели'}).click();
 await expect.poll(()=>rail.evaluate(row=>Math.abs(row.querySelectorAll('.hotel-list-card')[1].getBoundingClientRect().left-row.getBoundingClientRect().left))).toBeLessThan(1);
 await offers.getByRole('button',{name:'Предыдущие отели'}).click();
 await expect(rail).toHaveJSProperty('scrollLeft',0);
 await expect(offer.locator('.photo-counter')).toHaveText(/^2 \/ /);
 await offer.locator('.discovery-photo').hover();
 await offer.getByRole('button',{name:/Предыдущее фото/}).click();
 await expect(offer.locator('.photo-counter')).toHaveText(/^1 \/ /);
 await expect(page).toHaveURL(/#results$/);
 await cards.first().evaluate(el=>el.scrollIntoView({block:'center'}));
 const first=cards.first(),gallery=first.locator('.hotel-photo-carousel');
 const counter=first.locator('.photo-counter'),active=gallery.locator('.photo-open[tabindex="0"]');
 async function checkFrame(n){
  await expect(counter).toHaveText(new RegExp('^'+n+' /'));
  await expect.poll(()=>active.evaluate(el=>Math.abs(el.getBoundingClientRect().x-el.closest('.hotel-photo-carousel').getBoundingClientRect().x))).toBeLessThan(1);
 }
 await gallery.hover();
 await first.getByRole('button',{name:/Следующее фото/}).click();
 await checkFrame(2);
 await page.setViewportSize({width:1024,height:960});
 await checkFrame(2);
 await gallery.hover();
 await first.getByRole('button',{name:/Предыдущее фото/}).click();
 await checkFrame(1);
 await active.press('ArrowRight');
 await checkFrame(2);
 await page.setViewportSize({width:1920,height:960});
 await checkFrame(2);
 const box=await gallery.boundingBox();
 await page.mouse.move(box.x+box.width*.8,box.y+box.height*.4);
 await page.mouse.down();
 await page.mouse.move(box.x+box.width*.15,box.y+box.height*.4,{steps:18});
 await page.waitForTimeout(220); // Release without momentum.
 await page.mouse.up();
 await checkFrame(3);
 await expect(page).toHaveURL(/#results$/);
 await active.click();
 await expect(page.getByRole('button',{name:'К списку отелей',exact:true})).toBeVisible();
 expect(errors).toEqual([]);
 console.log(`${engine.name()}: arrows, keyboard, resize, drag and hotel link OK`);
}finally{
 await browser.close();
}
