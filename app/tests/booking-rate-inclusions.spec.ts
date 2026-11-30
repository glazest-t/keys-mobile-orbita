import {expect,test} from '@playwright/test';

test('regular tariffs show all included services before the booking step',async({page})=>{
 await page.goto('/?catalogue=booking-rooms&variant=november&text=edited#booking-flow');
 const rates=page.getByRole('region',{name:'Тарифы: Стандарт с балконом',exact:true});
 const popup=page.getByRole('group',{name:'Включено в тариф',exact:true});
 const roomServices=['Wi-Fi в номере','Уборка номера'];

 const noMeal=rates.getByRole('heading',{name:'Гибкий без питания',exact:true}).locator('..');
 await noMeal.getByRole('button',{name:'Включено в тариф',exact:true}).click();
 await expect(popup.getByRole('listitem')).toHaveText(roomServices);
 await page.keyboard.press('Escape');
 await expect(popup).toBeHidden();

 const breakfast=rates.getByRole('heading',{name:'Гибкий с завтраком',exact:true}).locator('..');
 const withBreakfast=['Завтрак',...roomServices];
 await breakfast.getByRole('button',{name:'Включено в тариф',exact:true}).click();
 await expect(popup.getByRole('listitem')).toHaveText(withBreakfast);
 await page.keyboard.press('Escape');
 await breakfast.getByRole('button',{name:/^Выбрать/}).click();
 await page.getByRole('heading',{name:'Данные брони',exact:true}).waitFor();
 const summary=page.locator('.booking-summary-inclusions').filter({visible:true});
 await summary.getByText('Включено в тариф',{exact:true}).click();
 await expect(summary.getByRole('listitem')).toHaveText(withBreakfast);
});
