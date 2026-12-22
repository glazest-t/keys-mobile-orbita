import test from 'node:test';
import assert from 'node:assert/strict';
import promotions from '../spec/hotel-promotions.json' with {type:'json'};
import {catalog,initialCommerce,decodeCommerce,ensureAccount,startDraft,quoteDraft,commitBooking,nights} from '../app/src/booking/model.ts';
import {appliedSpecialOffers,discoveryOffers,filterCount} from '../app/src/booking/offers.ts';
import {bonusFilterGroup,filterGroups,normalizeFilters,token,updateSearchOptions} from '../app/src/booking/filterSchema.ts';
import {discountPercent} from '../app/src/booking/promotions.ts';
import {tripIdeaHotel} from '../app/src/booking/tripIdeaCatalog.ts';
import {collectionSearch,popularCities,rememberSearch} from '../app/src/booking/search.ts';
import {earlyBookingLabel,minimumEarlyBookingDays,nearOfferDays,specialOffers} from '../app/src/booking/specialOffers.ts';
import {saveSwipePreferences} from '../app/src/booking/swipePreferences.ts';
import {travelStyleReasonItems} from '../app/src/booking/travelStyleReasons.ts';
import {lowestHotelOffer,roomOffers} from '../app/src/booking/roomOffers.ts';
const owner='promo-qa';
function state(city){const s=ensureAccount(initialCommerce(),owner);s.accounts[owner].loyalty=false;s.search={...s.search,city,checkIn:'2026-12-12',checkOut:'2026-12-15',adults:2,childrenAges:[]};return s;}
test('At least 30% of the standard search catalogue has demo promotions with discounts up to 50%',()=>{
 const publicHotels=catalog.hotels.filter(hotel=>hotel.pricing!=='perGuest'&&!tripIdeaHotel(hotel.id));
 const entries=Object.entries(promotions.basisPoints);assert.ok(entries.length>=Math.ceil(publicHotels.length*.3));assert.deepEqual([...new Set(entries.map(([,v])=>v))].sort(),[1000,2000,3000,5000]);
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
 const s=state('Сочи'), today=new Date().toLocaleDateString('en-CA');
 for(const {id} of specialOffers){
  const search=collectionSearch(s.search,id,today);
  const results=discoveryOffers({...s,search,collection:id},owner);
  assert.equal(search.city,'Любой город');
  assert.equal(search.adults,s.search.adults);
  assert.ok(results.length>0&&results.every(offer=>discountPercent(offer.q)>=10),id);
  if(id==='special-discount')assert.equal(discountPercent(results[0].q),50);
  if(id==='special-near-dates')assert.equal(search.checkIn,today);
  if(id==='special-long-stay')assert.ok(nights(search)>=7);
  if(id==='special-early-booking')assert.equal((Date.parse(search.checkIn)-Date.parse(today))/86400000,minimumEarlyBookingDays);
 }
});
test('Special offer banners select an editable bonus filter and restore it from recent searches',()=>{
 const s=state('Сочи'), today=new Date().toLocaleDateString('en-CA');
 const group=filterGroups.find(group=>group.name===bonusFilterGroup);
 for(const {id,title} of specialOffers){
  const filter=token(bonusFilterGroup,title);
  const search=collectionSearch(s.search,id,today);
  const entry=rememberSearch({...s,collection:id},search);
  assert.ok(group.values.includes(title),id);
  assert.deepEqual(entry.searchFilters,[filter],id);
  assert.equal(entry.collection,undefined,id);
  assert.equal(filterCount(entry),1,id);
  const restored=rememberSearch(s,entry.recentSearches[0]);
  assert.deepEqual(restored.searchFilters,[filter],id);
  assert.deepEqual(rememberSearch(s,{...search,filtersSnapshot:{collection:id}}).searchFilters,[filter],id);
  assert.deepEqual(decodeCommerce(JSON.stringify({...s,search,collection:id})).searchFilters,[filter],id);
  const offerCount=discoveryOffers(restored,owner).length;
  assert.ok(offerCount>0,id);
  const cleared=updateSearchOptions(restored,{searchFilters:[]});
  assert.ok(discoveryOffers(cleared,owner).length>offerCount,id);
 }
 const shortStay={...s,searchFilters:[token(bonusFilterGroup,'Длительное проживание')]};
 assert.equal(discoveryOffers(shortStay,owner).length,0);
});
test('The nearby-dates promotion covers seven calendar days starting today',()=>{
 const s=state('Сочи'),today=new Date().toLocaleDateString('en-CA');
 const dateAfter=days=>new Date(Date.parse(today)+days*86400000).toISOString().slice(0,10);
 const searchFilters=[token(bonusFilterGroup,'На ближайшие даты')];
 const results=days=>discoveryOffers({...s,searchFilters,search:{...s.search,checkIn:dateAfter(days),checkOut:dateAfter(days+2)}},owner);
 assert.ok(results(0).length>0);
 assert.ok(results(nearOfferDays-1).length>0);
 assert.equal(results(nearOfferDays).length,0);
});
test('Early booking requires at least fourteen days and replaces saved seasonal offer filters',()=>{
 const s=state('Сочи'),today=new Date().toLocaleDateString('en-CA');
 const dateAfter=days=>new Date(Date.parse(today)+days*86400000).toISOString().slice(0,10);
 const filter=token(bonusFilterGroup,earlyBookingLabel);
 const results=days=>discoveryOffers({...s,searchFilters:[filter],search:{...s.search,checkIn:dateAfter(days),checkOut:dateAfter(days+2)}},owner);
 assert.equal(results(minimumEarlyBookingDays-1).length,0);
 assert.ok(results(minimumEarlyBookingDays).length>0);
 assert.ok(results(minimumEarlyBookingDays+1).length>0);
 assert.deepEqual(normalizeFilters(['Сезонные скидки',token(bonusFilterGroup,'Сезонные скидки')]),[filter]);
 const legacySearch=collectionSearch(s.search,'special-seasonal',today);
 assert.deepEqual(rememberSearch({...s,collection:'special-seasonal'},legacySearch).searchFilters,[filter]);
});
test('Cards identify only the active special offers that match the hotel and quote',()=>{
 const s=state('Сочи'),today=new Date().toLocaleDateString('en-CA');
 for(const offer of specialOffers){
  const entry=rememberSearch({...s,collection:offer.id},collectionSearch(s.search,offer.id,today));
  const results=discoveryOffers(entry,owner);
  assert.ok(results.length>0,offer.id);
  for(const {h,q} of results)assert.deepEqual(appliedSpecialOffers(entry,h.id,q),[offer]);
 }
 const nearOffer=specialOffers.find(offer=>offer.id==='special-near-dates');
 const earlyOffer=specialOffers.find(offer=>offer.id==='special-early-booking');
 const search=collectionSearch(s.search,earlyOffer.id,today);
 const searchFilters=[nearOffer,earlyOffer].map(offer=>token(bonusFilterGroup,offer.title));
 const combined={...s,search,searchFilters};
 const {h,q}=discoveryOffers(combined,owner)[0];
 assert.deepEqual(appliedSpecialOffers(combined,h.id,q),[earlyOffer]);
 assert.deepEqual(appliedSpecialOffers(combined,h.id,{...q,hotelDiscountMinor:0}),[]);
 assert.deepEqual(appliedSpecialOffers({...combined,searchFilters:[]},h.id,q),[]);
 const otherHotel=catalog.hotels.find(hotel=>!promotions.basisPoints[hotel.id]);
 assert.deepEqual(appliedSpecialOffers(combined,otherHotel.id,q),[]);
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

test('Hotel details omit promotional matches and keep the other travel style reasons',()=>{
 const themes=['spa'];
 const s=saveSwipePreferences(state('Сочи'),owner,themes,true);
 const search={...collectionSearch(s.search,'special-long-stay'),city:'Сочи'};
 const searchFilters=['Длительное проживание','Горячие скидки'].map(title=>token(bonusFilterGroup,title));
 const commerce={...s,search,searchFilters,minRating:4.7};
 const result=discoveryOffers(commerce,owner,{rankByStyle:true}).find(({h})=>h.id==='pine-sochi');
 assert.ok(result);
 const context={commerce,offer:result.q};
 const reasons=travelStyleReasonItems(result.h.id,themes,'',context);
 assert.deepEqual(reasons.map(({feature})=>feature),['Длительное проживание','Горячие скидки','Тихое место']);
 const details=travelStyleReasonItems(result.h.id,themes,'',{...context,hidePromotions:true});
 assert.deepEqual(details.map(({feature})=>feature),['Оценка гостей','Тихое место']);
});

test('The hotel overview previews the lowest cash price without selecting a rate or spending points',()=>{
 const commerce=startDraft(state('Сочи'),'orbit-sea','best-price',owner,undefined,{rateId:'sea-standard-breakfast'});
 const best=lowestHotelOffer(commerce,owner);
 const available=roomOffers(commerce,owner).flatMap(({rates})=>rates);
 assert.equal(best.quote.lodgingMinor,Math.min(...available.map(({quote})=>quote.lodgingMinor)));
 assert.ok(best.quote.lodgingMinor<quoteDraft(commerce,owner).lodgingMinor);
 assert.deepEqual(best.quote.applied,{hotelPoints:1240,keysPoints:4860,pointsMinor:610000});
 assert.equal(best.quote.cashDueMinor,best.quote.lodgingMinor-610000);
 assert.equal(commerce.payment.balances[`keys:${owner}`],4860);
 assert.equal(commerce.draft.usePoints,true);
 assert.equal(commerce.draft.rateId,'sea-standard-breakfast');
});

test('Hotel points can make a standard rate cheaper to pay than Friendly Rate',()=>{
 const s=state('Сочи');
 s.accounts[owner]={hotelierStatus:'approved',loyalty:true};
 s.payment.balances[`hotel:orbit-sea:${owner}`]=20000;
 const commerce=startDraft(s,'orbit-sea','best-with-points',owner);
 const best=lowestHotelOffer(commerce,owner);
 assert.equal(commerce.draft.rateId,'sea-standard-rate');
 assert.equal(best.rate.id,'sea-standard-rate');
 const friendly=quoteDraft(startDraft(s,'orbit-sea','friendly',owner,undefined,{rateId:'sea-friendly-rate'}),owner);
 assert.ok(best.quote.lodgingMinor>friendly.lodgingMinor);
 assert.ok(best.quote.cashDueMinor<friendly.cashDueMinor);
 assert.equal(friendly.applied.hotelPoints,0);
 assert.equal(discoveryOffers(s,owner).find(o=>o.h.id==='orbit-sea').q.cashDueMinor,best.quote.cashDueMinor);
 assert.deepEqual(best.quote.applied,{hotelPoints:20000,keysPoints:4860,pointsMinor:2486000});
 assert.equal(best.quote.cashDueMinor,best.quote.lodgingMinor-2486000);
 s.payment.balances[`hotel:orbit-sea:${owner}`]=0;
 assert.equal(lowestHotelOffer(commerce,owner).rate.id,'sea-friendly-rate');
 s.payment.balances[`keys:${owner}`]=0;
 const withoutPoints=lowestHotelOffer(commerce,owner);
 assert.equal(withoutPoints.quote.cashDueMinor,withoutPoints.quote.lodgingMinor);
});
