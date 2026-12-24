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

test('Цена из выдачи при оплате уменьшается на сумму списанных баллов',async({page})=>{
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
 const rubles=(text:string)=>Number(text.replace(/\D/g,''));
 const discount=rubles(await page.locator('.booking-points:visible').getByRole('status').innerText());
 expect(discount).toBeGreaterThan(0);
 const discountedPrice=rubles(price)-discount;
 await expect.poll(async()=>rubles(await due.innerText())).toBe(discountedPrice);
 await toggle.click();
 await expect(due).toHaveText(price);
 await toggle.click();
 await expect.poll(async()=>rubles(await due.innerText())).toBe(discountedPrice);
});

test('Списание баллов в расчёте брони меняется только после применения',async({page})=>{
 await page.goto('/?variant=current&icons=new&text=edited&catalogue=booking-checkout#booking-flow');
 const card=page.locator('.checkout-cost-card:visible');
 const points=card.getByRole('region',{name:'Баллы',exact:true});
 const toggle=points.getByRole('switch',{name:'Списать баллы'});
 const edit=points.getByRole('button',{name:/Изменить списание/});
 const sheet=page.getByRole('dialog',{name:'Списание баллов'});
 const amount=sheet.getByLabel('Сколько баллов списать');
 const apply=sheet.getByRole('button',{name:'Применить'});
 const due=async()=>Number((await page.locator('.checkout-pay-amount:visible').innerText()).replace(/\D/g,''));
 await expect(toggle).toHaveAttribute('aria-checked','true');
 await expect(card.getByText('Оплата баллами',{exact:true})).toHaveCount(0);
 const initial=await due();
 await edit.click();
 await amount.fill('1500');
 await page.keyboard.press('Escape');
 await expect(sheet).toBeHidden();
 expect(await due()).toBe(initial);
 await edit.click();
 await amount.fill('999999');
 await expect(apply).toBeDisabled();
 await amount.fill('1500');
 await apply.click();
 await expect(sheet).toBeHidden();
 const partial=await due();
 await toggle.click();
 await expect.poll(due).toBe(partial+1500);
 await toggle.click();
 await expect.poll(due).toBe(partial);
 await edit.click();
 await sheet.getByRole('button',{name:'Максимум'}).click();
 await apply.click();
 await expect.poll(due).toBe(initial);
});

test('Вкладки выбора путёвок появляются только для нескольких гостей',async({page})=>{
 await page.goto('/?variant=current&icons=new&text=edited&catalogue=sanatorium-vouchers#booking-flow');
 const tabs=page.locator('.spa-program-header .spa-seats button');
 const edit=page.getByRole('button',{name:/Изменить даты и гостей/});
 const apply=page.getByRole('button',{name:/Применить поиск/});
 await expect(tabs).toHaveCount(2);
 await edit.click();
 await page.getByRole('button',{name:'Уменьшить: Взрослые'}).click();
 await apply.click();
 await expect(page.locator('.spa-program-header .spa-seats')).toHaveCount(0);
 await page.getByRole('button',{name:'Выбрать Семейный отдых · Взрослый',exact:true}).click();
 await expect(page.getByRole('button',{name:'Перейти к данным брони'})).toBeEnabled();
 await edit.click();
 await page.getByRole('button',{name:'Увеличить: Дети'}).click();
 await page.locator('.guest-fields').getByRole('button',{name:'5',exact:true}).click();
 await apply.click();
 await expect(tabs).toHaveCount(2);
 await expect(tabs.first()).toContainText('Семейный отдых');
 await expect(tabs.last()).toContainText('Ребёнок 5 лет');
 await expect(tabs.last()).toHaveAttribute('aria-pressed','true');
});

