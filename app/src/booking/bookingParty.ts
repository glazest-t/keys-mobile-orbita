import {spaSeats} from './sanatorium.ts';
import {getPrototypeVariant} from '../prototypeVariant.ts';
import type {Draft,Search} from './model.ts';
import type {User} from '../state.ts';

export type GuestName={name:string;surname:string};
export const guestCapacity=(search:Search)=>Math.max(0,search.adults+search.childrenAges.length-1);
// Keep the original second-guest field readable in existing saved bookings.
export function bookingGuests(d:Draft):GuestName[]{return [...(d.additionalGuest?[d.additionalGuest]:[]),...(d.otherGuests||[])];}
export function guestPatch(guests:GuestName[]):Pick<Draft,'additionalGuest'|'otherGuests'>{return {additionalGuest:guests[0],otherGuests:guests.slice(1)};}
export function trimGuests(d:Draft,search:Search){return guestPatch(bookingGuests(d).slice(0,guestCapacity(search)));}
export function updateGuest(d:Draft,index:number,guest:GuestName|null){
 const guests=bookingGuests(d);
 if(index<0||index>guests.length||index>=guestCapacity(d.search))throw Error('Проверьте состав гостей');
 if(guest)guests[index]={...guest};else guests.splice(index,1);
 return guestPatch(guests);
}
export function prefillAdditionalGuest(draft:Draft,user:User|null,index:number):Draft{
 const guests=bookingGuests(draft);
 if(!user||index!==guests.length||index>=guestCapacity(draft.search))return draft;
 const key=(g:GuestName)=>`${g.name.trim()} ${g.surname.trim()}`.toLocaleLowerCase('ru-RU');
 const used=new Set([key(draft.contact),...guests.map(key)]);
 const next=user.travelers.find(t=>!t.primary&&t.name.trim()&&t.surname.trim()&&!used.has(key(t)));
 return next?{...draft,...updateGuest(draft,index,{name:next.name,surname:next.surname})}:draft;
}
export const stayWishOptions=['Тихий номер','Высокий этаж'] as const;
export const WISH_LIMIT=500;
export function wishSummary(d:Draft){return [...(getPrototypeVariant()==='november'?[]:d.stayWishes?.options||[]),d.stayWishes?.note.trim()].filter(Boolean).join(' · ');}

// Use saved companions for empty adult slots only. Editing a guest always takes precedence.
export function resortGuestPatch(draft:Draft,user:User|null){
 const spa=draft.spa!;
 const people={...spa.people};
 const guests:GuestName[]=[];
 for(const seat of spaSeats(draft.search).slice(1)){
  if(!seat.child&&!people[seat.key]){
   const roster=prefillAdditionalGuest({...draft,...guestPatch(guests)},user,guests.length);
   const person=bookingGuests(roster)[guests.length];
   if(person)people[seat.key]=person;
  }
  const person=people[seat.key];
  guests.push({name:person?.name||'',surname:person?.surname||''});
 }
 return {...guestPatch(guests),spa:{...spa,people}};
}

// A voucher belongs to a fixed place. Removing one guest must leave the
// remaining adults and children in their original places.
export function updateResortGuest(draft:Draft,index:number,guest:(GuestName&{citizenship?:string})|null){
 const seat=spaSeats(draft.search).slice(1)[index];
 if(!draft.spa||!seat)throw Error('Проверьте состав гостей');
 const people={...draft.spa.people};
 if(guest)people[seat.key]={...guest};
 else delete people[seat.key];
 return resortGuestPatch({...draft,spa:{...draft.spa,people}},null);
}
