import data from '../../../spec/trip-ideas.json' with {type:'json'};
import type {Search} from './model.ts';
import {minimumEarlyBookingDays} from './specialOffers.ts';

type TripIdeaId='season'|'date'|'kids'|'car'|'table'|'food';

export type TripIdeaRate={
 name:string;
 photo:string;
 alt:string;
 terms:string;
 included?:string;
 dinnerForTwo?:boolean;
 paidParking?:boolean;
}&({price:number;original?:never;discount?:never}|{price?:never;original:number;discount:number});

type IdeaDefinition={
 id:TripIdeaId;
 title:string;
 description:string;
 position:string;
 promotion:'minimum'|'maximum'|'included'|'none';
 offerLabel?:string;
 priceCaption:string;
 condition?:string;
 included?:string;
 checkIn?:string;
 nights:number;
 rates:TripIdeaRate[];
};

export type TripIdea=IdeaDefinition & {
 badge?:string;
 resultCondition?:string;
 fromPrice:number;
};

export const tripIdeaDefinitions=data as IdeaDefinition[];
const discountThreshold=10;
const dayMs=86_400_000;
const dayAndMonth=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'});

export function tripIdeaPrice(rate:TripIdeaRate){
 return rate.original===undefined?rate.price:Math.round(rate.original*(100-rate.discount)/100);
}

export function tripIdeaPhoto(file:string){return `/assets/trip-ideas/${file}`;}

const moscowDay=(now:Date)=>now.toLocaleDateString('en-CA',{timeZone:'Europe/Moscow'});
const daysAfter=(date:string,days:number)=>new Date(Date.parse(date)+days*dayMs).toISOString().slice(0,10);
export const tripIdeaCollectionKey=(id:TripIdeaId)=>`trip-idea:${id}`;
export function tripIdeaCollection(key?:string){
 return tripIdeaDefinitions.find(idea=>tripIdeaCollectionKey(idea.id)===key);
}
export function tripIdeaSearch(idea:IdeaDefinition,now=new Date()):Search{
 const today=moscowDay(now);
 let checkIn=idea.checkIn??today;
 if(idea.id==='season'){
  const firstEligibleDay=daysAfter(today,minimumEarlyBookingDays);
  if(checkIn<firstEligibleDay){
   const year=Number(firstEligibleDay.slice(0,4));
   checkIn=`${year+(firstEligibleDay.slice(5)>'01-04'?1:0)}-01-04`;
  }
 }else if(checkIn<today){
  const daysUntilFriday=(5-new Date(today).getUTCDay()+7)%7;
  checkIn=daysAfter(today,idea.id==='date'?daysUntilFriday:0);
 }
 return {
  city:'Любой город',checkIn,checkOut:daysAfter(checkIn,idea.nights),
  adults:idea.id==='table'?6:2,childrenAges:idea.id==='kids'?[7]:[],...(idea.id==='car'?{byCar:true}:{}),
 };
}
function roadTripCondition(now:Date){
 const first=new Date(moscowDay(now)+'T00:00:00Z');
 const last=new Date(first.getTime()+2*dayMs);
 const firstLabel=first.getUTCMonth()===last.getUTCMonth()?first.getUTCDate():dayAndMonth.format(first);
 return `При заезде с ${firstLabel} по ${dayAndMonth.format(last)}`;
}
export function eligibleTripIdeaRates(idea:IdeaDefinition){
 const hasDiscount=idea.promotion==='maximum'||idea.promotion==='minimum';
 return idea.rates.filter(rate=>!hasDiscount||(rate.discount??0)>=discountThreshold);
}

export function tripIdeasFor(now=new Date()):TripIdea[]{
 return tripIdeaDefinitions.flatMap(idea=>{
  const rates=eligibleTripIdeaRates(idea).sort((a,b)=>tripIdeaPrice(a)-tripIdeaPrice(b));
  if(!rates.length)return [];
  const included=idea.included??rates[0].included;
  const badge=idea.promotion==='maximum'
   ?`Скидки отелей до ${Math.max(...rates.map(rate=>rate.discount??0))}%`
   :idea.promotion==='minimum'?`Скидки отелей от ${discountThreshold}%`
   :idea.promotion==='included'?included:idea.offerLabel;
  const condition=idea.id==='car'?roadTripCondition(now):idea.condition;
  const resultCondition=condition??included??(idea.promotion==='none'?badge:undefined);
  return [{...idea,condition,included,resultCondition,badge,rates,fromPrice:tripIdeaPrice(rates[0])}];
 });
}
