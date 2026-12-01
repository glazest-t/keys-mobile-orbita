import test from 'node:test';
import assert from 'node:assert/strict';
import promotions from '../spec/hotel-promotions.json' with {type:'json'};
import {catalog,initialCommerce,ensureAccount,startDraft,quoteDraft,commitBooking,nights} from '../app/src/booking/model.ts';
import {discoveryOffers} from '../app/src/booking/offers.ts';
import {discountPercent} from '../app/src/booking/promotions.ts';
import {collectionSearch,popularCities} from '../app/src/booking/search.ts';
import {specialOffers} from '../app/src/booking/specialOffers.ts';
import {saveSwipePreferences} from '../app/src/booking/swipePreferences.ts';
const owner='promo-qa';
function state(city){const s=ensureAccount(initialCommerce(),owner);s.accounts[owner].loyalty=false;s.search={...s.search,city,checkIn:'2026-12-12',checkOut:'2026-12-15',adults:2,childrenAges:[]};return s;}
test('At least 30% of the catalogue has public demo promotions with discounts up to 50%',()=>{
 const entries=Object.entries(promotions.basisPoints);assert.ok(entries.length>=Math.ceil(catalog.hotels.length*.3));assert.deepEqual([...new Set(entries.map(([,v])=>v))].sort(),[1000,2000,3000,5000]);
 for(const [id,bps] of entries){
  const hotel=catalog.hotels.find(h=>h.id===id);assert.ok(hotel);
  let s=startDraft(state(hotel.city),id,'promo-'+id);const q=quoteDraft(s,owner);
  assert.equal(q.hotelDiscountMinor,Math.round(q.baseLodgingMinor*bps/10000));assert.equal(discountPercent(q),bps/100);
  const styled=saveSwipePreferences(s,owner,['spa'],true);
  const offer=discoveryOffers(styled,owner,{rankByStyle:true}).find(o=>o.h.id===id);
  assert.ok(offer,id);
  const opened=startDraft(styled,id,'promo-styled-'+id,owner,undefined,{themes:['spa'],rateId:offer.q.rateId,fromSearch:true});
  assert.equal(quoteDraft(opened,owner).lodgingMinor,offer.q.lodgingMinor,id);
  assert.equal(discountPercent(offer.q),bps/100,id);
  s.draft.contact={name:'Анна',surname:'Примерова',phone:'+79990000001',email:'qa@example.test'};
  s=commitBooking(s,owner,q,'success');assert.equal(s.bookings.at(-1).operation.paidCashMinor,q.cashDueMinor);
 }
});
test('Each special offer opens discounted stays with dates appropriate for its banner',()=>{
 const s=state('Сочи'), today='2026-12-01';
 for(const {id} of specialOffers){
  const search=collectionSearch(s.search,id,today);
  const results=discoveryOffers({...s,search,collection:id},owner);
  assert.equal(search.city,'Любой город');
  assert.equal(search.adults,s.search.adults);
  assert.ok(results.length>0&&results.every(offer=>discountPercent(offer.q)>=10),id);
  if(id==='special-discount')assert.equal(discountPercent(results[0].q),50);
  if(id==='special-near-dates')assert.equal(search.checkIn,today);
  if(id==='special-long-stay')assert.ok(nights(search)>=7);
  if(id==='special-seasonal')assert.equal(search.checkIn,'2026-12-15');
 }
});
test('Hot-deal banner and bonus filter select the same hotels with or without travel style',()=>{
 for(const city of popularCities){
  for(const withStyle of [false,true]){
   const s=withStyle?saveSwipePreferences(state(city),owner,['spa'],true):state(city);
   const expected=catalog.hotels.filter(h=>h.city===city&&promotions.basisPoints[h.id]&&(!h.styleExample||withStyle)).map(h=>h.id).sort();
   const options={rankByStyle:true};
   const fromBanner=discoveryOffers({...s,collection:'discount'},owner,options).map(o=>o.h.id).sort();
   const fromFilter=discoveryOffers({...s,searchFilters:['Бонусы и скидки: Горячие скидки']},owner,options).map(o=>o.h.id).sort();
   assert.deepEqual(fromBanner,expected,city);assert.deepEqual(fromFilter,expected,city);
  }
 }
});
