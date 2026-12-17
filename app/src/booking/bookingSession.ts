import type {Commerce} from './model.ts';
import {visibleBooking} from './bookingShare.ts';

/** Scope the checkout before rendering, including restored sessions and browser history. */
export function scopeBookingDraft(state:Commerce,phone:string|null):Commerce{
 const d=state.draft;
 if(!d)return state;
 if(d.step==='confirmation'){
  const booking=state.bookings.find(b=>b.id===d.id);
  return phone&&booking&&visibleBooking(state,phone,booking)?state:{...state,draft:null};
 }
 if(d.owner===phone)return state;
 // A guest may start a booking before signing in. Never infer ownership from
 // a contact number: the person travelling can be someone else.
 if(d.owner===null&&phone)return {...state,draft:{...d,owner:phone,usePoints:true}};
 if(d.owner===undefined&&['hotel','rooms'].includes(d.step)&&!Object.values(d.contact).some(Boolean)
    &&!d.guestTravelerId&&!d.additionalGuest&&!d.otherGuests?.length&&!d.stayWishes){
  return {...state,draft:{...d,owner:phone}};
 }
 return {...state,draft:null};
}
