import {expect,test} from '@playwright/test';

test('a guest sees the call countdown before confirmation and continues without a code',async({page})=>{
 await page.setViewportSize({width:390,height:900});
 await page.goto('/?catalogue=code-no-sms&variant=november&text=edited#code');
 const fallback=page.getByRole('button',{name:'Войти по звонку',exact:true});
 const call=page.getByRole('dialog',{name:'Вход по звонку',exact:true});
 await fallback.click();
 await expect(call.getByText('Демо-номер для звонка',{exact:false})).toHaveCount(0);
 await expect(call.getByText('Номер для звонка',{exact:true})).toBeVisible();
 await expect(call.getByText('+7 000 000-00-00',{exact:true})).toBeVisible();
 await expect(call.getByText(/Позвоните с номера \+7 999 000-00-01/)).toBeVisible();

 await call.getByRole('button',{name:'Вернуться к СМС',exact:true}).click();
 await expect(call).toBeHidden();
 await expect(page.getByRole('textbox',{name:'Введите 6 цифр из СМС',exact:true})).toBeVisible();

 await fallback.click();
 await call.getByRole('button',{name:'Позвонить',exact:true}).click();
 await expect(call).toBeHidden();
 await expect(page.getByRole('heading',{name:'Ждём звонок',exact:true})).toBeVisible();
 await expect(page.getByRole('timer')).toHaveText(/^(5:00|4:[0-5]\d)$/);
 await expect(page.getByRole('textbox')).toHaveCount(0);
 const product=page.locator('.auth-call-status');
 await expect(product.getByText('+7 000 000-00-00',{exact:true})).toBeVisible();
 await expect(product.getByRole('button',{name:'Имитировать дозвон',exact:true})).toHaveCount(0);

 await page.getByRole('button',{name:'Открыть настройки прототипа',exact:true}).click();
 const tools=page.getByRole('dialog',{name:'Настройки прототипа',exact:true});
 await expect(tools.getByText('Демо-номер для звонка: +7 000 000-00-00',{exact:true})).toBeVisible();
 await tools.getByRole('button',{name:'Имитировать дозвон',exact:true}).click();
 await expect(tools).toBeHidden();
 await expect(page.getByRole('heading',{name:'Номер подтверждён',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Как вас зовут?',exact:true})).toBeVisible();
});

test('the call timeout offers a new five-minute wait or a return to SMS',async({page})=>{
 await page.goto('/?catalogue=call-timeout&variant=november&text=edited#code');
 await expect(page.getByRole('heading',{name:'Время ожидания истекло',exact:true})).toBeVisible();
 await expect(page.locator('.auth-call-status').getByText('+7 000 000-00-00',{exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Имитировать дозвон',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Позвонить ещё раз',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Ждём звонок',exact:true})).toBeVisible();
 await expect(page.getByRole('timer')).toHaveText(/^(5:00|4:[0-5]\d)$/);
 await page.getByRole('button',{name:'Вернуться к СМС',exact:true}).click();
 await expect(page.getByRole('textbox',{name:'Введите 6 цифр из СМС',exact:true})).toBeVisible();
});
