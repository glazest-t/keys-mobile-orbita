import {expect,test} from '@playwright/test';

test('photo carousel stays first and matching add-ons lead the compact list',async({page})=>{
 await page.goto('/?catalogue=results-style-sochi&variant=november&text=edited&guestProfile=yes#results');
 await page.getByRole('button',{name:/^Mantera Resort & Congress \d/}).click();
 await page.getByRole('button',{name:/^Выбрать номер от/}).click();
 await page.getByRole('button',{name:'Выбрать Проживание с посещением акватермальной зоны · Улучшенный номер с креслом для отдыха',exact:true}).click();
 await page.getByRole('button',{name:/^Добавить услуги к поездке/}).click();

 const rows=page.locator('.service-catalog-main').getByRole('button',{name:/^Подробнее:/});
 await expect(rows).toHaveCount(4);
 await expect(page.getByRole('region',{name:'Услуги для поездки'}).getByRole('button')).toHaveCount(2);
 await expect(rows.nth(0)).toHaveAccessibleName('Подробнее: Завтрак «шведский стол»');
 await expect(rows.nth(1)).toHaveAccessibleName('Подробнее: Ужин в ресторане');
 await expect(rows.nth(2)).toHaveAccessibleName('Подробнее: Спа-программа');
 await expect(rows.nth(3)).toHaveAccessibleName('Подробнее: Трансфер из аэропорта');

 await page.getByRole('button',{name:'Общие',exact:true}).click();
 await expect(rows).toHaveCount(2);
 await expect(rows.first()).toHaveAccessibleName('Подробнее: Спа-программа');
 await rows.first().click();
 const spa=page.getByRole('dialog',{name:'Спа-программа'});
 await expect(spa.getByText('4 800 ₽').first()).toBeVisible();
 await expect(spa.getByRole('button',{name:'Добавить',exact:true})).toBeEnabled();
});
