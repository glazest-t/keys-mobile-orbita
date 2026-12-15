import {beforeEach as beforeFixtureTest} from 'node:test';
// November fixture dates must not expire as the real calendar advances.
beforeFixtureTest(t=>t.mock.timers.enable({apis:['Date'],now:new Date('2026-11-01T12:00:00Z')}));
import test from 'node:test';
import assert from 'node:assert/strict';
import {applySwipePreferences} from '../app/src/booking/swipePreferences.ts';
import {initialCommerce,searchHotels,startDraft,quoteDraft,ensureAccount} from '../app/src/booking/model.ts';
import {compactDates,rememberSearch,destinationSuggestions,collectionSearch,validDateRange} from '../app/src/booking/search.ts';
import {discoveryOffers} from '../app/src/booking/offers.ts';
import {resultStayIds,stayedHotelIds} from '../app/src/booking/stayRecommendations.ts';
import {historyFixture} from '../app/src/profile/historyDemo.ts';

test('Сочи показывает пример проживания среди доступных отелей без добавления брони',()=>{
 const owner='+79001234567',state=ensureAccount(initialCommerce(),owner);
 const results=discoveryOffers(state,owner);
 assert.equal(state.search.city,'Сочи');
 assert.deepEqual([...resultStayIds(state,owner,results)],['lighthouse-sochi']);
 assert.deepEqual([...resultStayIds(state,owner,results.toReversed())],['lighthouse-sochi']);
 const filtered={...state,searchFilters:['Звездность отеля: 5 звёзд']};
 const visible=discoveryOffers(filtered,owner);
 assert.ok(visible.length&&!visible.some(({h})=>h.id==='lighthouse-sochi'));
 const badges=resultStayIds(filtered,owner,visible);
 assert.equal(badges.size,1);
 assert.ok(visible.some(({h})=>badges.has(h.id)));
 assert.equal(resultStayIds(state,owner,[]).size,0);
 assert.equal(stayedHotelIds(state,owner).size,0);
 assert.equal(state.bookings.length,0);
});

test('Завершённая поездка в выдаче имеет приоритет, в других городах нет демоотметок',()=>{
 const owner='+79001234567',state=ensureAccount(initialCommerce(),owner);
 const withStay={...state,bookings:[historyFixture(owner,'pine-sochi','KEYS-102','past')]};
 assert.deepEqual([...resultStayIds(withStay,owner,discoveryOffers(withStay,owner))],['pine-sochi']);
 const moscow={...state,search:{...state.search,city:'Москва'}};
 assert.equal(resultStayIds(moscow,owner,discoveryOffers(moscow,owner)).size,0);
});

test('Диапазон дат в поиске сохраняет компактный формат без точек',()=>{
 assert.equal(compactDates({checkIn:'2026-11-12',checkOut:'2026-11-19'}),'12–19 нояб');
 assert.equal(compactDates({checkIn:'2026-11-26',checkOut:'2026-12-03'}),'26 нояб — 3 дек');
 assert.equal(compactDates({checkIn:'2026-12-28',checkOut:'2027-01-04'}),'28 дек — 4 янв');
});
test('Подсказки ищут город и отель; пустой запрос не дублирует популярные',()=>{const s=initialCommerce();assert.deepEqual(destinationSuggestions('',s),[]);const found=destinationSuggestions('Со',s);assert.ok(found.some(v=>v.city==='Сочи'&&!v.hotelId));assert.ok(found.some(v=>v.hotelId==='orbit-sea'));assert.equal(destinationSuggestions('нет такого места',s).length,0);});
test('История не мутирует исходный поиск, удаляет повторы и сохраняет условия',()=>{let s=initialCommerce();const request={...s.search,withPet:true,childrenAges:[7]};s=rememberSearch(s,request);request.childrenAges[0]=8;assert.equal(s.recentSearches[0].childrenAges[0],7);s=rememberSearch(s,s.recentSearches[0]);assert.equal(s.recentSearches.length,1);assert.equal(s.search.withPet,true);});
test('Особенности поездки реально отбирают отели без изменения числа гостей',()=>{let s=initialCommerce();s.search={...s.search,city:'Сочи',adults:1,withPet:true,byCar:true};const found=searchHotels(s);assert.deepEqual(found.map(h=>h.id),['pine-sochi']);assert.equal(s.search.adults,1);s.search={...s.search,withPet:false,businessTrip:true};assert.ok(searchHotels(s).some(h=>h.id==='orbit-sea'));});
test('Короткая поездка и любой город меняют запрос, остальные условия сохраняются',()=>{const s=initialCommerce().search;const short=collectionSearch(s,'weekend');assert.equal(Date.parse(short.checkOut)-Date.parse(short.checkIn),2*86400000);assert.equal(collectionSearch(s,'anywhere').city,'Любой город');assert.equal(short.adults,s.adults);assert.ok(validDateRange({...s,checkOut:''}));});
test('Новые услуги включаются в общую цену и доступны для полного покрытия баллами',()=>{const owner='+79001234567';let s=ensureAccount(initialCommerce(),owner);s=startDraft(s,'orbit-sea','services');s.draft.services=['sea-early','sea-late','sea-dinner','sea-spa'];s.draft.usePoints=true;s.payment.balances['keys:'+owner]=1000000;const q=quoteDraft(s,owner);assert.equal(q.serviceTotalMinor,1670000);assert.equal(q.cashDueMinor,0);});

test('Недавний поиск игнорирует ранее сохранённые категории «Под ваши планы»',()=>{
 const owner='guest';
 const initial=applySwipePreferences(initialCommerce(),owner,['spa']);
 const legacy={...initial.search,styleThemes:['family'],filtersSnapshot:{minRating:4.5}};
 const state=rememberSearch({...initial,recentSearches:[legacy]},legacy);
 assert.deepEqual(state.search,initial.search);
 assert.deepEqual(state.swipePreferences[owner].themes,['spa']);
 assert.equal(state.minRating,4.5);
 assert.equal(state.recentSearches.length,1);
 assert.equal('styleThemes' in state.recentSearches[0],false);
});
