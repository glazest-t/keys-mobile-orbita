import {createRequire} from 'node:module';const require=createRequire(new URL('../../app/package.json',import.meta.url));const {chromium,expect}=require('@playwright/test');
const browser=await chromium.launch({executablePath:process.env.DESKTOP_QA_BROWSER||chromium.executablePath(),args:['--enable-unsafe-swiftshader']});const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:5180/?catalogue=booking-hotel#booking-flow');await page.waitForFunction(()=>document.documentElement.dataset.catalogueStatus==='ready');await page.locator('.room-rate-price button').first().click();
const methods=page.getByRole('group',{name:'Способы оплаты',exact:true}),plans=page.getByRole('group',{name:'Размер оплаты картой',exact:true}),footer=page.locator('.booking-footer.checkout-cta'),now=footer.locator('.booking-total-details strong');
const money=text=>Number(text.replace(/[^0-9]/g,''));
const nights=parseInt(await footer.locator('.desktop-cart-dates p').innerText(),10);
const points=footer.getByRole('switch',{name:/Списать баллы/});
const cashAfterPoints=money(await now.innerText());
if(await points.getAttribute('aria-checked')==='true')await points.click();
const full=money(await now.innerText());
const spent=full-cashAfterPoints;
await expect(plans).toHaveCount(0);await methods.getByRole('button',{name:/^Картой/}).click();await expect(plans).toBeVisible();await expect(plans.getByRole('button',{name:'Полностью',exact:true})).toHaveAttribute('aria-pressed','true');
await plans.getByRole('button',{name:'Предоплата 30%',exact:true}).click();await expect.poll(async()=>money(await now.innerText())).toBe(Math.round(full*.3));await expect(footer).toContainText('В отеле');await expect(footer).toContainText(new Intl.NumberFormat('ru-RU').format(full-Math.round(full*.3)));
await plans.scrollIntoViewIfNeeded();await page.waitForTimeout(400);await page.screenshot({path:'../.desktop-work/qa/card-payment-percent30.png'});
await plans.getByRole('button',{name:'Предоплата за первые сутки',exact:true}).click();await expect.poll(async()=>money(await now.innerText())).toBe(Math.round(full/nights));
if(spent){
 await points.click();
 await expect.poll(async()=>money(await now.innerText())).toBe(Math.max(0,Math.round(full/nights)-spent));
 await points.click();
}
await methods.getByRole('button',{name:/^СБП/}).click();await expect(plans).toHaveCount(0);await expect.poll(async()=>money(await now.innerText())).toBe(full);
await methods.getByRole('button',{name:/^Картой/}).click();await expect(plans.getByRole('button',{name:'Предоплата за первые сутки',exact:true})).toHaveAttribute('aria-pressed','true');await plans.getByRole('button',{name:'Полностью',exact:true}).click();await expect.poll(async()=>money(await now.innerText())).toBe(full);
await page.setViewportSize({width:1024,height:720});await plans.scrollIntoViewIfNeeded();await page.waitForTimeout(400);await page.screenshot({path:'../.desktop-work/qa/card-payment-1024.png'});if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Overflow');
// Two resort plans should fill the row and keep both labels and indicators still.
await page.goto('http://127.0.0.1:5180/?variant=current&icons=new&text=edited&catalogue=sanatorium-vouchers#booking-flow');
const button=name=>page.getByRole('button',{name,exact:true});
await button('Выбрать Семейный отдых · Взрослый 1').click();
await button('К следующему гостю').click();
await button('Выбрать Спа-отдых · Взрослый 2').click();
await button('Перейти к данным брони').click();
const resortPlans=page.getByRole('group',{name:'Размер оплаты',exact:true});
await expect(resortPlans.getByRole('button')).toHaveCount(2);
await expect(methods.getByRole('button',{name:/При заселении/})).toHaveCount(0);
const positions=()=>resortPlans.evaluate(group=>{
 const box=group.getBoundingClientRect();
 return Array.from(group.querySelectorAll('button'),option=>{
  const [label,mark]=option.children;
  const rect=option.getBoundingClientRect();
  return {x:rect.x-box.x,y:rect.y-box.y,width:rect.width,height:rect.height,
   label:label.getBoundingClientRect().x-box.x,mark:mark.getBoundingClientRect().x-box.x};
 });
});
const payable=footer.locator('.resort-payment-total strong');
await expect(points).toHaveAttribute('aria-checked','true');
const discount=footer.locator('.cart-points-value strong');
const editPoints=footer.getByRole('button',{name:/Изменить списание/});
const maximum=money(await discount.innerText());
expect(maximum).toBeGreaterThan(1500);
expect(money(await payable.innerText())).toBe(11500-maximum);
await editPoints.click();
const input=page.getByLabel('Сколько баллов списать');
await input.fill(String(maximum+1));
await expect(button('Применить')).toBeDisabled();
await input.fill('1500');
await button('Применить').click();
await expect.poll(async()=>money(await payable.innerText())).toBe(10000);
await editPoints.click();
await button('Максимум').click();
await button('Применить').click();
await expect.poll(async()=>money(await payable.innerText())).toBe(11500-maximum);
await points.click();
await expect.poll(async()=>money(await payable.innerText())).toBe(11500);
for(const width of [1440,1024,820]){
 await page.setViewportSize({width,height:800});
 await resortPlans.scrollIntoViewIfNeeded();
 await expect.poll(async()=>{const [a,b]=await positions();return width===820?a.y<b.y:a.y===b.y;}).toBe(true);
 const before=await positions();
 for(const option of before)expect(option.mark).toBeLessThan(option.label);
 const groupWidth=await resortPlans.evaluate(el=>el.clientWidth);
 expect(before[1].x+before[1].width).toBeGreaterThan(groupWidth-12);
 await button('Полностью').click();
 await expect.poll(async()=>money(await payable.innerText())).toBe(80500);
 await expect(footer.locator('.desktop-cart-pay-later')).toHaveCount(0);
 expect(await positions()).toEqual(before);
 await button('Предоплата за первые сутки').click();
 await expect.poll(async()=>money(await payable.innerText())).toBe(11500);
 expect(money(await footer.locator('.desktop-cart-pay-later strong').innerText())).toBe(69000);
 expect(await positions()).toEqual(before);
}
await methods.getByRole('button',{name:/^Картой/}).click();
await expect(button('Предоплата за первые сутки')).toHaveAttribute('aria-pressed','true');
await page.goto(new URL('/?catalogue=booking-checkout#booking-flow',process.env.MOBILE_QA_URL||'http://127.0.0.1:5173').href);await page.waitForFunction(()=>document.documentElement.dataset.catalogueStatus==='ready');await page.locator('.payment-choice').filter({hasText:'Банковская карта'}).click();await expect(plans).toBeVisible();await expect(plans.getByRole('button')).toHaveCount(3);
if(errors.length)throw Error(errors.join('\n'));console.log('PASS card plans: full, night, 30%, hotel remainder, switching methods, resort payment layout, mobile');await browser.close();
