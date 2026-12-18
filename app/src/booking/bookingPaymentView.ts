import type {Booking, Draft} from './model.ts';
import {bookingServiceBreakdown,bookingServiceItems,isBookingBreakfast} from './bookingAddOns.ts';
import type {BookingQuote} from '../../../prototype/domain/booking.mjs';
import {ratePrice} from './friendlyRate.ts';
import {selectedBookingTime} from './bookingTimes.ts';
import {stayBill} from './stayBill.ts';
import {serviceTitle} from './serviceSettlement.ts';
import {requestStatus} from './serviceRequests.ts';
import {roundToRubles} from './formatMoney.ts';

/** Presentation only: totals always come from the existing booking/bill calculations. */
export function bookingCostLines(d:Draft,q:BookingQuote){
 const price=ratePrice(q);
 const services=bookingServiceItems(d,q.nights).map(item=>{
  const {id,title,stayTime,unitPriceMinor,quantity}=item;
  const detail=stayTime?`${stayTime.kind==='arrival'?'Заезд с':'Выезд до'} ${selectedBookingTime(d,stayTime.kind as 'arrival'|'departure').time}`:isBookingBreakfast(id)?`${d.search.adults+d.search.childrenAges.length} гост. · ${q.nights} дн.`:bookingServiceBreakdown(item);
  return {id,title,detail,amount:unitPriceMinor*quantity};
 });
 // Historic quotes remain authoritative if the current catalogue price has changed.
 const reconciled=services.reduce((n,s)=>n+s.amount,0)===q.serviceTotalMinor;
 return {price,services:reconciled?services:q.serviceTotalMinor?[{id:'services',title:'Услуги в бронировании',detail:services.map(s=>s.title).join(', '),amount:q.serviceTotalMinor}]:[]};
}
/** Split the displayed base price into whole rubles so the nightly rows add up to it. */
export function lodgingNightPrices(checkIn:string,nights:number,baseMinor:number){
 const start=Date.parse(checkIn+'T00:00:00Z');
 if(!Number.isFinite(start)||!Number.isSafeInteger(nights)||nights<1)return [];
 const totalRubles=roundToRubles(baseMinor);
 const perNight=Math.floor(totalRubles/nights);
 const remainder=totalRubles%nights;
 return Array.from({length:nights},(_,index)=>({
  date:new Date(start+index*86400000).toISOString().slice(0,10),
  amountMinor:(perNight+(index<remainder?1:0))*100,
 }));
}

export function bookingPaymentView(b:Booking){
 const bill=stayBill(b),cancelled=b.operation.status==='cancelled';
 const groups=new Map<string,{id:string;title:string;status:string;amount:number;due:number}>();
 for(const r of b.serviceRequests||[]){
  const status=requestStatus(b,r),paid=r.operation?.status==='confirmed';
  const label=status==='cancelled'?'Отменено':status==='declined'?'Отклонено':status==='pending'?'Ждёт подтверждения':status==='review'?'Нужна проверка':r.amountMinor===0?'Бесплатно':paid?'Оплачено':r.settlement==='at_hotel'?(b.stay?'При выезде':'При заселении'):'К оплате';
  const title=serviceTitle(r),key=title+'|'+label;
  const due=bill.charges.includes(r)&&!r.operation?r.amountMinor:0;
  const group=groups.get(key);
  if(group){group.amount+=r.amountMinor;group.due+=due;}
  else groups.set(key,{id:r.id,title,status:label,amount:r.amountMinor,due});
 }
 const retained=(b.serviceRequests||[]).reduce((n,r)=>n+(r.operation?.status==='cancelled'?(r.operation.penaltyMinor||0):0),0);
 const serviceRefunds=(b.serviceRequests||[]).reduce((a,r)=>({cash:a.cash+(r.operation?.refundCashMinor||0),points:a.points+(r.operation?.returnedPointsMinor||0)}),{cash:0,points:0});
 // The booking cancellation includes services cancelled in the same transaction.
 // Older snapshots lacked the flag. Their combined settlement exceeds the
 // amount paid on the room operation by the value of those services.
 const op=b.operation;
 const combined=(op.refundCashMinor||0)+(op.returnedPointsMinor||0)+(op.penaltyMinor||0)-(op.penaltyDueMinor||0);
 const legacyAggregate=cancelled&&combined>op.paidCashMinor+op.pointsMinor&&
  !b.serviceRequests?.some(r=>r.cancelledWithBooking);
 let refundCash=op.refundCashMinor||0,returnedPoints=op.returnedPointsMinor||0,penalty=op.penaltyMinor||0;
 for(const r of b.serviceRequests||[]){
  if(r.cancelledWithBooking||legacyAggregate||r.operation?.status!=='cancelled')continue;
  refundCash+=r.operation.refundCashMinor||0;
  returnedPoints+=r.operation.returnedPointsMinor||0;
  penalty+=r.operation.penaltyMinor||0;
 }
 const due=cancelled?(b.operation.penaltyDueMinor||0):bill.due;
 return {cancelled,serviceRefunds,refundCash,returnedPoints,penalty,groups:[...groups.values()],retained,total:bill.total,cash:bill.cash,points:bill.points,due,serviceDue:bill.due-b.operation.dueAtHotelMinor,serviceTotal:bill.total-b.quote.orderTotalMinor,servicePoints:bill.points-b.operation.pointsMinor,
  status:cancelled?'Бронь отменена':due===0?'Оплачено':bill.cash+bill.points>0?'Оплачено частично':'Не оплачено'};
}
