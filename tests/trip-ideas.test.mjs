import test from 'node:test';
import assert from 'node:assert/strict';
import {tripIdeasFor,tripIdeaPrice,tripIdeaCollectionKey,tripIdeaSearch} from '../app/src/booking/tripIdeas.ts';
import {anyCity,collectionSearch,destinationSuggestions,rememberSearch} from '../app/src/booking/search.ts';
import {catalog,initialCommerce,quoteDraft,startDraft} from '../app/src/booking/model.ts';
import {clearFilters,discoveryOffers} from '../app/src/booking/offers.ts';

test('Trip ideas show the cheapest eligible sample and use the matching offer label',()=>{
 const ideas=tripIdeasFor(new Date('2026-12-04T10:00:00Z'));
 assert.deepEqual(ideas.map(idea=>idea.id),['season','date','kids','car','table','food']);
 assert.deepEqual(ideas.map(idea=>idea.badge),[
  'Скидки отелей до 30%','Скидки отелей от 10%','Завтрак и ужин включены',
  'Скидки отелей до 35%','До 6 гостей','Скидки отелей от 10%',
 ]);
 assert.deepEqual(ideas.map(idea=>idea.priceCaption),[
  'за двоих на 4 ночи','за двоих на 2 ночи','за двоих и ребёнка на 2 ночи',
  'за номер на ночь','за весь дом на 2 ночи','за двоих на 4 ночи',
 ]);
 assert.deepEqual(ideas.map(idea=>idea.resultCondition),[
  'При бронировании заранее','Завтрак включён','Завтрак и ужин включены',
  'При заезде с 4 по 6 декабря','До 6 гостей','Полный пансион включён',
 ]);
 assert.deepEqual(ideas.map(idea=>idea.fromPrice),[28400,6400,9800,3400,16000,19600]);
 for(const idea of ideas){
  assert.ok(idea.rates.every((rate,index)=>index===0||tripIdeaPrice(rate)>=tripIdeaPrice(idea.rates[index-1])));
  if(idea.promotion==='maximum'||idea.promotion==='minimum')assert.ok(idea.rates.every(rate=>rate.discount>=10));
 }
});

test('The road-trip offer uses today and two following days in the Moscow time zone',()=>{
 const road=(date)=>tripIdeasFor(new Date(date)).find(idea=>idea.id==='car');
 assert.equal(road('2026-12-03T22:30:00Z').condition,'При заезде с 4 по 6 декабря');
 assert.equal(road('2026-12-30T22:30:00Z').condition,'При заезде с 31 декабря по 2 января');
 const moment=new Date('2026-12-30T22:30:00Z');
 const {checkIn,checkOut}=tripIdeaSearch(road(moment),moment);
 assert.deepEqual({checkIn,checkOut},{checkIn:'2026-12-31',checkOut:'2027-01-01'});
});

test('Editing the destination keeps the collection, dates and party together',()=>{
 const state=initialCommerce();
 for(const idea of tripIdeasFor()){
  const collection=tripIdeaCollectionKey(idea.id);
  const search=collectionSearch(state.search,collection);
  const results=rememberSearch({...state,collection},search);
  const options=destinationSuggestions('',results,true);
  assert.equal(options[0].city,anyCity);
  assert.deepEqual(options.filter(option=>option.hotelId).map(option=>option.title).sort(),idea.rates.map(rate=>rate.name).sort());
  const hotel=options.find(option=>option.hotelId);
  const city=destinationSuggestions(hotel.city,results,true).find(option=>!option.hotelId);
  const narrowed=rememberSearch(results,{...search,city:city.city});
  assert.equal(narrowed.collection,collection);
  assert.deepEqual(narrowed.search,{...search,city:hotel.city});
  assert.ok(discoveryOffers(narrowed,null).some(({h})=>h.id===hotel.hotelId));
  assert.ok(destinationSuggestions(hotel.title,narrowed,true).some(option=>option.hotelId===hotel.hotelId));
  assert.equal(rememberSearch(narrowed,{...search,city:anyCity}).collection,collection);
 }
});

test('Every idea opens normal results scoped to its exact hotels and prices',()=>{
 const state=initialCommerce();
 const day=new Date().toLocaleDateString('en-CA');
 for(const idea of tripIdeasFor(new Date(day+'T12:00:00Z'))){
  const collection=tripIdeaCollectionKey(idea.id);
  const search=collectionSearch(state.search,collection,day);
  const next=rememberSearch({...state,collection},search);
  const results=discoveryOffers(next,null,{rankByStyle:true});
  assert.deepEqual(results.map(({h,q})=>[h.name,q.lodgingMinor]),idea.rates.map(rate=>[rate.name,tripIdeaPrice(rate)*100]));
  const [{h,q}]=results;
  const opened=startDraft(next,h.id,'preview',null,undefined,{rateId:q.rateId,fromSearch:true});
  assert.equal(quoteDraft(opened,null).lodgingMinor,q.lodgingMinor);
  const rate=catalog.rates.find(rate=>rate.id===q.rateId);
  if(idea.id==='kids'){
   assert.deepEqual(search.childrenAges,[7]);
   assert.equal(rate.mealPlan,'half_board');
  }
  if(idea.id==='table')assert.equal(search.adults,6);
  assert.equal(next.recentSearches[0].filtersSnapshot.collection,collection);
  assert.equal(discoveryOffers(clearFilters(next),null).some(({h})=>h.id.startsWith('trip-idea-')),false);
 }
});
