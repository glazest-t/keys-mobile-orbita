import test from 'node:test';
import assert from 'node:assert/strict';
import {availableBookingAddOns,bookingAddOnDetails,isBookingBreakfast} from '../app/src/booking/bookingAddOns.ts';
import {prioritizeBookingServices} from '../app/src/booking/bookingServiceOrder.ts';
import {bookingCostLines} from '../app/src/booking/bookingPaymentView.ts';
import {catalog,commitBooking,ensureAccount,initialCommerce,quoteDraft,startDraft} from '../app/src/booking/model.ts';
import {hotelFacets} from '../app/src/booking/searchFacets.ts';
import {selectRoomRate} from '../app/src/booking/roomOffers.ts';

const kinds=services=>services.map(service=>bookingAddOnDetails(service.id).kind);
const draftFor=(hotelId,rateId)=>({hotelId,rateId});

test('Each hotel has bookable extras appropriate to its accommodation and facilities',()=>{
 for(const hotel of catalog.hotels){
  const rates=catalog.rates.filter(rate=>rate.hotelId===hotel.id);
  for(const rate of rates){
   const services=availableBookingAddOns(draftFor(hotel.id,rate.id));
   if(hotel.pricing==='perGuest'&&hotel.id!=='kazan-health')assert.deepEqual(kinds(services),['transfer']);
   else assert.ok(services.length>=2,hotel.id);
   assert.equal(new Set(services.map(service=>service.id)).size,services.length,hotel.id);
   assert.ok(services.every(service=>service.unitPriceMinor>0&&!service.stayTime),hotel.id);
   if(!hotelFacets(hotel.id).amenities.includes('Спа'))assert.ok(!kinds(services).includes('spa'),hotel.id);
  }
 }
 assert.ok(kinds(availableBookingAddOns(draftFor('kazan-apartment','kazan-apartment-rate'))).includes('groceries'));
 assert.ok(kinds(availableBookingAddOns(draftFor('kazan-hostel','kazan-hostel-rate'))).includes('laundry'));
 assert.ok(kinds(availableBookingAddOns(draftFor('kazan-camp','kazan-camp-rate'))).includes('picnic'));
 const spa=availableBookingAddOns(draftFor('kazan-health','kazan-health-rate'));
 assert.equal(kinds(prioritizeBookingServices(spa,['spa']).preferred)[0],'spa');
 assert.ok(!spa.some(service=>isBookingBreakfast(service.id)));
});

test('A new add-on is charged and saved with the booking, and breakfast is cleared on rate change',()=>{
 const owner='demo-add-ons';
 const initial=ensureAccount(initialCommerce(),owner);
 initial.search={city:'Москва',checkIn:'2026-12-13',checkOut:'2026-12-15',adults:2,childrenAges:[]};
 const state=startDraft(initial,'moscow-izmaylovo-tvoy-otel','new-service-booking',owner,'2026-11-30');
 const {draft}=state;
 const extras=availableBookingAddOns(draft);
 const breakfast=extras.find(service=>isBookingBreakfast(service.id));
 const transfer=extras.find(service=>bookingAddOnDetails(service.id).kind==='transfer');
 draft.services=[breakfast.id,transfer.id];
 draft.contact={name:'Анна',surname:'Примерова',phone:'+79001234567',email:'anna@example.test'};
 const quote=quoteDraft(state,owner);
 assert.equal(quote.serviceTotalMinor,breakfast.unitPriceMinor*4+transfer.unitPriceMinor);
 assert.deepEqual(bookingCostLines(draft,quote).services.map(service=>service.amount),[breakfast.unitPriceMinor*4,transfer.unitPriceMinor]);
 const saved=commitBooking(state,owner,quote,'success','2026-11-30T12:00:00Z').bookings[0];
 assert.deepEqual(saved.draft.services,[breakfast.id,transfer.id]);

 const breakfastRate=catalog.rates.find(rate=>rate.roomId===draft.roomId&&rate.kind==='standard'&&rate.mealPlan==='breakfast');
 const switched=selectRoomRate(state,owner,breakfastRate.id);
 assert.deepEqual(switched.draft.services,[transfer.id]);
 assert.equal(quoteDraft(switched,owner).serviceTotalMinor,transfer.unitPriceMinor);
});
