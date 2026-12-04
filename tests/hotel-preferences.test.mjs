import test,{beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {catalog,initialCommerce,ensureAccount,startDraft,quoteDraft} from '../app/src/booking/model.ts';
import {hotelPreferenceFeatures,basicHotelPreferences} from '../app/src/booking/hotelPreferences.ts';
import {swipeThemes,matchedSwipePreferences,saveSwipePreferences,swipePreferenceScore,travelStyleMatch} from '../app/src/booking/swipePreferences.ts';
import {discoveryOffers} from '../app/src/booking/offers.ts';
import {hotelSearchSource} from '../app/src/booking/searchFacets.ts';
import {tripIdeaHotel} from '../app/src/booking/tripIdeaCatalog.ts';
import {hotelVisual,hotelReviews} from '../app/src/booking/presentation.ts';
import {roomVisual} from '../app/src/booking/roomVisuals.ts';
import {preferenceIllustrationFor} from '../app/src/booking/preferenceIllustrations.ts';
const owner='preference-coverage';
beforeEach(t=>t.mock.timers.enable({apis:['Date'],now:new Date('2026-11-10T12:00:00+03:00')}));
test('Демонстрационные отели общего поиска дают минимум три критерия для каждого из 8 стилей',()=>{
 assert.equal(swipeThemes.length,8);
 for(const h of catalog.hotels){
  if(hotelSearchSource(h.id)||tripIdeaHotel(h.id))continue;
  const features=hotelPreferenceFeatures(h.id);assert.ok(features.length>=3,h.id);
  for(const theme of swipeThemes){const matches=matchedSwipePreferences(h.id,[theme.id]);assert.ok(matches.length>=3,h.id+':'+theme.id);assert.equal(matches.length,new Set(matches).size);assert.ok(matches.every(f=>features.includes(f)));assert.ok(matches.every(f=>preferenceIllustrationFor(f)),matches.join(', '));}
 }
 assert.deepEqual(matchedSwipePreferences('unknown',['family']),[]);
});
test('Снимок Сочи доступен в выдаче и при поиске с планами и удобствами', t=>{
 t.mock.timers.setTime(Date.parse('2026-11-30T12:00:00+03:00'));
 const initial=initialCommerce();
 const search={...initial.search,city:'Сочи',checkIn:'2026-12-12',checkOut:'2026-12-13',adults:1,childrenAges:[]};
 const state=saveSwipePreferences({...initial,search},owner,['spa'],true);
 const added=discoveryOffers(state,null).filter(({h})=>hotelSearchSource(h.id));
 assert.equal(added.length,26);
 for(const {h,q} of added){
  const source=hotelSearchSource(h.id);
  assert.equal(source.checkIn,search.checkIn);
  assert.equal(source.checkOut,search.checkOut);
  assert.ok(hotelVisual(h.id).photos.every(src=>existsSync(new URL('../app/public'+src,import.meta.url))),h.name);
  assert.ok(hotelReviews(h.id).length>0);
  assert.ok(hotelReviews(h.id).every(review=>!review.photos?.length));
  const draft=startDraft(state,h.id,'snapshot');
  const room=roomVisual(draft.draft.roomId);
  assert.ok(room.area>0&&room.amenities.length>0);
  assert.ok(room.photos.length>0&&room.photos.every(photo=>existsSync(new URL('../app/public'+photo.src,import.meta.url))));
  assert.equal(quoteDraft(draft,null).lodgingMinor,q.lodgingMinor);
 }
 const ranked=discoveryOffers(state,owner,{rankByStyle:true}).filter(({h})=>hotelSearchSource(h.id));
 const matches=ranked.map(({h})=>travelStyleMatch(h.id,['spa']).percent);
 assert.deepEqual(matches,[...matches].sort((a,b)=>b-a));
 assert.ok(matches.includes(50));
 assert.ok(matches.includes(0));
 const searchFilters=['Общие удобства: Бассейн','Звездность отеля: 4 звезды'];
 const filtered=discoveryOffers({...state,searchFilters},owner,{rankByStyle:true}).filter(({h})=>hotelSearchSource(h.id));
 assert.ok(filtered.length>0&&filtered.length<added.length);
 assert.ok(filtered.every(({h})=>hotelVisual(h.id).stars===4&&hotelVisual(h.id).amenities.includes('Бассейн')));
});
test('Общие критерии не выдают отсутствующие бассейн и спа и не увеличивают рейтинг',()=>{
 const s=saveSwipePreferences(initialCommerce(),owner,['spa'],true);
 assert.ok(!hotelPreferenceFeatures('pine-sochi').includes('Бассейн'));
 assert.ok(!matchedSwipePreferences('pine-sochi',['spa']).includes('Спа'));
 assert.ok(swipePreferenceScore(s,owner,'orbit-sea')>swipePreferenceScore(s,owner,'pine-sochi'));
 assert.deepEqual(matchedSwipePreferences('orbit-sea',['spa','spa']),matchedSwipePreferences('orbit-sea',['spa']));
 assert.ok(matchedSwipePreferences('orbit-sea',['spa']).indexOf('Спа')<matchedSwipePreferences('orbit-sea',['spa']).indexOf('Чистота'));
});
test('Рекомендованная выдача учитывает те же предпочтения; сортировка цен остаётся явной',()=>{
 let s=ensureAccount(initialCommerce(),owner);s.search={...s.search,city:'Сочи',checkIn:'2026-11-13',checkOut:'2026-11-15',adults:1,childrenAges:[]};
 s=saveSwipePreferences(s,owner,['spa'],true);const before=structuredClone(s),offers=discoveryOffers(s,owner);
 assert.ok(offers.length>1);
 offers.forEach((o,i)=>{assert.ok(matchedSwipePreferences(o.h.id,['spa']).length>=3);if(i)assert.ok(swipePreferenceScore(s,owner,offers[i-1].h.id)>=swipePreferenceScore(s,owner,o.h.id));});
 const prices=discoveryOffers({...s,searchSort:'price'},owner);prices.forEach((o,i)=>{if(i)assert.ok(prices[i-1].q.lodgingMinor<=o.q.lodgingMinor);});
 assert.deepEqual(s,before);assert.equal(basicHotelPreferences('orbit-sea').length,3);
});