test('В санатории сумма и кнопка сохраняют оформление от выбора путёвок до оплаты',async({page})=>{
 await page.setViewportSize({width:360,height:800});
 await page.goto('/?variant=current&icons=new&text=edited&catalogue=sanatorium-vouchers#booking-flow');
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const total=page.locator('.flow-fixed-footer .booking-footer');
 const style=async(checkout=false)=>{
  const root=checkout?page.locator('[data-flow-current=true] .booking-legal-card'):total;
  return root.evaluate(el=>{
   const amount=el.querySelector<HTMLElement>('.room-program-sum strong,.resort-guest-total strong,.booking-services-total strong,.checkout-pay-amount')!;
   const action=el.querySelector<HTMLElement>('.k-button')!;
   const font=(node:HTMLElement)=>{
    const s=getComputedStyle(node);
    return [s.fontFamily,s.fontSize,s.lineHeight,s.fontWeight,s.letterSpacing];
   };
   const rect=action.getBoundingClientRect();
   return {price:font(amount),right:Math.round(amount.getBoundingClientRect().right-rect.right),
    button:font(action),width:action.offsetWidth,height:action.offsetHeight};
  });
 };
 await button('Выбрать Семейный отдых · Взрослый 1').click();
 await button('К следующему гостю').click();
 await button('Выбрать Спа-отдых · Взрослый 2').click();
 const original=await style();
 const price=await total.locator('.room-program-sum strong').innerText();
 await button('Перейти к данным брони').click();
 await expect(total.locator('.resort-guest-total strong')).toHaveText(price);
 expect(await style()).toEqual(original);
 const guestPrices=page.locator('[data-flow-current=true] .spa-guest-price strong');
 const guestAmounts=await guestPrices.allTextContents();
 expect(guestAmounts).toHaveLength(2);
 await page.locator('.booking-add-guest').click();
 await page.locator('.additional-guest-form .k-button.primary').click();
 await page.getByRole('button',{name:/^Добавить услуги к поездке/}).click();
 await expect(total.locator('.booking-services-total')).toBeVisible();
 expect(await style()).toEqual(original);
 await button('Готово').click();
 await button('Продолжить').click();
 await expect(guestPrices).toHaveText(guestAmounts);
 const amount=page.locator('.checkout-pay-amount');
 await expect(amount).toBeVisible();
 expect(await style(true)).toEqual(original);
 await expect(page.locator('.checkout-payment-split dd')).toHaveCount(2);
 await page.getByText('Полностью',{exact:true}).click();
 await expect(page.locator('.checkout-payment-split dd')).toHaveCount(1);
 await page.getByRole('switch',{name:'Списать баллы'}).click();
 await expect(amount).toHaveText(price);
 expect(await style(true)).toEqual(original);
});

test('На развёрнутой карте скидка и обе цены совпадают с карточкой в выдаче',async({page})=>{
 await page.goto('/?catalogue=results-style-petersburg&variant=current&text=edited#results');
 const listPrice=page.locator('.hotel-list-card[data-hotel-id="spb-severnaya"] .discovery-price').first();
 await expect(listPrice.locator('b')).toHaveText('−5%');
 const original=await listPrice.locator('s').innerText();
 const current=await listPrice.locator('strong').innerText();
 await page.getByRole('button',{name:'Развернуть карту',exact:true}).click();
 const card=page.locator('.expanded-results-map .map-hotel-card');
 await expect(card).toContainText('Северная сюита');
 await expect(card.locator('.discovery-price s')).toHaveText(original);
 await expect(card.locator('.discovery-price strong')).toHaveText(current);
 await expect(card.locator('.discovery-price b')).toHaveText('−5%');
});

test('В избранном на карте видны скидка и цена до скидки',async({page})=>{
 await page.goto('/?catalogue=favorite-map&variant=current&text=edited#favorite-map');
 const card=page.locator('.favorite-map .map-hotel-card');
 await expect(card).toContainText('Mantera Resort & Congress');
 await expect(card.locator('.discovery-price b')).toHaveText('−5%');
 await expect(card.locator('.discovery-price s')).toContainText('₽');
});

test('Мини-карта выдачи и карта отеля следуют общей теме до разворачивания',async({page})=>{
 await page.route('https://mapgl.2gis.com/api/js/**',route=>route.abort());
 await page.emulateMedia({colorScheme:'dark'});
 await page.goto('/?catalogue=results-style-petersburg&variant=current&theme=system#results');
 const preview=page.locator('.source-map .gis-map').first();
 await expect(preview).toHaveAttribute('data-map-style','maps/keys-dark.json');
 await page.emulateMedia({colorScheme:'light'});
 await expect(preview).toHaveAttribute('data-map-style','maps/keys-light.json');
 await page.goto('/?catalogue=booking-hotel&variant=current&theme=dark#booking-flow');
 await expect(page.locator('.nearby-hotel-preview .gis-map').first()).toHaveAttribute('data-map-style','maps/keys-dark.json');
});
