import test,{beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {available,catalog,commitBooking,ensureAccount,initialCommerce,quoteDraft,startDraft} from '../app/src/booking/model.ts';
import {discoveryOffers} from '../app/src/booking/offers.ts';
import {groupedRoomOffers,includedRateServices,rateMealLabel,rateTitle,roomOffers,selectRoomRate,updateRoomSearch} from '../app/src/booking/roomOffers.ts';
import {emptyRoomSelectionFilters} from '../app/src/booking/roomFilters.ts';
import {catalogRoomsByHotel,travelPlanForRoom,travelPlanRate} from '../app/src/booking/travelPlanCatalog.ts';
import {travelStyleReasonItems} from '../app/src/booking/travelStyleReasons.ts';
import {nearbyDateOffers,withDemoNearbyDate} from '../app/src/booking/nearbyDates.ts';
import approved from '../spec/travel-plan-offers.json' with {type:'json'};

const owner='travel-plan-guest';
beforeEach(t=>t.mock.timers.enable({apis:['Date'],now:new Date('2026-11-30T12:00:00+03:00')}));
function search(themes,{adults=2,childrenAges=[]}={}){
 const state=ensureAccount(initialCommerce(),owner);
 return {...state,search:{city:'Сочи',checkIn:'2026-12-12',checkOut:'2026-12-13',adults,childrenAges},
  swipePreferences:{[owner]:{themes,completed:true}}};
}
const results=state=>discoveryOffers(state,owner,{rankByStyle:true});
const mantera=state=>results(state).find(({h})=>h.id==='orbit-sea');
const open=(state,{h,q})=>startDraft(state,h.id,'travel-plan',owner,undefined,{themes:state.swipePreferences[owner].themes,rateId:q.rateId,fromSearch:true});
test('Children in the guest count surface eligible family rates even without the family preference',()=>{
 const familyRate='plan-orbit-city-family-rate';
 for(const themes of [[],['discover','culture','active']]){
  const base=search(themes,{adults:1,childrenAges:[5,8]});
  const state={...base,search:{...base.search,city:'Москва',checkIn:'2026-12-03',checkOut:'2026-12-05'}};
  const result=results(state).find(({h})=>h.id==='orbit-city');
  assert.ok(result);
  assert.equal(result.q.rateId,familyRate);
  const draft=open(state,result);
  const {matching,other}=groupedRoomOffers(draft,owner);
  assert.equal(matching[0].room.title,'Семейный номер с зоной для игр');
  assert.equal(matching[0].rates[0].rate.id,familyRate);
  assert.ok(!other.some(({room})=>room.id===matching[0].room.id));
  const adultsOnly=updateRoomSearch(draft,owner,{...state.search,childrenAges:[]});
  assert.notEqual(adultsOnly.draft.rateId,familyRate);
  assert.ok(!roomOffers(adultsOnly,owner).some(({room})=>room.id===matching[0].room.id));
 }
});
test('The approved catalog is bookable and keeps the exact approved titles and included services',()=>{
 assert.equal(approved.rates.length,317);
 for(const entry of approved.rates){
  const rate=catalog.rates.find(r=>r.id===entry.id);
  assert.ok(rate&&rate.nightlyMinor>0,entry.id);
  assert.equal(rateTitle(rate),entry.title);
  assert.deepEqual(includedRateServices(rate).slice(0,entry.includedServiceIds.length).map(s=>s.id),entry.includedServiceIds);
  const friendly=catalog.rates.find(r=>r.baseRateId===rate.id);
  assert.equal(friendly.nightlyMinor,Math.round(rate.nightlyMinor*.65));
 }
});
test('Every room-priced hotel has three public room categories and every room has three distinct public rates',()=>{
 const base=search([]);
 for(const hotel of catalog.hotels){
  const state={...base,search:{...base.search,city:hotel.city,adults:1,checkOut:hotel.pricing==='perGuest'?'2026-12-15':base.search.checkOut}};
  const draft=startDraft(state,hotel.id,'public-room-options',owner);
  const regular=roomOffers(draft,owner);
  if(hotel.pricing==='perGuest'){
   assert.ok(draft.draft.spa);
   assert.ok(regular.length>=2&&regular.every(room=>room.rates.length===1));
   continue;
  }
  assert.ok(new Set(regular.map(({room})=>room.title)).size>=3,hotel.id);
  for(const {room,rates} of regular){
   assert.ok(rates.length>=3,room.id);
   assert.equal(new Set(rates.map(({rate})=>rateTitle(rate))).size,rates.length,room.id);
   assert.ok(rates.every(({rate,quote})=>rate.kind==='standard'&&quote.rateId===rate.id&&quote.lodgingMinor>0),room.id);
  }
  for(const room of catalogRoomsByHotel.get(hotel.id)){
   const plan=travelPlanForRoom(room.id);
   if(!plan)continue;
   const planState={...state,search:{...state.search,adults:plan.party.minAdults,childrenAges:Array(plan.party.minChildren).fill(6)}};
   const planDraft=startDraft(planState,hotel.id,'themed-room-options',owner,undefined,{themes:[plan.categoryId],rateId:plan.id});
   const matching=groupedRoomOffers(planDraft,owner).matching;
   const themeRooms=matching.filter(item=>travelPlanForRoom(item.room.id)?.categoryId===plan.categoryId);
   assert.equal(new Set(themeRooms.map(item=>item.room.title)).size,3,`${hotel.id}: ${plan.categoryId}`);
   const offer=themeRooms.find(item=>item.room.id===room.id);
   assert.ok(offer&&offer.rates.length>=3,room.id);
   assert.equal(new Set(offer.rates.map(({rate})=>rateTitle(rate))).size,offer.rates.length,room.id);
   for(const {rate} of offer.rates){
    assert.equal(rate.kind,'standard');
    assert.ok(plan.includedServiceIds.every(id=>includedRateServices(rate).some(service=>service.id===id)),rate.id);
   }
  }
 }
});
test('Family search quotes a room for the whole party and includes the kids room and nanny in the rate',()=>{
 const state=search(['family'],{childrenAges:[4,7,10]});
 const selected=mantera(state);
 assert.equal(selected.q.rateId,'plan-orbit-sea-family-rate');
 const resultReasons=travelStyleReasonItems('orbit-sea',['family'],'',{commerce:state,offer:selected.q});
 assert.ok(resultReasons.every(({text})=>!/няней|без доплаты/.test(text)));
 const draft=open(state,selected);
 const first=roomOffers(draft,owner)[0];
 assert.equal(first.room.id,draft.draft.roomId);
 assert.equal(first.room.maxGuests,5);
 assert.equal(first.rates[0].quote.lodgingMinor,selected.q.lodgingMinor);
 const familyRooms=groupedRoomOffers(draft,owner).matching;
 assert.equal(familyRooms.length,3);
 assert.ok(familyRooms.every(({room})=>room.maxGuests===5));
 const inclusions=includedRateServices(first.rates[0].rate);
 assert.match(inclusions.find(service=>service.id==='kids-room').detail,/Детская комната без доплаты/);
 assert.match(inclusions.find(service=>service.id==='nanny').detail,/60 минут с няней/);
 assert.equal(available(draft,draft.draft.roomId,{...state.search,adults:3}),false);
 assert.equal(mantera(search(['family'],{adults:3,childrenAges:[4,7,10]})),undefined);
 assert.equal(travelPlanRate(mantera(search(['family'])).q.rateId),undefined);

 draft.draft.contact={name:'Анна',surname:'Примерова',phone:'+79001234567',email:'anna@example.test'};
 const booking=commitBooking(draft,owner,quoteDraft(draft,owner),'success').bookings[0];
 assert.equal(booking.draft.rateId,selected.q.rateId);
 assert.equal(booking.quote.serviceTotalMinor,0);
});
test('Romantic and spa rates are ranked first when eligible, with the same selection on opening',()=>{
 for(const [theme,service] of [['romantic','sparkling'],['spa','thermal-zone']]){
  const state=search([theme]), offers=results(state);
  assert.ok(travelPlanRate(offers[0].q.rateId));
  const selected=mantera(state),draft=open(state,selected),rate=roomOffers(draft,owner)[0].rates[0].rate;
  assert.equal(rate.id,selected.q.rateId);
  assert.ok(includedRateServices(rate).some(item=>item.id===service));
 }
 const state=search(['romantic'],{adults:1});
 assert.ok(results(state).every(({q})=>!travelPlanRate(q.rateId)));
 const draft=open(search(['romantic']),mantera(search(['romantic'])));
 const tooMany={...draft,draft:{...draft.draft,search:{...draft.search,adults:3}}};
 assert.throws(()=>selectRoomRate(tooMany,owner,draft.draft.rateId),/недоступно/);
 assert.match(rateMealLabel(catalog.rates.find(r=>r.id===draft.draft.rateId)),/Ужин для двоих · 1 раз/);
});
test('Style is combined with hotel filters and the price interval falls back to an eligible ordinary rate',()=>{
 const state=search(['spa']);
 const selected=mantera(state);
 const withFilters={...state,searchFilters:['Общие удобства: Бассейн','Общие удобства: Спа','Звездность отеля: 5 звёзд']};
 assert.equal(mantera(withFilters).q.rateId,selected.q.rateId);
 const without=discoveryOffers(state,owner).find(({h})=>h.id==='orbit-sea');
 const cheaper={...state,priceMode:'stay',priceRangeMinor:{min:null,max:without.q.lodgingMinor}};
 const fallback=mantera(cheaper);
 assert.equal(fallback.q.rateId,without.q.rateId);
 assert.equal(roomOffers(open(cheaper,fallback),owner)[0].rates[0].rate.id,fallback.q.rateId);
});
test('Nearby dates compare the same selected package',()=>{
 const state=search(['spa']),selected=mantera(state),draft=open(state,selected);
 const priced=withDemoNearbyDate(draft,owner);
 const offers=nearbyDateOffers(priced,owner);
 assert.equal(offers.find(offer=>offer.selected).priceMinor,selected.q.lodgingMinor);
 const alternative=offers.find(offer=>offer.cheaper);
 assert.ok(alternative);
 const quote=quoteDraft({...priced,draft:{...priced.draft,search:alternative.search}},owner);
 assert.equal(quote.rateId,selected.q.rateId);
 assert.equal(quote.lodgingMinor,alternative.priceMinor);
});
test('Room disclosure separates selected styles from other bookable rates',()=>{
 const state=search(['spa']),draft=open(state,mantera(state));
 const rates=offers=>offers.flatMap(offer=>offer.rates.map(({rate})=>rate));
 const {matching,other}=groupedRoomOffers(draft,owner);
 assert.equal(matching.length,3);
 assert.equal(rates(matching).length,9);
 assert.equal(rates(matching)[0].id,'plan-orbit-sea-spa-rate');
 assert.ok(rates(matching).every(rate=>travelPlanRate(rate.id)?.categoryId==='spa'));
 assert.ok(rates(other).some(rate=>!travelPlanRate(rate.id)));
 assert.ok(rates(other).some(rate=>rate.id==='plan-orbit-sea-romantic-rate'));
 assert.ok(rates(other).every(rate=>!rate.id.includes('plan-orbit-sea-family')));
 const ids=rates([...matching,...other]).map(rate=>rate.id);
 assert.equal(ids.length,new Set(ids).size);

 const alternative=selectRoomRate(draft,owner,'plan-orbit-sea-romantic-rate');
 const moved=updateRoomSearch(alternative,owner,{...state.search,checkIn:'2026-12-13',checkOut:'2026-12-14'});
 assert.equal(moved.draft.rateId,alternative.draft.rateId);

 const filtered={...draft,draft:{...draft.draft,roomFilters:{...emptyRoomSelectionFilters(),meals:['Завтрак включён'],beds:['Две односпальные']}}};
 const withTwinBreakfast=groupedRoomOffers(filtered,owner);
 assert.deepEqual(withTwinBreakfast.matching.map(({room})=>room.id),['plan-orbit-sea-spa-room-comfort']);
 assert.ok(rates(withTwinBreakfast.matching).every(rate=>rate.mealPlan==='breakfast'&&travelPlanRate(rate.id)?.includedServiceIds.includes('thermal-zone')));

 const breakfastWithoutStyle=discoveryOffers({...state,searchFilters:['Питание: Завтрак включён']},owner).find(({h})=>h.id==='orbit-sea').q;
 const budget={...state,searchFilters:['Питание: Завтрак включён'],priceMode:'stay',priceRangeMinor:{min:null,max:breakfastWithoutStyle.lodgingMinor}};
 const fallback=groupedRoomOffers(open(budget,mantera(budget)),owner);
 assert.ok(rates(fallback.matching).length>0);
 assert.ok(rates(fallback.matching).every(rate=>rate.mealPlan==='breakfast'&&!travelPlanRate(rate.id)));
 assert.ok(rates(fallback.other).every(rate=>rate.mealPlan==='breakfast'&&travelPlanRate(rate.id)?.categoryId!=='spa'));

 const moscow={...search(['romantic','culture'],{adults:1}),
  search:{city:'Москва',checkIn:'2026-12-04',checkOut:'2026-12-06',adults:1,childrenAges:[]}};
 const yauza=results(moscow).find(({h})=>h.id==='moscow-style-yauza');
 assert.ok(yauza);
 const withoutSpa=groupedRoomOffers(open(moscow,yauza),owner);
 assert.ok(rates(withoutSpa.matching).length>0);
 assert.ok(rates(withoutSpa.matching).every(rate=>!travelPlanRate(rate.id)));
 assert.ok(rates(withoutSpa.other).some(rate=>travelPlanRate(rate.id)?.categoryId==='spa'));

 const ordinary=startDraft(state,'orbit-sea','room-no-plans',owner);
 const ordinaryOffers=groupedRoomOffers(ordinary,owner);
 assert.equal(ordinaryOffers.other.length,0);
 assert.deepEqual(ordinaryOffers.matching,roomOffers(ordinary,owner));
});
