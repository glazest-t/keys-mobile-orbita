import {expect,test} from '@playwright/test';

for(const [text,title] of [['standard','Условия тарифа'],['edited','Что входит в тариф']]){
 test('Описание тарифа из каталога · '+text,async({page})=>{
  await page.goto('/?catalogue=room-rate&text='+text+'#booking-flow');
  await expect(page.getByRole('dialog',{name:title})).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-catalogue-status','ready');
 });
}

test('Демонстрационную бронь можно оплатить в текущий день',async({page})=>{
 await page.goto('/?catalogue=trip-awaiting-payment&text=standard#trips');
 await page.getByRole('button',{name:'Оплатить',exact:true}).click();
 await page.getByRole('dialog',{name:'Оплата бронирования'}).getByRole('button',{name:/^Оплатить /}).click();
 await expect(page.locator('.trip-home:visible').first()).toContainText('Бронь подтверждена');
});

test('Для заезда сегодня нельзя выбрать платный час в прошлом',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-17T11:00:00Z'));
 await page.goto('/?catalogue=booking-guest#booking-flow');
 await page.getByRole('button',{name:/Изменить время заезда/}).click();
 await expect(page.getByRole('radio',{name:/09:00/})).toBeDisabled();
 await expect(page.getByRole('radio',{name:/15:00/})).toBeEnabled();
});

test('Цена с баллами сохраняется от выдачи до оплаты',async({page})=>{
 await page.goto('/?catalogue=results&text=edited&variant=november#results');
 const card=page.locator('.hotel-list-card[data-hotel-id="orbit-sea"]').first();
 const price=await card.locator('.discovery-price strong').innerText();
 expect(price).toContain('₽');
 await card.locator('h2').click();
 await expect(page.locator('.hotel-price-value strong').first()).toHaveText(price);
 await page.getByRole('button',{name:'Выбрать номер',exact:true}).first().click();
 await expect(page.locator('.room-current-price strong').first()).toHaveText(price);
 await page.getByRole('button',{name:/^Выбрать Гибкий без питания · Стандарт с балконом/}).first().click();
 await expect(page.locator('.guest-cta .booking-total-details strong').first()).toHaveText(price);
 await page.getByRole('button',{name:'Продолжить',exact:true}).first().click();
 const toggle=page.getByRole('switch',{name:/Списать баллы/}).first();
 const due=page.locator('.checkout-pay-amount').last();
 await expect(toggle).toHaveAttribute('aria-checked','true');
 await expect(due).toHaveText(price);
 await toggle.click();
 await expect(due).not.toHaveText(price);
 const rubles=(text:string)=>Number(text.replace(/\D/g,''));
 expect(rubles(await due.innerText())).toBeGreaterThan(rubles(price));
 await toggle.click();
 await expect(due).toHaveText(price);
});
