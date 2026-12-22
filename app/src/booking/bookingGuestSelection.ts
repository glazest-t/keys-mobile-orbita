import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import type {Contact,Draft} from './model.ts';
import {blankTraveler,saveTraveler,validateTraveler,type State,type User,type Traveler} from '../state.ts';
import {bookingGuests,guestPatch,updateResortGuest,type GuestName} from './bookingParty.ts';
import {spaSeats} from './sanatorium.ts';
import {normalizeContactPhone} from '../travelers/contactPhone.ts';
const personKey=(person:{name:string;surname:string})=>`${person.name.trim()} ${person.surname.trim()}`.toLocaleLowerCase('ru');
export function selfBookingContact(user:User){const t=user.travelers.find(t=>t.primary);return {name:t?.name||user.name,surname:t?.surname||'Примерова',phone:t?.phone||user.phone,email:t?.email||'guest@example.test'};}
export function selectBookingPerson(draft:Draft,user:User,person:Traveler):Partial<Draft>{
 if(!user.travelers.some(t=>t.id===person.id))throw Error(novemberEditorialText("Т-0374", 'Путешественник не найден', "Не нашли путешественника"));
 return {bookingFor:person.primary?'self':'other',guestTravelerId:person.id,contact:{name:person.name,surname:person.surname,phone:normalizeContactPhone(person.phone)||person.phone,email:person.email||selfBookingContact(user).email},...guestPatch(bookingGuests(draft).filter(g=>personKey(g)!==personKey(person)))};
}
export function changeBookingFor(draft:Draft,user:User,mode:'self'|'other'):Partial<Draft>{
 if(mode===(draft.bookingFor||'self'))return {};
 if(mode==='self')return {bookingFor:mode,guestTravelerId:user.travelers.find(t=>t.primary)?.id,contact:selfBookingContact(user),...guestPatch(bookingGuests(draft).filter(g=>personKey(g)!==personKey(selfBookingContact(user))))};
 return {bookingFor:mode,guestTravelerId:undefined,contact:{name:'',surname:'',phone:'',email:selfBookingContact(user).email}};
}
export function availableBookingTravelers(draft:Draft,user:User,index?:number|'contact'){
 const used=new Set(bookingGuests(draft).filter((_,i)=>i!==index).map(personKey));
 if(index!=='contact')used.add(personKey(draft.contact));
 return user.travelers.filter(t=>t.name.trim()&&t.surname.trim()&&!used.has(personKey(t)));
}
export function selectResortTraveler(draft:Draft,user:User,index:number,traveler:Traveler):Partial<Draft>{
 const seat=spaSeats(draft.search)[index];
 if(!draft.spa||!seat||!availableBookingTravelers(draft,user,index?index-1:'contact').some(t=>t.id===traveler.id))return {};
 const people={...draft.spa.people};
 if(index===0){
  const selection=selectBookingPerson(draft,user,traveler);
  const contact=selection.contact!;
  delete people[seat.key];
  return {...selection,contact:{...contact,phone:contact.phone||user.phone,citizenship:traveler.citizenship},spa:{...draft.spa,people}};
 }
 return updateResortGuest(draft,index-1,{name:traveler.name,surname:traveler.surname,citizenship:traveler.citizenship||undefined});
}
export type BookingCompanion=GuestName&Partial<Pick<Contact,'phone'|'email'|'citizenship'>>;
export function saveBookingCompanion(state:State,owner:string,guest:BookingCompanion,id:string):State{
 const user=state.users[owner];
 if(state.activePhone!==owner||!user)return state;
 const self=selfBookingContact(user);
 if(personKey(self)===personKey(guest))return state;
 const existing=user.travelers.find(t=>!t.primary&&personKey(t)===personKey(guest));
 const phone=normalizeContactPhone(guest.phone||'');
 const email=guest.email?.trim()||'';
 const companion:Traveler={
  ...(existing||blankTraveler(id)),
  name:existing?.name||guest.name.trim(),
  surname:existing?.surname||guest.surname.trim(),
  phone:existing?.phone||(phone!==owner&&phone!==normalizeContactPhone(self.phone)?phone||'':''),
  email:existing?.email||(email.toLowerCase()!==self.email.toLowerCase()?email:''),
  citizenship:existing?.citizenship||guest.citizenship||'',
 };
 if(existing&&companion.phone===existing.phone&&companion.email===existing.email&&companion.citizenship===existing.citizenship)return state;
 if(!companion.phone)companion.phoneOptional=true;
 if(Object.keys(validateTraveler(companion)).length)return state;
 return saveTraveler(state,companion);
}
