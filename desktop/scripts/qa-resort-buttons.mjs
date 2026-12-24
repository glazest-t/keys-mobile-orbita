import {createRequire} from 'node:module';
const require=createRequire(new URL('../../app/package.json',import.meta.url));
const {chromium,expect}=require('@playwright/test');
const browser=await chromium.launch({executablePath:process.env.DESKTOP_QA_BROWSER||chromium.executablePath()});
const page=await browser.newPage({viewport:{width:1440,height:940}});
const button=name=>page.getByRole('button',{name,exact:typeof name==='string'}).first();
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
async function open(scene,theme='light'){
 const route=scene==='sanatorium-results'?'results':'booking-flow';
 await page.goto('http://127.0.0.1:5180/?variant=current&icons=new&text=edited&theme='+theme+'&catalogue='+scene+'#'+route);
 await page.waitForFunction(()=>document.documentElement.dataset.catalogueStatus==='ready');
 await page.evaluate(()=>document.fonts.ready);
}

// Check the rendered text and inline icons together, allowing for font rounding.
async function centered(controls){
 await expect(controls.first()).toBeVisible();
 await expect.poll(()=>controls.evaluateAll(buttons=>buttons.flatMap(button=>{
  const box=button.getBoundingClientRect();
  const content=[...button.childNodes].flatMap(node=>{
   if(node.nodeType===Node.TEXT_NODE&&node.textContent.trim()){
    const range=document.createRange();
    range.selectNodeContents(node);
    return [...range.getClientRects()];
   }
   return node instanceof Element&&getComputedStyle(node).position!=='absolute'?[node.getBoundingClientRect()]:[];
  }).filter(r=>r.width&&r.height);
  const left=Math.min(...content.map(r=>r.left))-box.left;
  const right=box.right-Math.max(...content.map(r=>r.right));
  const top=Math.min(...content.map(r=>r.top))-box.top;
  const bottom=box.bottom-Math.max(...content.map(r=>r.bottom));
  return Math.min(left,right,top,bottom)<-1||Math.abs(left-right)>3||Math.abs(top-bottom)>3
    ?[{name:button.getAttribute('aria-label')||button.innerText,left,right,top,bottom}]:[];
 }))).toEqual([]);
}

// При переходе к оформлению меняется состав корзины, но общие строки остаются на месте.
async function cartStyle(){
 return page.locator('.desktop-flow-footer:has(.desktop-resort-cart)').evaluate(root=>{
  const box=root.getBoundingClientRect();
  const card=getComputedStyle(root.querySelector('.desktop-voucher-cart,.checkout-cta'));
  const metrics={width:Math.round(box.width),border:card.border,padding:card.padding,background:card.backgroundImage};
  const selectors={
   title:'.desktop-resort-cart h2',room:'.desktop-voucher-room strong',roomType:'.desktop-voucher-room small',
   dates:'.desktop-cart-dates strong',section:'.desktop-cart-cost-group h3',
   guest:'.spa-seats b,.desktop-cart-voucher span',amount:'.spa-seats strong,.desktop-cart-voucher span+span',
   program:'.spa-seats small,.desktop-cart-voucher small',total:'.room-program-sum strong,.resort-payment-total strong',
   button:'.k-button'
  };
  for(const [role,selector] of Object.entries(selectors)){
   const el=root.querySelector(selector);
   const style=getComputedStyle(el),rect=el.getBoundingClientRect();
   const edge=['amount','total'].includes(role)?rect.right:rect.left;
   metrics[role]=[style.fontFamily,style.fontSize,style.lineHeight,style.fontWeight,Math.round(edge-box.left)];
   if(!['total','button'].includes(role))metrics[role].push(Math.round(rect.top-box.top));
  }
  return metrics;
 });
}

