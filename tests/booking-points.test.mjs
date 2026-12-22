import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCommerce,ensureAccount,startDraft,quoteDraft,decodeCommerce} from '../app/src/booking/model.ts';
import {scopeBookingDraft} from '../app/src/booking/bookingSession.ts';
import {discoveryOffers} from '../app/src/booking/offers.ts';
import {lowestHotelOffer,selectRoomRate} from '../app/src/booking/roomOffers.ts';
import {enrollHotelProgramAtCheckout,hasHotelProgram} from '../app/src/rewards/loyalty.ts';

const owner='points-test',hotel='orbit-sea';
function setup(hotelLoyalty=true){
 const s=ensureAccount(initialCommerce(),owner,{hotelLoyalty});
 s.search={...s.search,city:'Сочи',adults:1,childrenAges:[],checkIn:'2026-12-19',checkOut:'2026-12-21'};
 return s;
}
const offer=s=>discoveryOffers(s,owner).find(o=>o.h.id===hotel);

test('First hotel enrollment is previewed consistently without joining or debiting during discovery',()=>{
 const s=setup(false),balances={...s.payment.balances};
 const {q}=offer(s);
 const opened=startDraft(s,hotel,'first',owner,undefined,{rateId:q.rateId,fromSearch:true});
 assert.equal(lowestHotelOffer(opened,owner).quote.cashDueMinor,q.cashDueMinor);
 assert.equal(hasHotelProgram(opened,owner,hotel),false);
 const checkout=enrollHotelProgramAtCheckout(opened,owner);
 assert.equal(hasHotelProgram(checkout,owner,hotel),true);
 assert.equal(quoteDraft(checkout,owner).cashDueMinor,q.cashDueMinor);
 assert.deepEqual(checkout.payment.balances,balances);
});

test('Sign-in enables points, a manual opt-out survives a rate change and reload',()=>{
 const guest=startDraft(setup(),hotel,'guest',null);
 assert.equal(quoteDraft(guest,null).applied.pointsMinor,0);
 const signed=scopeBookingDraft(guest,owner);
 assert.ok(quoteDraft(signed,owner).applied.pointsMinor>0);
 signed.draft.usePoints=false;
 const changed=selectRoomRate(signed,owner,'sea-standard-breakfast');
 const restored=scopeBookingDraft(decodeCommerce(JSON.stringify(changed)),owner);
 assert.equal(restored.draft.usePoints,false);
 assert.equal(quoteDraft(restored,owner).applied.pointsMinor,0);
 assert.equal(lowestHotelOffer(restored,owner).quote.applied.pointsMinor,0);
 assert.equal(startDraft(restored,hotel,'next',owner).draft.usePoints,true);
});

test('Full redemption and empty wallets both keep discovery, room and payment prices aligned',()=>{
 const s=setup();
 s.payment.balances['hotel:'+hotel+':'+owner]=0;
 for(const keys of [0,1000000]){
  s.payment.balances['keys:'+owner]=keys;
  const {q}=offer(s),opened=startDraft(s,hotel,'edge',owner);
  assert.equal(q.cashDueMinor,keys?0:q.lodgingMinor);
  assert.equal(lowestHotelOffer(opened,owner).quote.cashDueMinor,q.cashDueMinor);
  assert.equal(quoteDraft(opened,owner).cashDueMinor,q.cashDueMinor);
 }
});

test('A lower bound above the cheapest stay does not silently substitute a more expensive room',()=>{
 const s=setup(),min=offer(s).q.lodgingMinor+1;
 assert.equal(offer({...s,priceMode:'stay',priceRangeMinor:{min,max:null}}),undefined);
});

test('Family and Friendly Rate searches keep the same qualifying offer on the hotel and room screens',()=>{
 const previous=globalThis.location;
 try{
  globalThis.location={href:'http://localhost/?variant=november'};
  const family=setup(),friendly=setup();
  family.search.childrenAges=[5];
  friendly.accounts[owner].hotelierStatus='approved';
  friendly.collection='friendly';
  friendly.payment.balances['hotel:'+hotel+':'+owner]=20000;
  for(const s of [family,friendly]){
   const {q}=offer(s);
   assert.equal(q.rateId,s===family?'plan-orbit-sea-family-rate':'sea-friendly-rate');
   const opened=startDraft(s,hotel,'selected',owner,undefined,{rateId:q.rateId,fromSearch:true});
   const best=lowestHotelOffer(opened,owner);
   assert.equal(best.rate.id,q.rateId);
   assert.equal(best.quote.cashDueMinor,q.cashDueMinor);
   assert.equal(quoteDraft(opened,owner).cashDueMinor,q.cashDueMinor);
  }
 }finally{
  if(previous===undefined)delete globalThis.location;
  else globalThis.location=previous;
 }
});

test('Full redemption keeps positive stay prices for search, sorting, filters and room selection',()=>{
 const s=setup();
 s.payment.balances['keys:'+owner]=1000000;
 s.search.checkOut='2026-12-20';
 s.searchSort='price';
 const offers=discoveryOffers(s,owner);
 assert.ok(offers.length>1);
 const prices=offers.map(({q})=>q.lodgingMinor);
 assert.ok(offers.every(({q})=>q.cashDueMinor===0&&q.lodgingMinor>=100));
 assert.deepEqual(prices,[...prices].sort((a,b)=>a-b));
 const price=prices[0];
 const exact=discoveryOffers({...s,priceMode:'stay',priceRangeMinor:{min:price,max:price}},owner);
 assert.ok(exact.length);
 assert.ok(exact.every(({q})=>q.lodgingMinor===price));
 const {h,q}=exact[0];
 const opened=startDraft(s,h.id,'full',owner,undefined,{rateId:q.rateId,fromSearch:true});
 assert.equal(lowestHotelOffer(opened,owner).quote.lodgingMinor,price);
 assert.equal(quoteDraft(opened,owner).cashDueMinor,0);
});
