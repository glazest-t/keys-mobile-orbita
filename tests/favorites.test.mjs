import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCommerce,ensureAccount,decodeCommerce,quoteDraft} from '../app/src/booking/model.ts';
import {favoriteLibrary,favoriteItems,favoriteNavigation,setFavorite,saveFavoriteList,deleteFavoriteList,saveFavoriteNote,saveFavoriteSearch,startFavoriteBooking,favoriteOffers,favoritePriceDrops,homeFavorites,previewFavoriteDiscounts} from '../app/src/booking/favorites.ts';
const owner='+79001234567';
const fixture=()=>{const s=ensureAccount(initialCommerce(),owner);s.search={city:'Сочи',checkIn:'2026-11-13',checkOut:'2026-11-15',adults:2,childrenAges:[]};return s;};
function savedHotel(state=fixture()){
 const s=setFavorite(state,owner,'orbit-sea','inbox');
 const {key}=favoriteLibrary(s,owner).savedPrices['orbit-sea'];
 const booking=startFavoriteBooking(s,owner,'inbox','orbit-sea','preview');
 const before=quoteDraft(booking,owner);
 const change=delta=>({...s,demoOfferPrices:{[key]:before.baseLodgingMinor+delta}});
 return {s,before,change,draft:booking.draft};
}
test('На главной видна только экономия для владельца на те же условия, даже после нового поиска',()=>{
 const {s,before,change,draft}=savedHotel();
 assert.deepEqual(favoritePriceDrops(s,owner),[]);
 assert.deepEqual(favoritePriceDrops(change(200000),owner),[]);
 assert.deepEqual(favoritePriceDrops(change(-1),owner),[]);
 const current=decodeCommerce(JSON.stringify({...change(-200000),search:{...s.search,city:'Москва',adults:1,checkOut:'2026-11-18'}}));
 assert.deepEqual(favoritePriceDrops(current,null),[]);
 assert.deepEqual(favoritePriceDrops(current,'other'),[]);
 const [drop]=favoritePriceDrops(current,owner);
 assert.equal(drop.h.id,'orbit-sea');
 assert.deepEqual(drop.search,draft.search);
 assert.equal(drop.previousPriceMinor,before.lodgingMinor);
 assert.equal(drop.q.cashDueMinor,favoriteOffers(current,owner,'inbox')[0].quote.cashDueMinor);
 assert.equal(drop.savingMinor,before.lodgingMinor-drop.q.lodgingMinor);
 assert.ok(drop.savingMinor>0);
 const soldOutNight={roomId:draft.roomId,date:draft.search.checkIn};
 assert.deepEqual(favoritePriceDrops({...current,demoTripSession:{owner,original:s,soldOutNight}},owner),[]);
 const pointsOnly=structuredClone(s);
 pointsOnly.favoriteLibraries[owner].savedPrices['orbit-sea'].cashDueMinor+=100000;
 assert.deepEqual(favoritePriceDrops(pointsOnly,owner),[]);
});
test('Снижение цены в избранном видно и при полной оплате баллами',()=>{
 const state=fixture();
 state.payment.balances['keys:'+owner]=1000000;
 const {before,change}=savedHotel(state);
 const [drop]=favoritePriceDrops(change(-200000),owner);
 assert.equal(before.cashDueMinor,0);
 assert.equal(drop.q.cashDueMinor,0);
 assert.equal(drop.previousPriceMinor,before.lodgingMinor);
 assert.ok(drop.q.lodgingMinor>0&&drop.q.lodgingMinor<drop.previousPriceMinor);
});
test('Перенос между подборками сохраняет историю, смена дат и повторное добавление начинают новое сравнение',()=>{
 const {change}=savedHotel();
 const s=change(-200000);
 const moved=setFavorite(saveFavoriteList(s,owner,'sea','Море'),owner,'orbit-sea','sea');
 assert.equal(favoritePriceDrops(moved,owner).length,1);
 const updated=saveFavoriteSearch(moved,owner,'sea',{...s.search,checkOut:'2026-11-14'});
 assert.deepEqual(favoritePriceDrops(updated,owner),[]);
 assert.deepEqual(favoritePriceDrops(deleteFavoriteList(updated,owner,'sea'),owner),[]);
 const removed=setFavorite(moved,owner,'orbit-sea',null);
 assert.deepEqual(favoritePriceDrops(removed,owner),[]);
 assert.deepEqual(favoritePriceDrops(setFavorite(removed,owner,'orbit-sea','sea'),owner),[]);
});
test('Старое избранное доступно без миграции хранилища и раздельно по владельцам',()=>{
 const s={...fixture(),savedHotels:{[owner]:['orbit-sea','pine-sochi'],other:['orbit-city']}};
 assert.deepEqual(favoritePriceDrops(s,owner),[]);
 assert.deepEqual(favoriteItems(s,owner,'inbox'),['orbit-sea','pine-sochi']);
 const n=setFavorite(saveFavoriteList(s,owner,'sea','Море'),owner,'orbit-sea','sea');
 assert.deepEqual(favoriteItems(n,owner,'inbox'),['pine-sochi']);assert.deepEqual(favoriteItems(n,'other','inbox'),['orbit-city']);
 assert.deepEqual(s.savedHotels[owner],['orbit-sea','pine-sochi']);assert.deepEqual(decodeCommerce(JSON.stringify(n)),n);
});
test('Названия нормализуются, пустые и дубликаты не создаются; переименование сохраняет состав',()=>{
 let s=saveFavoriteList(fixture(),owner,'a','  Море   осенью ');s=setFavorite(s,owner,'orbit-sea','a');
 assert.equal(favoriteLibrary(s,owner).lists[1].name,'Море осенью');
 assert.throws(()=>saveFavoriteList(s,owner,'b','море осенью'),/уже есть/);
 assert.throws(()=>saveFavoriteList(s,owner,'b',' '),/Введите/);assert.throws(()=>saveFavoriteList(s,owner,'b','x'.repeat(61)),/60/);
 assert.throws(()=>saveFavoriteList(s,owner,'inbox','Другое'),/нельзя/);
 s=saveFavoriteList(s,owner,'a','Отпуск');assert.deepEqual(favoriteItems(s,owner,'a'),['orbit-sea']);
});
test('Перенос сохраняет заметку, повторное сохранение не дублирует отель',()=>{
 let s=saveFavoriteList(fixture(),owner,'a','Отпуск');s=setFavorite(s,owner,'orbit-sea','inbox');s=saveFavoriteNote(s,owner,'orbit-sea','Красивый пляж');
 s=setFavorite(s,owner,'orbit-sea','a');s=setFavorite(s,owner,'orbit-sea','a');
 assert.deepEqual(favoriteItems(s,owner,'inbox'),[]);assert.deepEqual(s.savedHotels[owner],['orbit-sea']);assert.equal(favoriteLibrary(s,owner).notes['orbit-sea'],'Красивый пляж');
 assert.throws(()=>setFavorite(s,owner,'orbit-sea','missing'),/не найден/);
});
test('Удаление списка оставляет отели и заметки; удаление сердца не меняет бронь и платёж',()=>{
 let s=setFavorite(saveFavoriteList(fixture(),owner,'a','Море'),owner,'orbit-sea','a');s=saveFavoriteNote(s,owner,'orbit-sea','Заметка');s=favoriteNavigation(s,owner,{selectedId:'a',returnTo:'trips'});
 const bookings=s.bookings,payment=s.payment;
 s=deleteFavoriteList(s,owner,'a');assert.deepEqual(favoriteItems(s,owner,'inbox'),['orbit-sea']);assert.equal(favoriteLibrary(s,owner).selectedId,'inbox');assert.equal(favoriteLibrary(s,owner).notes['orbit-sea'],'Заметка');
 assert.throws(()=>deleteFavoriteList(s,owner,'inbox'),/нельзя/);
 s=setFavorite(s,owner,'orbit-sea',null);assert.deepEqual(s.savedHotels[owner],[]);assert.equal(favoriteLibrary(s,owner).notes['orbit-sea'],undefined);assert.equal(s.bookings,bookings);assert.equal(s.payment,payment);
});
test('Заметка ограничена 1000 символами, пустое сохранение удаляет только заметку',()=>{
 let s=setFavorite(fixture(),owner,'orbit-sea','inbox');s=saveFavoriteNote(s,owner,'orbit-sea','я'.repeat(1000));assert.equal(favoriteLibrary(s,owner).notes['orbit-sea'].length,1000);
 assert.throws(()=>saveFavoriteNote(s,owner,'orbit-sea','я'.repeat(1001)),/1000/);assert.throws(()=>saveFavoriteNote(s,'other','orbit-sea','Текст'),/не в избранном/);
 s=saveFavoriteNote(s,owner,'orbit-sea','  ');assert.equal(favoriteLibrary(s,owner).notes['orbit-sea'],undefined);assert.deepEqual(s.savedHotels[owner],['orbit-sea']);
});
test('Цена рассчитывается на даты списка; поиск и его фильтры независимы',()=>{
 let s=setFavorite({...fixture(),searchFilters:['Несуществующий'],collection:'discount',maxNightly:1},owner,'orbit-sea','inbox');
 const before=favoriteOffers(s,owner,'inbox')[0].quote;assert.ok(before);
 const search={...s.search,checkOut:'2026-11-17'};s=saveFavoriteSearch(s,owner,'inbox',search);
 const after=favoriteOffers(s,owner,'inbox')[0].quote;assert.equal(after.lodgingMinor,before.lodgingMinor*2);assert.equal(s.search.checkOut,'2026-11-15');assert.deepEqual(s.searchFilters,['Несуществующий']);
 assert.throws(()=>saveFavoriteSearch(s,owner,'inbox',{...search,checkOut:search.checkIn}),/выезд/);
});
test('Для отдалённых будущих дат видна цена и можно начать бронь из списка',()=>{
 let s=setFavorite(fixture(),owner,'orbit-sea','inbox');
 s=saveFavoriteSearch(s,owner,'inbox',{...s.search,checkIn:'2028-01-01',checkOut:'2028-01-03'});
 const offers=favoriteOffers(s,owner,'inbox');
 assert.equal(offers.length,1);
 assert.ok(offers[0].quote);
 assert.equal(startFavoriteBooking(s,owner,'inbox','orbit-sea','new').draft.search.checkIn,'2028-01-01');
});
test('Отель наследует параметры списка; возврат и цена сохраняются после reload',()=>{
 let s=setFavorite(saveFavoriteList(fixture(),owner,'a','Море'),owner,'orbit-sea','a');s=saveFavoriteSearch(s,owner,'a',{...s.search,adults:1,checkOut:'2026-11-16'});
 const n=decodeCommerce(JSON.stringify(startFavoriteBooking(s,owner,'a','orbit-sea','draft')));
 assert.equal(n.draft.returnTo,'favorite-list');assert.equal(n.draft.favoriteListId,'a');assert.equal(n.draft.search.adults,1);assert.equal(n.draft.search.checkOut,'2026-11-16');assert.deepEqual(n.search,s.search);
 assert.equal(quoteDraft(n,owner).cashDueMinor,favoriteOffers(s,owner,'a')[0].quote.cashDueMinor);
 assert.throws(()=>startFavoriteBooking(s,'other','a','orbit-sea','draft'),/не найден/);
});

