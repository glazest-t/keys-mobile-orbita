import {activeRoomFilters,updateRoomFilters} from '../app/src/booking/roomFilters.ts';
import {lowestHotelOffer,groupedRoomOffers,selectRoomRate} from '../app/src/booking/roomOffers.ts';
import {hotelDetailLocation} from '../app/src/maps/locations.ts';
import {resortGuestPatch} from '../app/src/booking/bookingParty.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCommerce,startDraft,quoteDraft} from '../app/src/booking/model.ts';
import {discoveryOffers} from '../app/src/booking/offers.ts';
import {rememberSearch,destinationSuggestions,anyCity,homeSearchState} from '../app/src/booking/search.ts';
import {updateSearchOptions} from '../app/src/booking/filterSchema.ts';
import {essId,rusId,sunId,kazanId} from '../app/src/booking/resortCatalog.ts';
import {sourceId,spaBasket,guestPrograms,setGuestProgram} from '../app/src/booking/sanatorium.ts';
import {resortType,resortMode,resortCriteria,proposedStay,toggleResortFilter} from '../app/src/booking/sanatoriumSearch.ts';
const search={city:anyCity,checkIn:'2026-12-22',checkOut:'2026-12-29',adults:2,childrenAges:[]};
const base={...initialCommerce(),search,searchFilters:[resortType]};
const anti='Программы: Антистресс',stress='Профиль лечения: Стресс и сон';
const selected={...base,searchFilters:[resortType,stress,anti]};
test('С главной поиск общий, фильтр санаториев применяется и снимается в выдаче',()=>{
 const previous=rememberSearch(selected,search);
 const home=homeSearchState(previous);
 assert.ok(destinationSuggestions('сочи',home).length);
 assert.ok(destinationSuggestions('источ',home).some(h=>h.hotelId===sourceId));
 const mixed=rememberSearch(home,search);
 const ids=s=>discoveryOffers(s,null).map(row=>row.h.id);
 assert.ok(ids(mixed).includes(sourceId)&&ids(mixed).includes('orbit-sea'));
 const filtered=updateSearchOptions(mixed,{searchFilters:toggleResortFilter(mixed.searchFilters,resortType)});
 assert.ok(!ids(filtered).includes('orbit-sea')&&ids(filtered).includes(essId));
 const restored=updateSearchOptions(filtered,{searchFilters:toggleResortFilter(filtered.searchFilters,resortType)});
 assert.deepEqual(ids(restored),ids(mixed));
 assert.deepEqual(restored.search,search);
 assert.deepEqual(rememberSearch(home,previous.recentSearches[0]).searchFilters,selected.searchFilters);
});
test('Все санатории и поиск по городу без отелей других типов',()=>{
 assert.deepEqual(new Set(discoveryOffers(base,null).map(h=>h.h.id)),new Set([sourceId,essId,rusId,sunId,'kazan-health']));
 assert.deepEqual(destinationSuggestions('источ',base).map(r=>r.city),['Железноводск','Ессентуки']);
 assert.equal(destinationSuggestions('сочи',base).length,0);
 assert.equal(discoveryOffers({...selected,search:{...search,city:'Казань'}},null).length,0);
});
test('Программы в пределах профиля, смена профиля и сброс типа',()=>{
 assert.deepEqual(resortCriteria([resortType,stress]).options.map(p=>p.id),['anti','reset','kazan-sleep']);
 const next=toggleResortFilter([resortType,anti],'Профиль лечения: Урология');
 assert.deepEqual(resortCriteria(next).matches.map(p=>p.id),['men']);
 assert.deepEqual(toggleResortFilter(selected.searchFilters,resortType),[]);
 assert.deepEqual(toggleResortFilter(selected.searchFilters,'Тип размещения: Квартира'),[resortType,'Тип размещения: Квартира']);
});
test('Цена выдачи учитывает одну подходящую путёвку. Выбор для других гостей независим',()=>{
 const list=discoveryOffers(selected,null);
 assert.equal(list.length,1);
 assert.equal(list[0].q.cashDueMinor,17100000);
 const s=startDraft(selected,sourceId,'spa-search',null,undefined,{fromSearch:true});
 assert.deepEqual(spaBasket(s.draft).suggested.map(p=>p.id),['anti']);
 assert.equal(spaBasket(s.draft).minimum,17100000);
 assert.equal(spaBasket(s.draft).count,0);
 s.draft.spa.choices={'adult-0':'anti','adult-1':'rest'};
 assert.equal(quoteDraft(s,null).orderTotalMinor,17700000);
});
test('Поиск предлагает другой срок, сохраняя исходные даты до применения',()=>{
 for(const [name,checkOut] of [['Здоровье','2027-01-01'],['Перезагрузка','2026-12-26']]){
  const searchFilters=[resortType,'Программы: '+name];
  const next=proposedStay(searchFilters,search);
  assert.equal(next.checkOut,checkOut);
  assert.equal(search.checkOut,'2026-12-29');
  assert.equal(discoveryOffers({...base,searchFilters},null).length,0);
  assert.equal(discoveryOffers({...base,searchFilters,search:next},null).length,1);
 }
});
test('Недавний поиск восстанавливает фильтры санатория отдельно от обычного поиска',()=>{
 const regular=rememberSearch({...base,searchFilters:[]},search);
 const both=rememberSearch({...regular,searchFilters:selected.searchFilters},search);
 const changed=updateSearchOptions(both,{searchFilters:[resortType,stress]});
 assert.equal(changed.recentSearches.length,2);
 assert.equal(resortMode(changed.recentSearches[1].filtersSnapshot.searchFilters),false);
 assert.deepEqual(rememberSearch(regular,changed.recentSearches[0]).searchFilters,[resortType,stress]);
});
test('Второй взрослый может заполниться из профиля, детское место остаётся свободным',()=>{
 const s=startDraft({...selected,search:{...search,childrenAges:[8]}},sourceId,'spa-family');
 const user={travelers:[{name:'Иван',surname:'Соколов'},{name:'Илья',surname:'Соколов'}]};
 const patch=resortGuestPatch(s.draft,user);
 assert.equal(patch.spa.people['adult-1'].name,'Иван');
 assert.equal(patch.spa.people['child-8-0'],undefined);
 patch.spa.people['adult-1'].name='Олег';
 assert.equal(resortGuestPatch({...s.draft,...patch},user).additionalGuest.name,'Олег');
});
const long={...base,search:{...search,checkIn:'2027-02-01',checkOut:'2027-02-11'}};
const results=(s,...filters)=>discoveryOffers({...s,searchFilters:[resortType,...filters]},null);
test('Пересечение программы с профилем, направлением и сроком у нескольких поставщиков',()=>{
 assert.deepEqual(new Set(results(long,stress,anti).map(r=>r.h.id)),new Set([sourceId,essId,sunId]));
 assert.deepEqual(results(base,stress,anti).map(r=>r.h.id),[sourceId]);
 assert.deepEqual(new Set(results(long,'Профиль лечения: Иммунитет').map(r=>r.h.id)),new Set([rusId,essId,sunId]));
 assert.deepEqual(results(long,'Профиль лечения: Иммунитет','Программы: СТОП ОРВИ').map(r=>r.h.id),[rusId]);
 const ess={...long,search:{...long.search,city:'Ессентуки'}};
 assert.deepEqual(results(ess,'Профиль лечения: Суставы и позвоночник').map(r=>r.h.id),[essId]);
 assert.equal(results(ess,'Программы: Здоровый позвоночник').length,0);
 assert.equal(proposedStay([resortType,anti],{...search,city:'Ессентуки'}).checkOut,'2027-01-01');
});
test('Три ночи в стандарте. Совпадение цен двух взрослых и дополнительного детского места с формами',()=>{
 const short={...base,search:{...search,checkOut:'2026-12-25'}};
 for(const [id,pair,family] of [[essId,5865000,7734150],[rusId,4806000,6007500],[sunId,4248000,5522400]]){
  assert.equal(results(short).find(r=>r.h.id===id).q.cashDueMinor,pair);
  const familySearch={...short,search:{...short.search,childrenAges:[8]}};
  assert.equal(results(familySearch).find(r=>r.h.id===id).q.cashDueMinor,family);
 }
});
test('Путёвки разных гостей сохраняют тариф своего номера и своего санатория',()=>{
 for(const [id,roomId,first,second,amount,upgraded] of [
  [essId,'ess-twin','joints','rest',20878000,20878000],
  [rusId,'rus-plus','orvi','wellness',18540000,20700000],
  [sunId,'sun-junior','spine','holiday',16200000,18640000]
 ]){
  const s=startDraft(long,id,'multi');
  s.draft.spa.choices={'adult-0':first,'adult-1':second};
  assert.equal(spaBasket(s.draft).total,amount);
  assert.equal(quoteDraft(s,null).orderTotalMinor,amount);
  Object.assign(s.draft,{roomId,rateId:roomId+'-stay'});
  assert.equal(quoteDraft(s,null).orderTotalMinor,upgraded);
  assert.equal(quoteDraft(s,null).paymentSchedule.nowMinor,upgraded/10);
  s.draft.spa.choices['adult-1']='reset';
  assert.equal(spaBasket(s.draft).complete,false);
 }
});
test('Восемь лет на дополнительном месте. Лечебная детская программа в каждом санатории',()=>{
 for(const [id,key,price] of [[essId,'ess-child-health',6982450],[rusId,'orvi',5175000],[sunId,'strong',4776000]]){
  const s=startDraft({...long,search:{...long.search,childrenAges:[8]}},id,'child');
  s.draft.spa.choices['child-8-0']=key;
  assert.equal(spaBasket(s.draft).rows[2].price,price);
 }
});

