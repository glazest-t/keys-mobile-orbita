import {devices,expect,test,type Page} from '@playwright/test';
import {completeName,initialState,STORAGE_KEY} from '../src/state';

const email='hotel@example.test';
const entry=(page:Page)=>page.getByRole('button',{name:/Подтвердить статус отельера/});
const portal=(page:Page)=>page.getByText('Перейти в личный кабинет',{exact:true});
const intro=(page:Page)=>page.getByRole('dialog',{name:'Статус отельера'});

async function beginVerification(page:Page){
 await entry(page).click();
 await intro(page).getByRole('button',{name:'Перейти к подтверждению'}).click();
}

async function submitRequest(page:Page){
 await beginVerification(page);
 await page.locator('#hotelier-email input').fill(email);
 await page.locator('button[form="hotelier-email"]').click();
 await expect(page.locator('.hotelier-status-card')).toContainText(email);
}

async function login(page:Page){
 await expect(page.locator('#hotelier-portal-login input[type=email]')).toHaveValue(email);
 await page.locator('button[form="hotelier-portal-login"]').click();
 await expect(page.locator('.hotelier-status-card')).toContainText(email);
}

async function checkApproved(page:Page){
 await expect(page.locator('.hotelier-success')).toContainText('Статус подтверждён');
 await page.getByRole('button',{name:/Попробовать Ключи|Перейти в приложение/}).click();
 await expect(entry(page)).toHaveCount(0);
 await page.locator('.hotelier-profile-badge').click();
 await expect(page.locator('.hotelier-info')).toBeVisible();
}

test('Гость может узнать о статусе и вернуться в профиль без заявки',async({page})=>{
 await page.goto('/?variant=current&icons=new&catalogue=profile&guestProfile=yes&text=edited#profile');
 await entry(page).click();
 await expect(intro(page)).toHaveAccessibleDescription('Для сотрудников отелей — партнёров TravelLine');
 await expect(intro(page)).toContainText('Если вы гость, ничего подтверждать не нужно');
 await expect(intro(page)).toContainText('со скидкой по тарифу Friendly Rate');
 await expect(intro(page)).toContainText('в личном кабинете TravelLine');
 await expect(page.locator('#hotelier-email')).toHaveCount(0);
 await intro(page).getByRole('button',{name:'Вернуться в профиль'}).click();
 await expect(intro(page)).toBeHidden();
 await expect(page).toHaveURL(/#profile$/);
 await expect(entry(page)).toHaveAccessibleName('Подтвердить статус отельера');
 await expect(page.locator('.hotelier-profile-badge')).toHaveCount(0);
});

test('Обычный гость может отложить и повторить подтверждение статуса из профиля',async({page})=>{
 await page.goto('/?variant=research&catalogue=profile&guestProfile=yes&text=edited#profile');
 await beginVerification(page);
 await page.locator('#hotelier-email input').fill('hotel');
 await page.locator('button[form="hotelier-email"]').click();
 await expect(page.locator('#hotelier-email')).toContainText('Проверьте почту');
 await page.getByRole('button',{name:'Подтвердить позже'}).click();
 await expect(entry(page)).toHaveAccessibleName('Подтвердить статус отельера');
 await submitRequest(page);
 await portal(page).click();
 await page.locator('#hotelier-portal-login input[type=email]').fill('other@example.test');
 await page.locator('button[form="hotelier-portal-login"]').click();
 await expect(page.getByRole('alert')).toContainText('Используйте почту из запроса');
 await page.getByRole('button',{name:'Решить позже'}).click();
 await expect(entry(page)).toContainText('Ожидаем подтверждение');
 await entry(page).click();
 await portal(page).click();
 await login(page);
 await page.getByRole('button',{name:'Отклонить'}).click();
 await page.getByRole('button',{name:'Вернуться в приложение'}).click();
 await expect(entry(page)).toContainText('Запрос отклонён');
 await entry(page).click();
 await page.getByRole('button',{name:'Отправить запрос ещё раз'}).click();
 await portal(page).click();
 await login(page);
 await page.getByRole('button',{name:'Подтвердить',exact:true}).click();
 await checkApproved(page);
 expect(await page.evaluate(()=>localStorage.getItem('keys-orbita-booking-v1'))).toBeNull();
});

test('На телефоне можно отправить запрос и войти, пока курсор в поле',async({browser,baseURL})=>{
 const page=await browser.newPage({...devices['iPhone 13'],baseURL});
 try{
  await page.goto('/?variant=current&icons=new&catalogue=profile&guestProfile=yes&text=edited#profile');
  await entry(page).tap();
  await intro(page).getByRole('button',{name:'Перейти к подтверждению'}).tap();
  const field=page.locator('#hotelier-email input');
  await field.fill(email);
  await expect(field).toBeFocused();
  await page.locator('button[form="hotelier-email"]').tap();
  await portal(page).tap();
  const loginEmail=page.locator('#hotelier-portal-login input[type=email]');
  await loginEmail.tap();
  await expect(loginEmail).toBeFocused();
  await page.locator('button[form="hotelier-portal-login"]').tap();
  await page.getByRole('button',{name:'Подтвердить',exact:true}).tap();
  await checkApproved(page);
 }finally{
  await page.close();
 }
});

test('Вне каталога подтверждение во второй вкладке обновляет профиль гостя',async({page})=>{
 const state=completeName({...initialState(),verifiedPhone:'+79990000377',onboarded:true},'Марина');
 await page.addInitScript(({key,data})=>localStorage.setItem(key,data),{key:STORAGE_KEY,data:JSON.stringify(state)});
 await page.goto('/?variant=research&text=standard#profile');
 await submitRequest(page);
 const opened=page.waitForEvent('popup');
 await portal(page).click();
 const cabinet=await opened;
 await login(cabinet);
 await cabinet.getByRole('button',{name:'Подтвердить',exact:true}).click();
 await expect(cabinet.locator('.hotelier-page h1')).toContainText(/Привязка подтверждена|Статус подтверждён/);
 await cabinet.close();
 await checkApproved(page);
});
