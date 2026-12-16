import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCommerce,ensureAccount,decodeCommerce,cancellationPreview,nights} from '../app/src/booking/model.ts';
import {activateTripScenario,restoreTripData,activeTripScenario,tripScenarios} from '../app/src/booking/demoTripScenarios.ts';
import {amendmentAddOns,amendmentServiceOptions,amendmentInput,AmendmentRoomUnavailableError,previewAmendment} from '../app/src/booking/amendment.ts';
import {historyTrips} from '../app/src/profile/history.ts';
import {keyAccess} from '../app/src/booking/stay.ts';
import {checkoutDay,stayBill} from '../app/src/booking/stayBill.ts';
const owner='+79005550001',now=Date.parse('2026-10-27T12:00:00Z');
test('Все сценарии независимы и дают согласованные состояния брони, ключа и счёта',()=>{
 for(const {id} of tripScenarios){
  const s=activateTripScenario(initialCommerce(),owner,id,'demo-'+id,now),b=s.bookings[0];
  assert.equal(activeTripScenario(s,owner,now),id);
  if(id==='empty'){assert.equal(s.bookings.length,0);assert.equal(s.selectedBooking,null);continue;}
  if(id==='awaiting-payment'){assert.equal(b.operation.status,'awaiting_payment');assert.equal(b.operation.paidCashMinor,0);assert.equal(keyAccess(b,now).visible,false);assert.equal(b.stay,undefined);continue;}
  if(id==='cancelled'){assert.equal(b.operation.status,'cancelled');assert.equal(keyAccess(b,now).visible,false);assert.equal(b.stay,undefined);assert.deepEqual(historyTrips(s,owner,'','Отменённые').map(item=>item.id),[b.id]);continue;}
  assert.equal(b.operation.status,'confirmed');assert.equal(b.operation.dueAtHotelMinor,0);
  assert.equal(keyAccess(b,now).visible,['staying','departure'].includes(id));
  assert.equal(keyAccess(b,now).available,['staying','departure'].includes(id));
  if(id==='departure')assert.equal(checkoutDay(b,now),true);
  if(id==='completed'){assert.equal(b.stay.status,'checked_out');assert.equal(stayBill(b).due,0);assert.equal(b.review,undefined);}
 }
});
test('До заезда недоступные услуги видны с причиной, но их нельзя добавить в расчёт',()=>{
 const state=activateTripScenario(initialCommerce(),owner,'upcoming','demo-services',now);
 const b=state.bookings[0],input=amendmentInput(b),at=new Date(now).toISOString();
 const {locked}=amendmentServiceOptions(b);
 assert.deepEqual(locked.map(item=>item.id).sort(),['sea-dinner','sea-transfer']);
 for(const {id} of locked){
  assert.ok(!amendmentAddOns(b).some(item=>item.id===id));
  assert.throws(()=>previewAmendment(state,owner,b.id,{...input,services:['sea-spa',id]},at),/Услуга недоступна/);
 }
 const preview=previewAmendment(state,owner,b.id,{...input,services:['sea-spa']},at);
 assert.equal(preview.extraPaid,480000);
 assert.deepEqual(b.draft.services,[]);
});
test('Занятая ночь мешает продлить бронь, но в этот день можно выехать',()=>{
 const state=activateTripScenario(initialCommerce(),owner,'upcoming','demo-dates',now);
 const booking=state.bookings[0],input=amendmentInput(booking),at=new Date(now).toISOString();
 const preview=(checkIn,checkOut)=>previewAmendment(state,owner,booking.id,{...input,search:{...input.search,checkIn,checkOut}},at);
 const before=structuredClone(state);
 assert.doesNotThrow(()=>preview('2026-11-13','2026-11-16'));
 assert.throws(()=>preview('2026-11-13','2026-11-17'),AmendmentRoomUnavailableError);
 assert.throws(()=>preview('2026-11-16','2026-11-17'),AmendmentRoomUnavailableError);
 assert.doesNotThrow(()=>preview('2026-11-17','2026-11-18'));
 assert.throws(()=>preview('2026-11-13','2026-12-15'),/30 ночей/);
 assert.deepEqual(state,before);
});
test('Предстоящую демобронь можно изменить и отменить после исходной даты заезда',()=>{
 const later='2026-12-03T19:00:00Z';
 for(const scenario of ['upcoming','history']){
  const state=activateTripScenario(initialCommerce(),owner,scenario,'later-demo',Date.parse(later));
  const booking=state.bookings[0];
  assert.ok(Date.parse(booking.draft.search.checkIn+'T15:00:00+03:00')>Date.parse(later));
  assert.equal(nights(booking.draft.search),2);
  assert.doesNotThrow(()=>previewAmendment(state,owner,booking.id,amendmentInput(booking),later));
  assert.equal(cancellationPreview(booking,later).penalty,0);
 }
});
test('Переключение и reload не теряют исходные данные и не вкладывают копии друг в друга',()=>{
 let original=ensureAccount(initialCommerce(),owner);original={...original,savedHotels:{[owner]:['pine-sochi']},recentSearches:[original.search]};
 const copy=structuredClone(original);
 let s=original;
 for(const {id} of [...tripScenarios].reverse())s=activateTripScenario(decodeCommerce(JSON.stringify(s)),owner,id,'demo-'+id,now);
 assert.deepEqual(s.demoTripSession.original,copy);assert.equal(s.demoTripSession.original.demoTripSession,undefined);
 assert.deepEqual(restoreTripData(decodeCommerce(JSON.stringify(s))),copy);assert.deepEqual(original,copy);
 assert.equal(restoreTripData(original),original);
});
test('Действия в примере и другой профиль не меняют резервную копию',()=>{
 const original=initialCommerce(),s=activateTripScenario(original,owner,'staying','one',now);
 s.bookings[0].stay.openings.push({id:'opened',at:new Date(now).toISOString()});
 assert.equal(activeTripScenario(s,'another',now),null);
 const next=activateTripScenario(s,'+79005550002','completed','two',now);
 assert.equal(next.bookings[0].owner,'+79005550002');assert.deepEqual(restoreTripData(next),original);
});
