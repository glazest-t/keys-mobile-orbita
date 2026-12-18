import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {initialCommerce,quoteDraft,startDraft} from '../app/src/booking/model.ts';
import {discoveryOffers} from '../app/src/booking/offers.ts';
import {availableTravelReels} from '../app/src/booking/travelReels.ts';

test('Each travel reel has local media and a matching bookable room for the dates shown',()=>{
 const state=initialCommerce();
 const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
 Object.assign(state.search,{city:'Любой город',checkIn:day(30),checkOut:day(37)});
 const reels=availableTravelReels(discoveryOffers(state,null));
 assert.equal(reels.length,6);
 assert.equal(new Set(reels.map(r=>r.hotelId)).size,reels.length);
 for(const {hotelId,offer:{h,q}} of reels){
  const media=ext=>new URL('../app/public/assets/travel-reels/'+hotelId+'.'+ext,import.meta.url);
  for(const ext of ['jpg','mp4'])assert.ok(statSync(media(ext)).size>0);
  assert.match(readFileSync(media('vtt'),'utf8'),/^WEBVTT[\s\S]*00:00:12\.000/);
  const search={...state.search,city:h.city};
  const opened=startDraft({...state,search},hotelId,'reel',null,undefined,{rateId:q.rateId,fromSearch:true});
  assert.equal(opened.draft.hotelId,h.id);
  assert.deepEqual(opened.draft.search,search);
  assert.equal(opened.draft.rateId,q.rateId);
  assert.equal(quoteDraft(opened,null).cashDueMinor,q.cashDueMinor);
 }
});

test('Travel reels skip unavailable hotels without reassigning clips to other offers',()=>{
 const state=initialCommerce();
 Object.assign(state.search,{city:'Любой город',adults:6,childrenAges:[3,5,7,9],withPet:true});
 const reels=availableTravelReels(discoveryOffers(state,null));
 assert.ok(reels.some(r=>r.hotelId==='kazan-country'));
 assert.ok(reels.every(r=>r.hotelId===r.offer.h.id && r.hotelId!=='terraces-sochi'));
 assert.deepEqual(availableTravelReels([]),[]);
});