test('Блок на главной появляется с первым отелем и исчезает после удаления последнего',()=>{
 for(const user of [null,owner]){
  const key=user||'guest';
  const empty=fixture();
  assert.deepEqual(homeFavorites(empty,user).offers,[]);
  const saved=setFavorite(empty,key,'orbit-sea','inbox');
  const {offers,drops}=homeFavorites(saved,user);
  assert.deepEqual(drops,[]);
  assert.equal(offers.length,1);
  assert.ok(offers[0].q.lodgingMinor>0);
  assert.equal(offers[0].savingMinor,undefined);
  assert.equal(offers[0].previousPriceMinor,undefined);
  assert.deepEqual(homeFavorites(saved,'other').offers,[]);
  assert.deepEqual(homeFavorites(setFavorite(saved,key,'orbit-sea',null),user).offers,[]);
 }
});
test('Если подешевевшие отели убрали, остаются другие сохранённые без ложной скидки',()=>{
 const {change}=savedHotel();
 const mixed=setFavorite(change(-200000),owner,'pine-sochi','inbox');
 const result=homeFavorites(mixed,owner);
 assert.deepEqual(result.offers.map(o=>o.h.id),['orbit-sea']);
 assert.ok(result.offers[0].savingMinor>0);
 const remaining=homeFavorites(setFavorite(mixed,owner,'orbit-sea',null),owner);
 assert.deepEqual(remaining.offers.map(o=>o.h.id),['pine-sochi']);
 assert.deepEqual(remaining.drops,[]);
 const higher=homeFavorites(change(200000),owner);
 assert.equal(higher.offers.length,1);
 assert.equal(higher.offers[0].savingMinor,undefined);
});
test('У старого избранного без прошлой цены и с прошедшими датами остаются карточки',()=>{
 const state=fixture();
 state.savedHotels={[owner]:['orbit-sea']};
 state.favoriteLibraries={[owner]:favoriteLibrary(state,owner)};
 state.favoriteLibraries[owner].lists[0].search.checkIn='2025-11-13';
 const [card]=homeFavorites(state,owner).offers;
 assert.equal(card.search.checkIn,state.search.checkIn);
 assert.ok(card.q.lodgingMinor>0);
 assert.equal(card.previousPriceMinor,undefined);
});