test('У всех санаториев в деталях есть адрес и цена из выдачи с полным пансионом',()=>{
 const state={...base,searchFilters:[resortType,'Питание: Полный пансион']};
 const offers=discoveryOffers(state,null);
 for(const id of [sourceId,essId,rusId,sunId]){
  const listed=offers.find(({h})=>h.id===id);
  assert.ok(listed,id);
  const booking=startDraft(state,id,'spa-details',null,undefined,{fromSearch:true,rateId:listed.q.rateId});
  assert.equal(lowestHotelOffer(booking,null)?.quote.lodgingMinor,listed.q.lodgingMinor,id);
  assert.ok(hotelDetailLocation(id)?.address,id);
 }
});

test('Питание в списке номеров учитывает путёвки взрослых и ребёнка, а кровати фильтруют номера',()=>{
 const state=startDraft({...base,search:{...search,childrenAges:[8]}},sourceId,'family-rooms');
 const filtered=updateRoomFilters(state,{...activeRoomFilters(state),meals:['Полный пансион'],beds:['Две односпальные']});
 const {matching}=groupedRoomOffers(filtered,null);
 assert.deepEqual(matching.map(({room})=>room.id),['istochnik-twin']);
 const {rows,minimum}=spaBasket(filtered.draft);
 assert.equal(minimum,21366000);
 assert.equal(matching[0].rates[0].quote.lodgingMinor,minimum);
 assert.deepEqual(guestPrograms(filtered.draft,rows[2].seat).map(p=>p.id),['rest']);
 assert.equal(guestPrograms(filtered.draft,rows[0].seat)[0].id,'rest');
 assert.equal(spaBasket(state.draft).minimum,19786000);
});

