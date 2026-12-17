import test from 'node:test';
import assert from 'node:assert/strict';
import {bookingDay} from '../app/src/booking/bookingDay.ts';
import {initialCommerce,ensureAccount,startDraft,quoteDraft,commitBooking,searchError,cancelBooking} from '../app/src/booking/model.ts';
import {amendmentInput,previewAmendment} from '../app/src/booking/amendment.ts';
import {activateTripScenario} from '../app/src/booking/demoTripScenarios.ts';
import {completeBookingPayment} from '../app/src/booking/pendingPayment.ts';

const owner='+79990000001';
test('Поиск, оплата и изменение используют один день по Москве на границе суток',t=>{
 const now='2026-12-16T21:00:00Z';
 assert.equal(bookingDay(Date.parse(now)-1),'2026-12-16');
 assert.equal(bookingDay(Date.parse(now)),'2026-12-17');
 t.mock.timers.enable({apis:['Date'],now:Date.parse(now)});
 const s=ensureAccount(initialCommerce(),owner);
 assert.equal(s.search.checkIn,'2026-12-17');
 const draft=startDraft(s,'orbit-sea','calendar',owner);
 draft.draft.contact={name:'Анна',surname:'Примерова',phone:owner,email:'anna@example.test'};
 const confirmed=commitBooking(draft,owner,quoteDraft(draft,owner),'success',now);
 const form=amendmentInput(confirmed.bookings[0]);
 assert.doesNotThrow(()=>previewAmendment(confirmed,owner,'calendar',form,now));
 draft.draft.search.checkIn='2026-12-16';
 assert.ok(searchError(draft.draft.search));
 assert.throws(()=>commitBooking(draft,owner,quoteDraft(draft,owner),'success',now),/Условия изменились/);
 assert.throws(()=>previewAmendment(confirmed,owner,'calendar',{...form,search:draft.draft.search},now),/заезд/);
});

test('После исходных дат неоплаченный пример можно оплатить или отменить',()=>{
 const now='2026-12-27T23:00:00Z';
 const s=activateTripScenario(initialCommerce(),owner,'awaiting-payment','pending',Date.parse(now));
 assert.equal(s.bookings[0].draft.search.checkIn,'2027-01-04');
 assert.equal(s.bookings[0].draft.search.checkOut,'2027-01-06');
 assert.equal(completeBookingPayment(s,owner,'pending','success',now).bookings[0].operation.status,'confirmed');
 assert.equal(cancelBooking(s,owner,'pending',now).bookings[0].operation.status,'cancelled');
});
