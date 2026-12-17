import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCommerce,ensureAccount,startDraft,quoteDraft,commitBooking,cancelBooking,decodeCommerce} from '../app/src/booking/model.ts';
import {scopeBookingDraft} from '../app/src/booking/bookingSession.ts';
import {createBookingShare,acceptBookingShare} from '../app/src/booking/bookingShare.ts';
import {reconcileCommerce} from '../app/src/booking/commerceStorage.ts';
import {beginBookingPayment,completeBookingPayment} from '../app/src/booking/pendingPayment.ts';

const owner='+79990000001',other='+79990000002';
function fixture(actor=owner){
 const base=ensureAccount(ensureAccount(initialCommerce(),owner),other);
 return startDraft(base,'orbit-sea','booking',actor);
}
test('Guest can continue after sign-in, private checkout cannot cross profiles',()=>{
 const guest=fixture(null);
 assert.equal(scopeBookingDraft(guest,null),guest);
 const mine=scopeBookingDraft(guest,owner);
 assert.equal(mine.draft.owner,owner);
 mine.draft.step='checkout';
 mine.draft.contact={name:'Анна',surname:'Примерова',phone:other,email:'guest@example.test'};
 assert.equal(scopeBookingDraft(mine,owner),mine);
 assert.equal(scopeBookingDraft(mine,null).draft,null);
 assert.equal(scopeBookingDraft(decodeCommerce(JSON.stringify(mine)),other).draft,null);
 assert.throws(()=>commitBooking(mine,other,quoteDraft(mine,other),'success'));
 delete mine.draft.owner;
 assert.equal(scopeBookingDraft(mine,other).draft,null);
});
test('Confirmation requires ownership or explicit management access, including old bookings',()=>{
 const s=fixture();
 s.draft.contact={name:'Анна',surname:'Примерова',phone:owner,email:'guest@example.test'};
 const confirmed=commitBooking(s,owner,quoteDraft(s,owner),'success');
 delete confirmed.draft.owner;
 assert.equal(scopeBookingDraft(confirmed,null).draft,null);
 assert.equal(scopeBookingDraft(confirmed,other).draft,null);
 assert.equal(scopeBookingDraft(confirmed,owner),confirmed);
 const shared=acceptBookingShare(createBookingShare(confirmed,owner,'booking','manage','example'),other,'example');
 assert.equal(scopeBookingDraft(shared,other),shared);
});

test('Search in a stale tab cannot undo payment or cancellation, even before a storage event',()=>{
 const s=fixture();
 s.search.checkIn=s.draft.search.checkIn='2030-07-12';
 s.search.checkOut=s.draft.search.checkOut='2030-07-14';
 s.draft.contact={name:'Анна',surname:'Примерова',phone:owner,email:'guest@example.test'};
 s.draft.usePoints=true;
 const pending=beginBookingPayment(s,owner,quoteDraft(s,owner));
 const paid=completeBookingPayment(pending,owner,'booking','success');
 const cancelled=cancelBooking(paid,owner,'booking');
 for(const remote of [paid,cancelled]){
  const search={...pending.search,city:'Москва'};
  const result=reconcileCommerce(pending,{...pending,search},remote);
  for(const copy of [result.saved,result.current]){
   assert.deepEqual(copy.payment,remote.payment);
   assert.deepEqual(copy.bookings,remote.bookings);
   assert.equal(copy.search.city,'Москва');
  }
  assert.equal(result.conflict,false);
 }
 const conflict=reconcileCommerce(pending,paid,cancelled);
 assert.equal(conflict.conflict,true);
 assert.equal(conflict.saved,cancelled);
});
test('External changes preserve the open form and must not echo a stale draft back',()=>{
 const s=fixture(),remote={...s,draft:null,search:{...s.search,city:'Москва'}};
 const {current,saved}=reconcileCommerce(s,s,remote);
 assert.equal(current,s);
 assert.deepEqual(saved,remote);
});