test('Выбранные путёвки сохраняются при смене фильтров и пересчитываются для другого номера',()=>{
 const state=startDraft(long,sunId,'room-switch');
 const [first,second]=spaBasket(state.draft).rows;
 state.draft.spa.choices[first.seat.key]='spine';
 const filtered=updateRoomFilters(state,{...activeRoomFilters(state),treatment:['Без лечения']});
 assert.deepEqual(guestPrograms(filtered.draft,second.seat).map(p=>p.id),['holiday']);
 assert.equal(spaBasket(filtered.draft).complete,false);
 filtered.draft.spa.choices[second.seat.key]='holiday';
 const offers=groupedRoomOffers(filtered,null).matching;
 assert.deepEqual(offers.map(({rates})=>rates[0].quote.lodgingMinor),[16200000,18640000,18640000]);
 const upgraded=selectRoomRate(filtered,null,offers[1].rates[0].rate.id);
 assert.equal(upgraded.draft.roomId,'sun-junior');
 assert.equal(quoteDraft(upgraded,null).orderTotalMinor,18640000);
 assert.deepEqual(spaBasket(upgraded.draft).rows.map(r=>r.program.id),['spine','holiday']);
});

test('Железноводск, 22 декабря — 1 января. Ребёнок 5 лет и подросток 15 лет в одном номере',()=>{
 const state={...base,searchFilters:[],search:{...search,city:'Железноводск',checkOut:'2027-01-01',adults:1,childrenAges:[5,15]}};
 assert.ok(discoveryOffers(state,null).some(r=>r.h.id===sourceId));
 assert.deepEqual(results(state).map(r=>r.h.id),[sourceId]);
 const booking=startDraft(state,sourceId,'mixed-ages');
 const d=booking.draft;
 const [adult,child,teen]=spaBasket(d).rows;
 assert.equal(teen.seat.key,'child-15-0');
 const women=guestPrograms(d,adult.seat).find(p=>p.id==='women');
 assert.ok(women);
 assert.ok(!guestPrograms(d,teen.seat).includes(women));
 d.spa=setGuestProgram(d,adult.seat.key,women,true);
 assert.deepEqual(d.spa.choices,{'adult-0':'women'});
 d.spa=setGuestProgram(d,child.seat.key,guestPrograms(d,child.seat).find(p=>p.id==='rest'),true);
 const basket=spaBasket(d);
 assert.ok(basket.complete);
 assert.equal(basket.rows[0].price,basket.rows[2].price);
 assert.ok(basket.rows[1].price<basket.rows[2].price);
 assert.equal(quoteDraft(booking,null).orderTotalMinor,basket.total);
});
test('В каждом санатории можно выбрать путёвки для четверых, включая детей 5 и 15 лет',()=>{
 const state={...long,search:{...long.search,childrenAges:[5,15]}};
 assert.deepEqual(new Set(results(state,'Профиль лечения: Общее оздоровление').map(r=>r.h.id)),new Set([sourceId,essId,rusId,sunId,kazanId]));
 for(const id of [sourceId,essId,rusId,sunId,kazanId]){
  const booking=startDraft(state,id,'family-four');
  const rooms=groupedRoomOffers(booking,null).matching;
  assert.equal(rooms.length,id===kazanId?3:1);
  assert.ok(rooms.every(r=>r.room.maxGuests>=4));
  const d=booking.draft;
  const {minimum,rows}=spaBasket(d);
  for(const {seat,base} of rows){
   assert.ok(guestPrograms(d,seat).includes(base));
   d.spa=setGuestProgram(d,seat.key,base);
  }
  assert.equal(spaBasket(d).count,4);
  assert.equal(quoteDraft(booking,null).orderTotalMinor,minimum);
 }
});

