import type {Booking,Commerce,Draft,Search} from './model.ts';
import {hourlyBookingTimeOptions,isBookingTimeService,selectBookingTime,selectedBookingTime,type StayTimeKind} from './bookingTimes.ts';
import {addedTimeService,addStayTimeService,includedTimeService,stayTimeServiceOptions,timeServiceDate} from './stayTimeServices.ts';
import {serviceCancellationAvailability} from './serviceLifecycle.ts';
import {cancelPaidService} from './serviceSettlement.ts';

export const timeKinds=['arrival','departure'] as const;
export type AmendmentTimes=Record<StayTimeKind,string>;
type TimeOption={time:string;amountMinor:number;source:'booking'|'hotel'|'free'};
type TimeOrder={kind:StayTimeKind;cancelId?:string;time:string;amountMinor:number};

export function bookedTime(b:Booking,kind:StayTimeKind){
 return addedTimeService(b,kind)?.time??selectedBookingTime(b.draft,kind).time;
}

// Time orders are shown in the total but must never increase the online charge.
export function amendmentTotals(b:Booking,roomAndServicesMinor:number,orders:TimeOrder[]){
 let previousTotalMinor=b.quote.orderTotalMinor,totalMinor=roomAndServicesMinor;
 const timeCharges=timeKinds.flatMap(kind=>{
  const previous=addedTimeService(b,kind),change=orders.find(order=>order.kind===kind);
  const amountMinor=change?.amountMinor??previous?.amountMinor??0;
  previousTotalMinor+=previous?.amountMinor??0;
  totalMinor+=amountMinor;
  return previous||change?[{kind,amountMinor,paid:!!previous?.operation}]:[];
 });
 return {previousTotalMinor,totalMinor,timeCharges};
}

export function amendmentTimeOptions(b:Booking,search:Search,kind:StayTimeKind,now=Date.now()){
 const order=addedTimeService(b,kind),current=bookedTime(b,kind);
 const target={...b,draft:{...b.draft,search}};
 const day=timeServiceDate(target,kind);
 const future=(time:string)=>Date.parse(day+'T'+time+':00+03:00')>now;
 const included=includedTimeService(b,kind);
 const choices:TimeOption[]=[];
 // A settled order has its own cancellation and refund rules.
 if(order&&(order.operation||order.settlement!=='at_hotel'||!serviceCancellationAvailability(b,order,now).allowed))return choices;
 if(included&&!future(current)&&day===timeServiceDate(b,kind))return choices;
 for(const hour of hourlyBookingTimeOptions(b.draft.hotelId,kind)){
  if(!hour.available||!future(hour.time))continue;
  if(hour.serviceId&&(!included||b.timeServiceAvailability?.[kind]===false))continue;
  choices.push({time:hour.time,amountMinor:hour.amountMinor,source:hour.serviceId?'booking':'free'});
 }
 // New early arrivals and late departures are settled at the hotel, separately from the room.
 if(!included){
  for(const option of stayTimeServiceOptions(target,kind,now)){
   if(!choices.some(o=>o.time===option.time))choices.push({...option,source:'hotel'});
  }
 }
 return choices.sort((a,b)=>a.time.localeCompare(b.time));
}

export function resolveAmendmentTimes(b:Booking,search:Search,services:string[],times:AmendmentTimes|undefined,now:number){
 const orders:TimeOrder[]=[];
 let draft:Draft={...b.draft,search,services};
 if(!times){
  // Older drafts only carried the early arrival service ID.
  if(b.draft.services.includes('sea-early')&&!services.includes('sea-early'))draft.stayTimes={...draft.stayTimes,arrival:undefined};
  return {services,stayTimes:draft.stayTimes,orders};
 }
 // In the editor only the time picker may change the time services in the original booking.
 draft.services=[...b.draft.services.filter(id=>isBookingTimeService(id)||services.includes(id)),...services.filter(id=>!isBookingTimeService(id)&&!b.draft.services.includes(id))];
 for(const kind of timeKinds){
  const time=times[kind],previous=bookedTime(b,kind);
  if(time===previous&&timeServiceDate(b,kind)===timeServiceDate({...b,draft},kind))continue;
  const option=amendmentTimeOptions(b,search,kind,now).find(o=>o.time===time);
  if(!option)throw Error(kind==='arrival'?'Выберите доступное время заезда':'Выберите доступное время выезда');
  const existing=addedTimeService(b,kind);
  if(existing||option.source==='hotel'){
   orders.push({kind,cancelId:existing?.id,time,amountMinor:option.source==='hotel'?option.amountMinor:0});
  }
  if(option.source!=='hotel')draft=selectBookingTime(draft,kind,'time:'+time);
 }
 return {services:draft.services,stayTimes:draft.stayTimes,orders};
}

export function applyTimeOrders(state:Commerce,b:Booking,orders:TimeOrder[],requestId:string,now:string){
 for(const {kind,cancelId,time,amountMinor} of orders){
  if(cancelId)state=cancelPaidService(state,b.owner,b.id,cancelId,now);
  if(amountMinor)state=addStayTimeService(state,b.owner,b.id,kind,time,requestId+':'+kind,Date.parse(now));
 }
 return state;
}
