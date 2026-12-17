// Run separately, without the November fixture clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCommerce,ensureAccount,startDraft,quoteDraft,commitBooking,searchError,decodeCommerce} from '../app/src/booking/model.ts';
import {activateTripScenario} from '../app/src/booking/demoTripScenarios.ts';
import {completeBookingPayment} from '../app/src/booking/pendingPayment.ts';
const owner='+79990000001';
test('Текущий день позволяет начать и подтвердить новую бронь',()=>{
 const state=ensureAccount(initialCommerce(),owner);
 assert.equal(searchError(state.search),'');
 const draft=startDraft(state,'orbit-sea','today',owner);
 draft.draft.contact={name:'Анна',surname:'Примерова',phone:owner,email:'guest@example.test'};
 assert.equal(commitBooking(draft,owner,quoteDraft(draft,owner),'success').bookings[0].operation.status,'confirmed');
});
test('Ожидающую оплаты демобронь можно оплатить сегодня после перезагрузки',()=>{
 const state=activateTripScenario(initialCommerce(),owner,'awaiting-payment','retry');
 const saved=decodeCommerce(JSON.stringify(state));
 const paid=completeBookingPayment(saved,owner,'retry','success');
 assert.equal(paid.bookings[0].operation.status,'confirmed');
 assert.equal(completeBookingPayment(paid,owner,'retry','success'),paid);
});