test('В исследовании цена избранного снижается один раз и совпадает с ценой при открытии',()=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'location');
 try{
  globalThis.location={href:'https://example.test/?variant=research'};
  for(const user of [owner,null]){
   const key=user||'guest';
   const empty=fixture();
   assert.equal(previewFavoriteDiscounts(empty,user),empty);
   const saved=setFavorite(empty,key,'orbit-sea','inbox');
   const original=homeFavorites(saved,user).offers[0];
   const reduced=previewFavoriteDiscounts(saved,user);
   const [card]=homeFavorites(reduced,user).drops;
   assert.equal(card.previousPriceMinor,original.q.lodgingMinor);
   assert.ok(Math.abs(card.q.lodgingMinor-card.previousPriceMinor*0.9)<100);
   assert.equal(previewFavoriteDiscounts(reduced,user),reduced);
   assert.equal(previewFavoriteDiscounts(reduced,'other'),reduced);
   assert.equal(favoriteOffers(reduced,key,'inbox')[0].quote.lodgingMinor,card.q.lodgingMinor);
   const restored=decodeCommerce(JSON.stringify(reduced));
   assert.equal(homeFavorites(restored,user).offers[0].q.lodgingMinor,card.q.lodgingMinor);
   const removed=setFavorite(reduced,key,'orbit-sea',null);
   assert.deepEqual(homeFavorites(removed,user).offers,[]);
   const again=previewFavoriteDiscounts(setFavorite(removed,key,'orbit-sea','inbox'),user);
   assert.equal(homeFavorites(again,user).offers[0].q.lodgingMinor,card.q.lodgingMinor);
   globalThis.location.href='https://example.test/?variant=current';
   assert.equal(homeFavorites(reduced,user).offers[0].q.lodgingMinor,original.q.lodgingMinor);
   globalThis.location.href='https://example.test/?variant=research';
  }
  const {change}=savedHotel();
  for(const delta of [-200000,200000]){
   const edited=change(delta);
   assert.equal(previewFavoriteDiscounts(edited,owner),edited);
  }
 }finally{if(previous)Object.defineProperty(globalThis,'location',previous);else delete globalThis.location;}
});
