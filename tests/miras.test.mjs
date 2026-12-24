import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {initialCommerce,ensureAccount,startDraft,quoteDraft,commitBooking} from '../app/src/booking/model.ts';
import {discoveryOffers} from '../app/src/booking/offers.ts';
import {roomOffers,selectRoomRate} from '../app/src/booking/roomOffers.ts';
import {hotelVisual,hotelReviews} from '../app/src/booking/presentation.ts';
import {hotelNearbyPlaces} from '../app/src/booking/nearby.ts';
import {tripFacilityCards} from '../app/src/booking/hotelFacilityPhotos.ts';
import {hourlyBookingTimeOptions} from '../app/src/booking/bookingTimes.ts';
import {availableBookingAddOns,bookingAddOnDetails} from '../app/src/booking/bookingAddOns.ts';
import {chatAnswer} from '../app/src/booking/chatAssistant.ts';
import {roomVisual} from '../app/src/booking/roomVisuals.ts';

import {token} from '../app/src/booking/filterSchema.ts';

for(const {id,city,name,count,types,restaurant} of [
 {id:'spb-severnaya',city:'Санкт-Петербург',name:'Северная сюита',count:31,types:['classic','deluxe','family','suite'],restaurant:/«Камертон».*Включён/},
 {id:'kazan-miras',city:'Казань',name:'Сияние Казанки',count:20,types:['classic','deluxe','suite'],restaurant:/«Яр».*Включён/},
 {id:'moscow-prechistenka',city:'Москва',name:'Дом на Пречистенке',count:25,types:['classic','deluxe','family','suite'],restaurant:/«Ирис».*Включён/},
]){

test('Отель «'+name+'» первый в рекомендациях, если соответствует условиям поиска',t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-24T11:00:00+03:00')});
 const state={...initialCommerce(),search:{city,checkIn:'2027-01-15',checkOut:'2027-01-17',adults:2,childrenAges:[]}};
 const results=discoveryOffers(state,null);
 assert.equal(results[0].h.id,id);
 assert.equal(results[0].h.name,name);
 assert.equal(results.filter(r=>r.h.id===id).length,1);
 const styled={...state,search:{...state.search,city:' '+city.toUpperCase()+' '},swipePreferences:{guest:{themes:['spa','food'],completed:true}}};
 assert.equal(discoveryOffers(styled,null,{rankByStyle:true})[0].h.id,id);
 assert.ok(!discoveryOffers({...state,search:{...state.search,withPet:true}},null).some(r=>r.h.id===id));
 assert.notEqual(discoveryOffers({...state,searchSort:'price'},null)[0].h.id,id);
 assert.notEqual(discoveryOffers({...state,search:{...state.search,city:'Любой город'}},null)[0].h.id,id);
});

test(name+' использует свои фотографии в галерее, номерах, отзывах и поездке',()=>{
 const gallery=new Set(hotelVisual(id).photos);
 assert.equal(gallery.size,count);
 for(const room of types){
  const photos=roomVisual(id+'-'+room).photos;
  assert.ok(photos.length>=6&&photos.every(p=>gallery.has(p.src)));
 }
 const reviews=hotelReviews(id);
 assert.equal(reviews.length,25);
 assert.ok(reviews.flatMap(r=>r.photos).every(src=>gallery.has(src)));
 const cards=tripFacilityCards(id,id+'-classic');
 assert.equal(cards.length,6);
 assert.ok(cards.flatMap(c=>c.photos).every(src=>gallery.has(src)));
 const places=hotelNearbyPlaces(id);
 assert.ok(places.every(p=>p.demo&&p.photo.illustrative));
 const files=new Set([...gallery,...places.map(p=>p.photo.url)]);
 assert.equal(files.size,count+3);
 for(const src of files)assert.ok(existsSync(new URL('../app/public'+src,import.meta.url)),src);
});

