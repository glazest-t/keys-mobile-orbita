import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCommerce,ensureAccount} from '../app/src/booking/model.ts';
import {historyFixture} from '../app/src/profile/historyDemo.ts';
import {hotelPreferenceFeatures} from '../app/src/booking/hotelPreferences.ts';
import {discoveryOffers} from '../app/src/booking/offers.ts';
import {familiarStayOffers,similarStayOffers} from '../app/src/booking/stayRecommendations.ts';
import {availableTravelReels} from '../app/src/booking/travelReels.ts';

const owner='+79001234567';
function makeState(){
 const state=ensureAccount(initialCommerce(),owner);
 const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
 Object.assign(state.search,{city:'Любой город',checkIn:day(30),checkOut:day(37)});
 return state;
}

test('Familiar stays explain a shared feature without repeating booked hotels or nearby collections',()=>{
 const state=makeState();
 state.bookings=[historyFixture(owner,'orbit-sea','KEYS-101','past')];
 const offers=discoveryOffers(state,owner);
 const excluded=new Set(availableTravelReels(offers).map(r=>r.hotelId));
 for(const {h} of similarStayOffers(state,owner,offers,excluded))excluded.add(h.id);
 const results=familiarStayOffers(state,owner,offers,excluded);
 assert.equal(results.length,8);
 assert.equal(new Set(results.map(({h})=>h.id)).size,results.length);
 assert.ok(results.some(r=>r.match.title==='Вкусные завтраки'));
 assert.ok(results.some(r=>r.match.title==='Спа и бассейн'));
 for(const {h,q,match} of results){
  assert.equal(match.source.id,'orbit-sea');
  assert.notEqual(h.id,match.source.id);
  assert.ok(!excluded.has(h.id));
  assert.equal(q,offers.find(o=>o.h.id===h.id).q);
  for(const id of [h.id,match.source.id]){
   const features=hotelPreferenceFeatures(id);
   assert.ok(features.includes(match.feature));
   if(match.title==='Спа и бассейн')assert.ok(features.includes('Бассейн'));
   if(match.title==='Вкусные завтраки')assert.ok(features.includes('Гастро'));
  }
 }
});

test('A confirmed booking can explain a new feature, but completed stays take priority for shared ones',()=>{
 const state=makeState();
 state.bookings=[historyFixture(owner,'orbit-city','KEYS-102','future')];
 const offers=discoveryOffers(state,owner);
 const select=()=>familiarStayOffers(state,owner,offers,new Set());
 assert.ok(select().some(r=>r.match.source.id==='orbit-city'));
 state.bookings.push(historyFixture(owner,'orbit-sea','KEYS-101','past'));
 const results=select();
 assert.ok(results.every(({h})=>!['orbit-city','orbit-sea'].includes(h.id)));
 assert.equal(results.find(r=>r.match.feature==='Спа')?.match.source.id,'orbit-sea');
 assert.equal(results.find(r=>r.match.title==='Стильные номера')?.match.source.id,'orbit-city');
});

test('Familiar stays require personal, visible bookings and available alternatives',()=>{
 const state=makeState();
 const offers=discoveryOffers(state,owner);
 const select=()=>familiarStayOffers(state,owner,offers,new Set());
 assert.deepEqual(select(),[]);
 const past=historyFixture(owner,'orbit-sea','KEYS-101','past');
 state.bookings=[past];
 assert.deepEqual(familiarStayOffers(state,null,offers,new Set()),[]);
 assert.deepEqual(familiarStayOffers(state,owner,[],new Set()),[]);
 state.hiddenTrips={[owner]:[past.id]};
 state.bookings.push(historyFixture(owner,'orbit-city','KEYS-102','cancelled'),
  historyFixture('+79001234568','orbit-city','KEYS-103','past'),
  {...historyFixture(owner,'orbit-sea','KEYS-104','future'),draft:{...past.draft,bookingFor:'other'}});
 assert.deepEqual(select(),[]);
});
