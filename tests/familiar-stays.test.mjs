import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCommerce,ensureAccount} from '../app/src/booking/model.ts';
import {historyFixture} from '../app/src/profile/historyDemo.ts';
import {hotelPreferenceFeatures} from '../app/src/booking/hotelPreferences.ts';
import {discoveryOffers} from '../app/src/booking/offers.ts';
import {familiarStayContext,familiarStayOffers} from '../app/src/booking/stayRecommendations.ts';
import {familiarComparisonTitle,familiarProfile,familiarProfileParts,familiarReason} from '../app/src/booking/familiarStayCopy.ts';
import {availableTravelReels} from '../app/src/booking/travelReels.ts';
import scenes from '../app/src/catalogue/scenes.json' with {type:'json'};
import {activateTripScenario} from '../app/src/booking/demoTripScenarios.ts';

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
  assert.ok(match.shared.includes(match.feature));
  assert.ok(!match.shared.includes('Wi-Fi'));
  assert.ok(familiarReason(match));
  for(const id of [h.id,match.source.id]){
   const features=hotelPreferenceFeatures(id);
   assert.ok(match.shared.every(key=>features.includes(key)));
   if(match.title==='Спа и бассейн')assert.ok(features.includes('Бассейн'));
   if(match.title==='Вкусные завтраки')assert.ok(features.includes('Гастро'));
  }
 }
});

test('The first three homepage comparisons reflect three different booked hotels',()=>{
 const scene=scenes.find(s=>s.id==='find');
 const state=activateTripScenario(initialCommerce(),owner,scene.trip,'catalogue-booking');
 for(const [index,{hotelId,dates}] of scene.pastStays.entries()){
  state.bookings.push(historyFixture(owner,hotelId,'KEYS-'+(102+index),'past',Date.now(),dates));
 }
 state.search={...state.search,city:'Любой город'};
 state.searchSort='reviews-desc';
 const offers=discoveryOffers(state,owner);
 const excluded=new Set(availableTravelReels(offers).map(r=>r.hotelId));
 const results=familiarStayOffers(state,owner,offers,excluded);
 const booked=new Set(state.bookings.map(b=>b.draft.hotelId));
 assert.equal(booked.size,3);
 assert.deepEqual(new Set(results.slice(0,3).map(r=>r.match.source.id)),booked);
 for(const {h,match} of results){
  assert.ok(!booked.has(h.id));
  assert.ok(hotelPreferenceFeatures(h.id).includes(match.feature));
  assert.ok(hotelPreferenceFeatures(match.source.id).includes(match.feature));
 }
 const titles=results.slice(0,3).map(r=>familiarComparisonTitle(r.match.source).replaceAll(' ',' ')).join(' ');
 assert.match(titles,/Mantera в Сочи/);
 assert.match(titles,/«Линии и сады» в Петербурге/);
 assert.match(titles,/«Тихая Катунь» на Алтае/);
});

test('The profile and each explanation use the features of the actual booking and alternative',()=>{
 const state=makeState();
 state.bookings=[historyFixture(owner,'orbit-sea','KEYS-101','past')];
 const results=familiarStayOffers(state,owner,discoveryOffers(state,owner),new Set());
 const {sources,features}=familiarStayContext(results);
 assert.deepEqual(sources.map(h=>h.id),['orbit-sea']);
 assert.deepEqual(familiarProfileParts(features,false,2),{intro:'Вы бронировали отель',highlight:'у моря со спа и бассейном'});
 assert.match(familiarProfile(features,false),/у\sморя со\sспа/);
 assert.equal(familiarComparisonTitle(sources[0]),'Что общего с Mantera в Сочи');
 const reason=shared=>familiarReason({feature:'Спа',shared});
 assert.equal(reason(['Спа','Бассейн','Парк рядом']),'В отеле есть спа и бассейн, а рядом — парк для прогулок');
 assert.doesNotMatch(reason(['Спа','Бассейн']),/парк/);
 assert.doesNotMatch(reason(['Спа']),/бассейн|парк/);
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
 const {sources,features}=familiarStayContext(results);
 assert.equal(sources.length,2);
 for(const {match} of results){
  assert.ok(familiarComparisonTitle(match.source).includes(match.source.id==='orbit-sea'?'Mantera':match.source.name));
  assert.ok(!familiarReason(match).includes(match.source.name));
 }
 assert.ok(features.has('Спа'));
 assert.ok([...features].every(key=>sources.every(h=>hotelPreferenceFeatures(h.id).includes(key))));
 assert.doesNotMatch(familiarProfile(features,true),/моря|центре|бассейн/);
 assert.equal(familiarProfileParts(features,true,2).intro,'Вы бронировали отели');
 assert.doesNotMatch(familiarProfileParts(features,true,2).highlight,/моря|центре|бассейн/);
 assert.equal(familiarProfileParts(new Set(),true,2).highlight,'');
 assert.equal(familiarProfile(new Set(),true),'Нашли отели, похожие на те, что вы бронировали');
});

test('Comparison headings avoid repeating the hotel prefix and quotes',()=>{
 for(const name of ['Отель «Маяк»','Отель Маяк','Маяк']){
  assert.equal(familiarComparisonTitle({id:'example',name}),'Что общего с отелем «Маяк»');
 }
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
