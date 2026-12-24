import {kazanId,sourceId} from './resortCatalog.ts';
import {spaBasket,type Program} from './sanatorium.ts';
import type {Booking, Draft} from './model.ts';
import {formatMoney} from './formatMoney.ts';

type CancellationRule={afterPayment?:boolean;daysBefore:number;time:string;utcOffset:string;penalty:{kind:'first_night'|'full_stay'|'percent'|'fixed'|'none';value?:number}};
export type CancellationPolicy=CancellationRule & {guests?:{label:string;rule:CancellationRule}[]};
/** Hotel/rate settings; existing demo terms remain the default. Amounts are in kopecks. */
export const cancellationSettings:{default:CancellationPolicy;hotels:Record<string,CancellationPolicy>;rates:Record<string,CancellationPolicy>}={
 default:{daysBefore:3,time:'15:00:00',utcOffset:'+03:00',penalty:{kind:'first_night'}},hotels:{},rates:{}
};
export function resortCancellationPolicy(hotelId:string,firstNight=0,program?:Program):CancellationRule{
 const deadline=program?.cancellation??(hotelId===sourceId?
  (['anti','balance','reset'].includes(program?.id??'')?{daysBefore:1,time:'14:00:00'}:{daysBefore:0,time:'00:00:00'}):
  hotelId===kazanId?{daysBefore:1,time:'14:00:00'}:{daysBefore:0,time:'00:00:00',afterPayment:true});
 return {...deadline,utcOffset:'+03:00',penalty:{kind:'fixed',value:firstNight}};
}
export function resortFreeCancellation(hotelId:string,checkIn:string,now=Date.now(),program?:Program){
 const policy=resortCancellationPolicy(hotelId,0,program);
 return !policy.afterPayment&&now<=Date.parse(policyDeadline(checkIn,policy));
}
export function resortCancellationLabel(hotelId:string,checkIn:string,now=Date.now(),program?:Program){
 const policy=resortCancellationPolicy(hotelId,0,program);
 if(!policy.afterPayment&&now>Date.parse(policyDeadline(checkIn,policy)))return 'Отмена со штрафом';
 const label=cancellationSummary(checkIn,policy);
 return hotelId===sourceId?label.replace('до ','до\u00a0'):label;
}
export function cancellationPolicyFor(d:Draft):CancellationPolicy{
 if(d.spa){
  const {rows,first}=spaBasket(d);
  const guests=rows.flatMap(({seat,program,first})=>program&&first>0?
   [{label:seat.label+' · '+program.name,rule:resortCancellationPolicy(d.hotelId,first,program)}]:[]);
  // Сохраняем сроки и суммы в брони, чтобы изменения каталога не влияли на возврат.
  const key=(rule:CancellationRule)=>rule.afterPayment?'payment':policyDeadline(d.search.checkIn,rule);
  const rule=guests[0]?.rule??resortCancellationPolicy(d.hotelId);
  const mixed=guests.some(g=>key(g.rule)!==key(rule));
  return {...rule,penalty:{kind:'fixed',value:first},...(mixed?{guests}:{})};
 }
 return structuredClone(cancellationSettings.rates[d.rateId]??cancellationSettings.hotels[d.hotelId]??cancellationSettings.default);}
export function bookingCancellationPolicy(b:Booking){return b.cancellationPolicy??cancellationSettings.default;}
export function policyDeadline(checkIn:string,p:CancellationPolicy){return new Date(Date.parse(`${checkIn}T${p.time}${p.utcOffset}`)-p.daysBefore*86400000).toISOString();}
export function policyPenalty(lodgingMinor:number,nights:number,p:CancellationPolicy){
 const value=p.penalty.value??0;
 return Math.min(lodgingMinor,Math.max(0,Math.round(p.penalty.kind==='none'?0:p.penalty.kind==='full_stay'?lodgingMinor:p.penalty.kind==='percent'?lodgingMinor*value/100:p.penalty.kind==='fixed'?value:lodgingMinor/nights)));
}
export function cancellationCharge(b:Booking,now:number){
 const policy=bookingCancellationPolicy(b);
 const charge=(rule:CancellationRule)=>{
  const free=rule.afterPayment?b.operation.status==='awaiting_payment':now<=Date.parse(policyDeadline(b.draft.search.checkIn,rule));
  return free?0:policyPenalty(b.quote.lodgingMinor,b.quote.nights,rule);
 };
 if(!policy.guests)return charge(policy);
 return Math.min(b.quote.lodgingMinor,policy.guests.reduce((sum,g)=>sum+charge(g.rule),0));
}
function localDeadline(checkIn:string,p:CancellationPolicy){
 const sign=p.utcOffset.startsWith('-')?-1:1,[hours,minutes]=p.utcOffset.slice(1).split(':').map(Number);
 return new Date(Date.parse(policyDeadline(checkIn,p))+sign*(hours*60+minutes)*60000);
}
export function sourceCancellationTerms(checkIn:string,program:Program){
 const rule=resortCancellationPolicy(sourceId,0,program);
 const iso=localDeadline(checkIn,rule).toISOString();
 const date=iso.slice(0,10).split('-').reverse().join('.');
 const deadline=date+' '+Number(iso.slice(11,13))+iso.slice(13,16)+' (UTC '+rule.utcOffset+')';
 return 'Бесплатная отмена бронирования возможна до '+deadline+'. При отмене бронирования после '+deadline+' взимается стоимость первых суток.';
}
export function cancellationSummary(checkIn:string,p:CancellationPolicy){
 if(p.guests)return 'Условия отмены по путёвкам';
 if(p.afterPayment)return 'После предоплаты отмена платная';
 if(p.penalty.kind==='none')return 'Бесплатная отмена до заезда';
 const date=localDeadline(checkIn,p),iso=date.toISOString();
 const day=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'}).format(date);
 return `Бесплатная отмена до ${day}, ${iso.slice(11,16)}`;
}
export function cancellationTerms(checkIn:string,p:CancellationPolicy){
 if(p.guests)return p.guests.map(({label,rule})=>{
  const fee=formatMoney(rule.penalty.value??0);
  const condition=rule.afterPayment?'После предоплаты удержим '+fee:cancellationSummary(checkIn,rule)+', позже удержим '+fee;
  return label+' — '+condition.charAt(0).toLowerCase()+condition.slice(1)+'.';
 });
 if(p.afterPayment)return [cancellationSummary(checkIn,p),'При отмене удерживается стоимость первых суток — '+formatMoney(p.penalty.value||0)+'.'];
 if(p.penalty.kind==='none')return ['Бесплатная отмена бронирования возможна до заезда.'];
 const local=localDeadline(checkIn,p).toISOString();
 const [year,month,day]=local.slice(0,10).split('-'),time=local.slice(11,local.slice(17,19)==='00'?16:19),deadline=`${day}.${month}.${year} ${time} (UTC ${p.utcOffset})`;
 const fee=p.penalty.kind==='first_night'?'стоимость первых суток':p.penalty.kind==='full_stay'?'полная стоимость проживания':p.penalty.kind==='percent'?`${p.penalty.value}% стоимости проживания`:formatMoney(p.penalty.value??0);
 return [`Бесплатная отмена бронирования возможна до ${deadline}.`,`При отмене бронирования после ${deadline} взимается ${fee}.`];
}
