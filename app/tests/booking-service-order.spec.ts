import {expect,test} from '@playwright/test';

test('full edition prioritizes matching add-ons in the photo carousel',async({page})=>{
 await page.goto('/?catalogue=results-style-sochi&variant=full&text=edited&guestProfile=yes#results');
 await page.getByRole('button',{name:/^Mantera Resort & Congress \d/}).click();
 await page.getByRole('button',{name:'Выбрать номер',exact:true}).click();
 await page.getByRole('button',{name:'Выбрать Проживание с посещением акватермальной зоны · Улучшенный номер с креслом для отдыха',exact:true}).click();
 await page.getByRole('button',{name:/^Добавить услуги к поездке/}).click();

 const featured=page.getByRole('region',{name:'Услуги для поездки'}).getByRole('button');
 await expect(featured).toHaveCount(3);
 await expect(featured.nth(0)).toHaveAccessibleName('Подробнее: Спа-программа');
 await expect(featured.nth(1)).toHaveAccessibleName('Подробнее: Завтрак «шведский стол»');
 await expect(featured.nth(2)).toHaveAccessibleName('Подробнее: Ужин в ресторане');
 await expect(page.locator('.service-catalog-more').getByRole('button')).toHaveAccessibleName('Подробнее: Трансфер из аэропорта');

 await page.getByRole('button',{name:'Отдых',exact:true}).click();
 await expect(featured).toHaveCount(1);
 await expect(featured.first()).toHaveAccessibleName('Подробнее: Спа-программа');
 await featured.first().click();
 const spa=page.getByRole('dialog',{name:'Спа-программа'});
 await expect(spa.getByText('4 800 ₽').first()).toBeVisible();
 await expect(spa.getByRole('button',{name:'Добавить',exact:true})).toBeEnabled();
});