test('Санаторно-курортная карта зависит от путёвки каждого гостя и пересчитывается при замене',()=>{
 for(const [hotel,adultHealth,childHealth,adultRest,childRest] of [
  [sourceId,'anti',null,'rest','light'],
  [essId,'ess-health','ess-child-health','rest','ess-child'],
  [rusId,'rus-base','orvi','wellness','wellness'],
  [sunId,'strong','formula','holiday','holiday'],
  [kazanId,'kazan-sleep','kazan-kids','kazan-rest','kazan-rest']
 ]){
  const {draft}=startDraft({...long,search:{...long.search,childrenAges:[8]}},hotel,'cards');
  const required=()=>spaBasket(draft).rows.map(r=>r.needsSpaCard);
  assert.deepEqual(required(),[undefined,undefined,undefined]);
  draft.spa.choices={'adult-0':adultRest,'adult-1':adultHealth,'child-8-0':childRest};
  assert.deepEqual(required(),[false,true,false]);
  draft.spa.choices['adult-1']=adultRest;
  assert.deepEqual(required(),[false,false,false]);
  if(childHealth){
   draft.spa.choices['child-8-0']=childHealth;
   assert.deepEqual(required(),[false,false,true]);
   draft.spa.choices['adult-0']=draft.spa.choices['adult-1']=adultHealth;
   assert.deepEqual(required(),[true,true,true]);
  }
 }
});

test('Равновесие · программа из поиска не назначается второму гостю, цена зависит от номера',()=>{
 const state={...base,search:{...search,city:'Казань'},searchFilters:[resortType,stress,'Программы: Спокойный сон','Питание: Всё включено']};
 const offers=discoveryOffers(state,null);
 assert.deepEqual(offers.map(({h})=>h.id),[kazanId]);
 assert.equal(offers[0].q.orderTotalMinor,8820000);
 assert.equal(results(state,'Питание: Полный пансион').length,0);
 const draftState=startDraft(state,kazanId,'kazan',null,undefined,{fromSearch:true});
 const {draft}=draftState;
 const rooms=groupedRoomOffers(draftState,null).matching;
 assert.ok(rooms.every(r=>r.rates.length===1));
 assert.equal(rooms[0].rates[0].quote.orderTotalMinor,8820000);
 assert.equal(rooms[1].rates[0].quote.orderTotalMinor,10206000);
 const {rows,suggested}=spaBasket(draft);
 assert.deepEqual(suggested.map(p=>p.id),['kazan-sleep']);
 draft.spa=setGuestProgram(draft,rows[0].seat.key,suggested[0]);
 assert.equal(spaBasket(draft).count,1);
 draft.spa=setGuestProgram(draft,rows[1].seat.key,rows[1].base);
 assert.equal(quoteDraft(draftState,null).orderTotalMinor,8820000);
 assert.equal(quoteDraft(draftState,null).paymentSchedule.nowMinor,1260000);
 draft.spa=setGuestProgram(draft,rows[0].seat.key);
 assert.deepEqual(draft.spa.choices,{'adult-1':'kazan-rest'});
});