try{
 await open('sanatorium-results');
 const search=page.locator('.desktop-results-search');
 const clipped=()=>search.locator('.desktop-search-fields :is(small,strong,input)').evaluateAll(els=>
  els.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.value||e.innerText));
 for(const width of [1440,1280,1024,960,800]){
  await page.setViewportSize({width,height:820});
  await centered(search.locator('.k-button'));
  await expect.poll(clipped).toEqual([]);
  for(const name of [/^Даты /,/^Гости /]){
   await search.getByRole('button',{name}).click();
   await expect(search.getByRole('dialog')).toBeVisible();
   await expect.poll(clipped).toEqual([]);
   const day=search.locator('.calendar-grid button').first();
   if(await day.count()){
    await expect.poll(()=>day.evaluate(b=>b.getBoundingClientRect().width)).toBeGreaterThanOrEqual(40);
    await centered(search.locator('.calendar-grid button:visible'));
   }
   await page.keyboard.press('Escape');
  }
 }
 await page.setViewportSize({width:1024,height:800});
 await button('Профиль и программы').click();
 const editor=page.getByRole('dialog',{name:'Профиль и программы'});
 const reset=editor.getByRole('button',{name:'Сбросить'});
 await expect(editor.locator('header').getByRole('button',{name:'Сбросить'})).toBeVisible();
 await centered(editor.locator('.filter-editor-footer button, .filter-chip, .filters-reset'));
 const profile=editor.getByRole('button',{name:'Стресс и сон'});
 await profile.click();
 await expect(profile).toHaveAttribute('aria-pressed','true');
 await reset.click();
 await expect(profile).toHaveAttribute('aria-pressed','false');
 await editor.locator('.filter-editor-footer button').click();
 await expect(editor).toBeHidden();

 for(const theme of ['light','dark']){
  await page.setViewportSize(theme==='light'?{width:1024,height:800}:{width:1440,height:940});
  await open('sanatorium-vouchers',theme);
  const guests=page.locator('.desktop-voucher-guests button');
  const positions=()=>guests.evaluateAll(els=>els.map(e=>{
   const {x,y,width,height}=e.getBoundingClientRect();
   return [x,y,width,height];
  }));
  const next=button('К следующему гостю');
  await expect(next).toBeDisabled();
  await expect(next).toHaveAccessibleDescription('Выберите путёвку, чтобы продолжить');
  await centered(next);
  const nextBox=()=>next.boundingBox();
  const disabledBox=await nextBox();
  // Сравниваем с базовой кнопкой той же темы вне локальных стилей корзины.
  const appearance=(reference=false)=>next.evaluate((el,reference)=>{
   const button=reference?document.createElement('button'):el;
   if(reference){
    button.className='k-button primary';
    button.disabled=true;
    el.closest('.keys-app').append(button);
   }
   const style=getComputedStyle(button);
   const keys=['backgroundColor','color','opacity','cursor','boxShadow','fontWeight','fontSize','minHeight','borderRadius'];
   const values=Object.fromEntries(keys.map(key=>[key,style[key]]));
   if(reference)button.remove();
   return values;
  },reference);
  const disabledStyle=await appearance(true);
  await expect.poll(()=>appearance()).toEqual(disabledStyle);
  await next.hover();
  await expect(next.locator('.k-icon')).toHaveCSS('color',disabledStyle.color);
  expect(await appearance()).toEqual(disabledStyle);
  const before=await positions();
  const details=page.locator('.room-program .room-link').first();
  await details.hover();
  await expect(details).toHaveCSS('text-decoration-line','underline');
  await button('Выбрать Семейный отдых · Взрослый 1').click();
  await expect(next).toBeEnabled();
  await expect(next).not.toHaveAttribute('aria-describedby');
  await expect.poll(nextBox).toEqual(disabledBox);
  await expect(next).toHaveCSS('opacity','1');
  await expect.poll(()=>appearance()).not.toEqual(disabledStyle);
  await expect.poll(positions).toEqual(before);
  const clear=page.locator('.room-program.selected .room-rate-price button');
  await page.mouse.move(1,1);
  await expect(clear).toHaveCSS('color',await details.evaluate(el=>getComputedStyle(el).color));
  await centered(page.locator('.desktop-voucher-guests button,.room-program .room-rate-price button,.spa-program-footer .k-button'));
  await next.click();
  await button('Выбрать Спа-отдых · Взрослый 2').click();
  await expect.poll(positions).toEqual(before);
  const cart=await cartStyle();
  await button('Перейти к данным брони').click();
  await centered(page.locator('.desktop-checkout-submit .k-button,.desktop-service-add'));
  expect(await cartStyle()).toEqual(cart);
  await button(/^Изменить списание/).click();
  await centered(page.getByRole('dialog',{name:'Списание баллов'}).locator('button'));
 }
 expect(errors).toEqual([]);
 console.log('Resort buttons, search fields, filters, voucher states, cart styles and checkout OK');
}finally{await browser.close();}
