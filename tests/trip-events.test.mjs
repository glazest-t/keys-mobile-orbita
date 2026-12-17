import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCommerce} from '../app/src/booking/model.ts';
import {activateTripScenario} from '../app/src/booking/demoTripScenarios.ts';
import {stayNow} from '../app/src/booking/stay.ts';
import {tripEvents} from '../app/src/booking/tripEvents.ts';

const now=Date.parse('2026-12-17T09:00:00Z');
const booking=scenario=>activateTripScenario(initialCommerce(),'+79005550001',scenario,'trip-events',now).bookings[0];

test('До заезда афиша начинается в день приезда и переходит через границу года',()=>{
 const b=booking('upcoming');
 b.draft.search={...b.draft.search,checkIn:'2026-12-31',checkOut:'2027-01-01'};
 const events=tripEvents(b,now);
 assert.deepEqual(events.map(e=>[e.day,e.time]),[
  ['2026-12-31','16:00'],['2026-12-31','20:00'],['2026-12-31','21:10'],['2027-01-01','10:00'],
 ]);
});

test('Во время проживания афиша учитывает часы сценария и показывает ближайшее начало каждого события',()=>{
 const b=booking('staying');
 const afterPizza=now+2*60*60*1000;
 const events=tripEvents(b,afterPizza);
 assert.deepEqual(events.map(e=>e.id),['jazz','cinema','cookies','pizza']);
 assert.ok(events.every(e=>e.at>=stayNow(b,afterPizza)));
 assert.equal(events[0].day,b.draft.search.checkIn);
 assert.notEqual(events.at(-1).day,b.draft.search.checkIn);
});

test('В день выезда остаётся только утренний мастер-класс, после него афиша пуста',()=>{
 const b=booking('departure');
 assert.deepEqual(tripEvents(b,now).map(e=>[e.day,e.time]),[[b.draft.search.checkOut,'10:00']]);
 assert.deepEqual(tripEvents(b,now+90*60*1000),[]);
});
