import {spaBasket} from './sanatorium.ts';
import type {Booking, Draft} from './model.ts';
import {formatMoney} from './formatMoney.ts';

export type CancellationPolicy={afterPayment?:boolean;daysBefore:number;time:string;utcOffset:string;penalty:{kind:'first_night'|'full_stay'|'percent'|'fixed'|'none';value?:number}};
/** Hotel/rate settings; existing demo terms remain the default. Amounts are in kopecks. */
export const cancellationSettings:{default:CancellationPolicy;hotels:Record<string,CancellationPolicy>;rates:Record<string,CancellationPolicy>}={
 default:{daysBefore:3,time:'15:00:00',utcOffset:'+03:00',penalty:{kind:'first_night'}},hotels:{},rates:{}
};
export function cancellationPolicyFor(d:Draft):CancellationPolicy{
 if(d.spa)return {daysBefore:0,time:'00:00:00',utcOffset:'+03:00',afterPayment:true,penalty:{kind:'fixed',value:spaBasket(d).first}};
 return structuredClone(cancellationSettings.rates[d.rateId]??cancellationSettings.hotels[d.hotelId]??cancellationSettings.default);}
export function bookingCancellationPolicy(b:Booking){return b.cancellationPolicy??cancellationSettings.default;}
export function policyDeadline(checkIn:string,p:CancellationPolicy){return new Date(Date.parse(`${checkIn}T${p.time}${p.utcOffset}`)-p.daysBefore*86400000).toISOString();}
export function policyPenalty(lodgingMinor:number,nights:number,p:CancellationPolicy){
 const value=p.penalty.value??0;
 return Math.min(lodgingMinor,Math.max(0,Math.round(p.penalty.kind==='none'?0:p.penalty.kind==='full_stay'?lodgingMinor:p.penalty.kind==='percent'?lodgingMinor*value/100:p.penalty.kind==='fixed'?value:lodgingMinor/nights)));
}
function localDeadline(checkIn:string,p:CancellationPolicy){
 const sign=p.utcOffset.startsWith('-')?-1:1,[hours,minutes]=p.utcOffset.slice(1).split(':').map(Number);
 return new Date(Date.parse(policyDeadline(checkIn,p))+sign*(hours*60+minutes)*60000);
}
export function cancellationSummary(checkIn:string,p:CancellationPolicy){
 if(p.afterPayment)return 'После предоплаты отмена платная';
 if(p.penalty.kind==='none')return 'Бесплатная отмена до заезда';
 const date=localDeadline(checkIn,p),iso=date.toISOString();
 const day=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'}).format(date);
 return `Бесплатная отмена до ${day}, ${iso.slice(11,16)}`;
}
export function cancellationTerms(checkIn:string,p:CancellationPolicy){
 if(p.afterPayment)return [cancellationSummary(checkIn,p),'При отмене удерживается стоимость первых суток — '+formatMoney(p.penalty.value||0)+'.'];
 if(p.penalty.kind==='none')return ['Бесплатная отмена бронирования возможна до заезда.'];
 const local=localDeadline(checkIn,p).toISOString();
 const [year,month,day]=local.slice(0,10).split('-'),time=local.slice(11,local.slice(17,19)==='00'?16:19),deadline=`${day}.${month}.${year} ${time} (UTC ${p.utcOffset})`;
 const fee=p.penalty.kind==='first_night'?'стоимость первых суток':p.penalty.kind==='full_stay'?'полная стоимость проживания':p.penalty.kind==='percent'?`${p.penalty.value}% стоимости проживания`:formatMoney(p.penalty.value??0);
 return [`Бесплатная отмена бронирования возможна до ${deadline}.`,`При отмене бронирования после ${deadline} взимается ${fee}.`];
}
