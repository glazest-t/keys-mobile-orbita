import {expect,test} from '@playwright/test';

test('the selected trip plan puts relevant booking add-ons before unrelated services',async({page})=>{
 await page.goto('/?catalogue=results-style-sochi&variant=november&text=edited&guestProfile=yes#results');
 await page.getByRole('button',{name:/^Mantera Resort & Congress \d/}).click();
 await page.getByRole('button',{name:/^Выбрать номер от/}).click();
 await page.getByRole('button',{name:/^Выбрать Проживание с посещением акватермальной зоны/}).click();
 await page.getByRole('button',{name:/^Добавить услуги к поездке/}).click();

 const rows=page.locator('.service-catalog-main').getByRole('button',{name:/^Подробнее:/});
 await expect(rows).toHaveCount(4);
 await expect(rows.first()).toHaveAccessibleName('Подробнее: Спа-программа');
 await rows.first().click();
 const spa=page.getByRole('dialog',{name:'Спа-программа'});
 await expect(spa.getByText('4 800 ₽').first()).toBeVisible();
 await expect(spa.getByRole('button',{name:'Добавить',exact:true})).toBeEnabled();
});