test('Отель «'+name+'» находится по названию, бронируется с полупансионом и показывает фото в чате',t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-24T11:00:00+03:00')});
 const owner=id+'-guest',state=ensureAccount(initialCommerce(),owner);
 state.search={city:name,checkIn:'2027-01-15',checkOut:'2027-01-17',adults:2,childrenAges:[]};
 const results=discoveryOffers(state,owner);
 assert.deepEqual(results.map(r=>r.h.id),[id]);
 const opened=startDraft(state,id,id+'-test',owner);
 assert.equal(quoteDraft(opened,owner).lodgingMinor,results[0].q.lodgingMinor);
 const rooms=roomOffers(opened,owner);
 assert.equal(rooms.length,types.length);
 for(const {rates} of rooms)assert.deepEqual(new Set(rates.map(r=>r.rate.mealPlan)),new Set(['none','breakfast','half_board']));
 const selected=selectRoomRate(opened,owner,id+'-suite-half-board');
 const extras=availableBookingAddOns(selected.draft).map(s=>bookingAddOnDetails(s.id).kind);
 assert.ok(extras.includes('spa')&&!extras.includes('dinner')&&!extras.includes('breakfast'));
 for(const kind of ['arrival','departure'])assert.ok(hourlyBookingTimeOptions(id,kind).some(o=>o.available&&o.amountMinor>0));
 selected.draft.contact={name:'Анна',surname:'Примерова',phone:'+79001234567',email:'anna@example.test'};
 const booking=commitBooking(selected,owner,quoteDraft(selected,owner),'success').bookings[0];
 assert.equal(booking.draft.roomId,id+'-suite');
 assert.match(chatAnswer(booking,'Где завтрак?').text,restaurant);
 assert.equal(chatAnswer(booking,'Покажите бассейн').photos.length,2);
});
}

test('Семья с двумя детьми находит и бронирует номер с двумя спальнями и двумя ванными в Москве',t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-24T11:00:00+03:00')});
 const owner='family',state=ensureAccount(initialCommerce(),owner);
 state.search={city:'Москва',checkIn:'2027-01-15',checkOut:'2027-01-17',adults:2,childrenAges:[5,9]};
 state.searchFilters=[token('Комнаты','2 спальни и больше'),token('Комнаты','Две ванные и больше')];
 const [offer]=discoveryOffers(state,owner);
 assert.equal(offer.h.id,'moscow-prechistenka');
 const opened=startDraft(state,offer.h.id,'family-test',owner);
 assert.equal(opened.draft.roomId,'moscow-prechistenka-family');
 assert.equal(quoteDraft(opened,owner).lodgingMinor,offer.q.lodgingMinor);
 const selected=selectRoomRate(opened,owner,'moscow-prechistenka-family-half-board');
 selected.draft.contact={name:'Анна',surname:'Примерова',phone:'+79001234567',email:'anna@example.test'};
 const booking=commitBooking(selected,owner,quoteDraft(selected,owner),'success').bookings[0];
 assert.equal(booking.draft.roomId,'moscow-prechistenka-family');
 assert.match(chatAnswer(booking,'Где терраса?').photos[0].src,/prechistenka\/terrace.webp$/);
});

test('«Северная сюита» показывает программу и фотографии именно петербургского отеля в чате',t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-24T11:00:00+03:00')});
 const owner='concert',state=ensureAccount(initialCommerce(),owner);
 state.search={city:'Санкт-Петербург',checkIn:'2027-06-11',checkOut:'2027-06-13',adults:2,childrenAges:[]};
 const opened=startDraft(state,'spb-severnaya','concert-test',owner);
 opened.draft.contact={name:'Анна',surname:'Примерова',phone:'+79001234567',email:'anna@example.test'};
 const booking=commitBooking(opened,owner,quoteDraft(opened,owner),'success').bookings[0];
 for(const [question,when,shot] of [
  ['Когда концерт?',/19:00/,'piano'],['Когда можно выпить чай?',/15:00/,'tea'],
  ['Есть прогулки на катере?',/сентябрь/,'boat'],['Где ужин?',/Камертон/,'dinner'],
 ]){
  const answer=chatAnswer(booking,question);
  assert.match(answer.text,when);
  assert.equal(answer.photos[0].src,'/assets/hotels/severnaya/'+shot+'.webp');
 }
});
