import {expect,test} from '@playwright/test';

test('regular tariffs show a static service count above the link to tariff terms',async({page})=>{
 await page.goto('/?catalogue=booking-rooms&variant=november&text=edited#booking-flow');
 const rates=page.getByRole('region',{name:'Тарифы: Стандарт с балконом',exact:true});
 const terms=page.getByRole('dialog',{name:'Что входит в тариф',exact:true});
 const included=terms.getByRole('region',{name:'Включено в тариф',exact:true});
 const roomServices=['Wi-Fi в номере','Уборка номера'];

 const noMeal=rates.getByRole('heading',{name:'Гибкий без питания',exact:true}).locator('..');
 const count=noMeal.getByText('Включено 2 услуги',{exact:true});
 await expect(count).toBeVisible();
 await expect(count).toHaveJSProperty('tabIndex',-1);
 await expect(noMeal.getByRole('button',{name:/Включено/})).toHaveCount(0);
 await expect(noMeal.locator('.room-rate-inclusions-tag + button')).toHaveAccessibleName('Что входит в тариф');
 await count.click();
 await expect(terms).toBeHidden();
 await noMeal.getByRole('button',{name:'Что входит в тариф',exact:true}).click();
 await expect(included.locator('.room-feature strong')).toHaveText(roomServices);
 await page.keyboard.press('Escape');
 await expect(terms).toBeHidden();

 const breakfast=rates.getByRole('heading',{name:'Гибкий с завтраком',exact:true}).locator('..');
 const withBreakfast=['Завтрак',...roomServices];
 await expect(breakfast.getByText('Включено 3 услуги',{exact:true})).toBeVisible();
 await breakfast.getByRole('button',{name:'Что входит в тариф',exact:true}).click();
 await expect(included.locator('.room-feature strong')).toHaveText(withBreakfast);
 await page.keyboard.press('Escape');
 await breakfast.getByRole('button',{name:/^Выбрать/}).click();
 await page.getByRole('heading',{name:'Данные брони',exact:true}).waitFor();
 const summary=page.locator('.booking-summary-inclusions').filter({visible:true});
 await summary.getByText('Включено в тариф',{exact:true}).click();
 await expect(summary.getByRole('listitem')).toHaveText(withBreakfast);
});
