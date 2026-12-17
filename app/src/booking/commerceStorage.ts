import type {Commerce} from './model.ts';

// Keep the screen being edited in each tab. A different tab can own the last
// saved search/draft without replacing the form currently under the cursor.
const tabFields=new Set<keyof Commerce>([
 'draft','selectedBooking','search','collection','searchFilters','searchDistrict','searchSort',
 'maxNightly','minRating','priceRangeMinor','priceMode','chatReturnTo','historyReturnTo',
 'notificationsReturnTo','notificationHotelId','notificationChatBookingId','rewardsReturnTo',
]);
const same=(a:unknown,b:unknown)=>a===b||JSON.stringify(a)===JSON.stringify(b);

/** Three-way merge against the last state seen by this tab. The booking and
 * its ledger are a single transaction. Never mix revisions of the two. */
export function reconcileCommerce(previous:Commerce,local:Commerce,remote:Commerce){
 const transactionChanged=(s:Commerce)=>!same(s.bookings,previous.bookings)||!same(s.payment,previous.payment);
 if(transactionChanged(remote)&&transactionChanged(local)&&
    (!same(local.bookings,remote.bookings)||!same(local.payment,remote.payment))){
  return {current:remote,saved:remote,conflict:true};
 }
 const current={...local},saved={...remote};
 const keys=new Set([...Object.keys(previous),...Object.keys(local),...Object.keys(remote)] as (keyof Commerce)[]);
 let updated=false;
 for(const key of keys){
  if(!same(local[key],previous[key])){
   if(key in local)Object.assign(saved,{[key]:local[key]});
   else delete saved[key];
  }else if(!tabFields.has(key)&&!same(remote[key],local[key])){
   if(key in remote)Object.assign(current,{[key]:remote[key]});
   else delete current[key];
   updated=true;
  }
 }
 return {current:updated?current:local,saved,conflict:false};
}
