import {beginBookingPayment} from './pendingPayment.ts';
import {historyFixture} from '../profile/historyDemo.ts';
import {type Commerce,initialCommerce,ensureAccount,startDraft,quoteDraft,commitBooking,cancelBooking,type Search} from './model.ts';
import {demoCheckIn} from './stay.ts';
import {demoCheckoutDay,confirmCheckout,checkoutDay} from './stayBill.ts';
import {demoStayDates,upcomingDemoStayDates} from './demoTripDates.ts';
import {selectedTrip} from './trip.ts';

export const tripScenarios=[
 {id:'history',label:'История путешествий',hint:'Предстоящая, завершённая и отменённая брони'},
 {id:'empty',label:'Брони ещё нет',hint:'Поиск и подбор первой поездки'},
 {id:'upcoming',label:'До заезда',hint:'Бронь подтверждена, ключ ещё недоступен'},
 {id:'staying',label:'Во время проживания',hint:'Ключ, услуги и связь с отелем'},
 {id:'departure',label:'День выезда',hint:'Напоминание перед выездом'},
 {id:'awaiting-payment',label:'Ожидает оплаты',hint:'Возврат со страницы оплаты без платежа'},
 {id:'cancelled',label:'Бронь отменена',hint:'Отменённая бронь в поездках и истории'},
 {id:'completed',label:'После выезда',hint:'Завершённая поездка и отзыв'},
] as const;
export type TripScenario=typeof tripScenarios[number]['id'];
export type DemoTripSession={owner:string;original:Commerce;soldOutNight?:{roomId:string;date:string}};
/** A separate, replaceable fixture; original bookings and balances are restored verbatim. */
export function activateTripScenario(s:Commerce,owner:string,scenario:TripScenario,id:string,now=Date.now(),dates:Pick<Search,'checkIn'|'checkOut'>=demoStayDates):Commerce{
 if(!owner||!id||!tripScenarios.some(v=>v.id===scenario))throw Error('Выберите сценарий поездки');
 const original=s.demoTripSession?.original||s;
 let next=ensureAccount(initialCommerce(),owner);
 const search={...next.search,adults:1};
 next={...next,search};
 if(scenario==='history'){
  const bookings=[historyFixture(owner,'orbit-sea','KEYS-101','future',now),historyFixture(owner,'orbit-forest','KEYS-102','past'),historyFixture(owner,'pine-sochi','KEYS-103','cancelled')];
  return {...next,bookings,selectedBooking:bookings[0].id,historyDemo:true,payment:{...next.payment,operations:Object.fromEntries(bookings.map(b=>[b.operation.id,b.operation]))},demoTripSession:{owner,original}};
 }
 if(scenario!=='empty'){
  const demoSearch={...search,...(scenario==='upcoming'||scenario==='awaiting-payment'?upcomingDemoStayDates(now,dates):dates)};
  next=startDraft({...next,search:demoSearch},'orbit-sea',id,null,demoSearch.checkIn);
  next={...next,search};
  next={...next,draft:{...next.draft!,contact:{name:'Татьяна',surname:'Примерова',phone:owner,email:'tatyana@example.test'}}};
  // Keep the payment timestamp fixed while the demo's upcoming dates can roll forward.
  next=scenario==='awaiting-payment'?beginBookingPayment(next,owner,quoteDraft(next,owner),'2026-10-27T12:00:00Z'):commitBooking(next,owner,quoteDraft(next,owner),'success','2026-10-27T12:00:00Z');
  if(scenario==='cancelled')next=cancelBooking(next,owner,id,'2026-10-28T12:00:00Z');
  if(scenario!=='upcoming'&&scenario!=='cancelled'&&scenario!=='awaiting-payment')next=demoCheckIn(next,owner,id,id+'-checkin',now);
  if(scenario==='departure'||scenario==='completed')next=demoCheckoutDay(next,owner,id,now);
  if(scenario==='completed')next=confirmCheckout(next,owner,id,id+'-checkout',now);
  next={...next,draft:null};
 }
 const session:DemoTripSession={owner,original};
 if(scenario==='upcoming'){
  // Extending by one night is possible. The following night is sold out for this room.
  const {roomId,search}=next.bookings[0].draft;
  session.soldOutNight={roomId,date:new Date(Date.parse(search.checkOut)+86_400_000).toISOString().slice(0,10)};
 }
 return {...next,demoTripSession:session};
}
export function restoreTripData(s:Commerce):Commerce{return s.demoTripSession?.original||s;}
export function activeTripScenario(s:Commerce,owner:string,now=Date.now()):TripScenario|null{
 if(s.demoTripSession?.owner!==owner)return null;
 if(s.historyDemo)return 'history';
 if(s.bookings.find(b=>b.id===s.selectedBooking&&b.owner===owner)?.operation.status==='cancelled')return 'cancelled';
 const b=selectedTrip(s,owner);
 if(!b)return 'empty';
 if(b.operation.status==='awaiting_payment')return 'awaiting-payment';
 if(b.stay?.status==='checked_out')return 'completed';
 if(b.stay)return checkoutDay(b,now)?'departure':'staying';
 return 'upcoming';
}
