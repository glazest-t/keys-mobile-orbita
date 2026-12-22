import {kazanId,kazanHotel,kazanNight,sourceHotel,sourceRates,sourceRooms,extraResorts,extraRates,extraRooms as moreRooms} from './resortCatalog.ts';
import {editorialText} from '../../../prototype/domain/editorialText.mjs';
import base from '../../../spec/demo-data.json' with {type:'json'};
import plans from '../../../spec/travel-plan-offers.json' with {type:'json'};
import {additionalRoomCategories} from './demoRoomCategories.ts';
import {travelPlanRoomVariants} from './travelPlanRoomVariants.ts';
import {tripIdeaInventory} from './tripIdeaCatalog.ts';

const source={
 ...base,
 hotels:[...base.hotels,...tripIdeaInventory.hotels] as typeof base.hotels,
 rooms:[...base.rooms.map(room=>room.title==='Демонстрационный номер'
  ?{...room,get title(){return editorialText('room-standard',room.title,'Стандартный двухместный номер');}}
  :room),...tripIdeaInventory.rooms],
 rates:[...base.rates,...tripIdeaInventory.rates],
 availability:[...base.availability,...tripIdeaInventory.availability],
};

export type CatalogRate=(typeof base.rates)[number]&{title?:string;includedServiceIds?:string[]};
type Party={maxGuests:number;minAdults:number;maxAdults:number;minChildren:number;maxChildren:number};
type TravelPlan=typeof plans.rates[number];
type DemoRoom=typeof plans.rooms[number]&{bedrooms?:number};
type IncludedService=typeof plans.services[number];
const availableFrom=plans.availableFrom;
const approvedRooms=new Map(plans.rooms.map(room=>[room.id,room]));
const extraPlanOffers=plans.rates.flatMap(plan=>
 travelPlanRoomVariants(approvedRooms.get(plan.roomId)!,plan.categoryId).map(({key,priceFactor,room})=>({
  room,priceFactor,plan:{...plan,id:`${plan.id}-${key}`,roomId:room.id},
 })));
const thematicOffers=[...plans.rates.map(plan=>({plan,priceFactor:1})),...extraPlanOffers];
const planRooms=new Map([...plans.rooms,...extraPlanOffers.map(offer=>offer.room)].map(room=>[room.id,room]));
const planRates=new Map<string,TravelPlan>();
const plansByRoom=new Map(thematicOffers.map(({plan})=>[plan.roomId,plan]));
const services=new Map<string,IncludedService>(plans.services.map(service=>[service.id,service]));
services.set('welcome-set',{
 id:'welcome-set',title:'Приветственный набор',location:'room',
 allowance:{scope:'room',quantity:1,frequency:'per_stay',unit:'set'},
 description:'Вода и лёгкие закуски в номере к заезду',
});
services.set('daily-breakfast',{
 id:'daily-breakfast',title:'Завтрак',location:'hotel',
 allowance:{scope:'guest',quantity:1,frequency:'per_night',unit:'meal'},
 description:'Завтрак для каждого гостя каждое утро',
});
function indexBy<T>(entries:readonly T[],key:(entry:T)=>string){
 const groups=new Map<string,T[]>();
 for(const entry of entries){
  const id=key(entry),group=groups.get(id);
  if(group)group.push(entry);
  else groups.set(id,[entry]);
 }
 return groups;
}
const standardRates=source.rates.filter(rate=>rate.kind==='standard');
const pricesByHotel=indexBy(standardRates,rate=>rate.hotelId);
const standardRatesByRoom=indexBy(standardRates,rate=>rate.roomId);
const standardRooms=new Map(source.rooms.map(room=>[room.id,room]));
const standardRoomsByHotel=indexBy(source.rooms,room=>room.hotelId);
const standardAvailability=new Map(source.availability.map(slot=>[slot.roomId,slot]));
const breakfastServices=new Set(['family-breakfast','regional-breakfast','breakfast-two','room-breakfast-two','early-breakfast','daily-breakfast']);

export const travelPlanRate=(id?:string)=>id?planRates.get(id):undefined;
export const travelPlanForRoom=(id:string)=>plansByRoom.get(id);
export function prioritizeFamilyPlan(themes:readonly string[],children:number){
 return children>0?['family',...themes.filter(theme=>theme!=='family')]:themes;
}
const travelPlanServices=(id:string)=>travelPlanRate(id)?.includedServiceIds.map(key=>services.get(key)!)||[];
export const catalogIncludedServices=(rate:CatalogRate)=>rate.includedServiceIds?.map(key=>services.get(key)!)??travelPlanServices(rate.id);
export function travelPlanFitsRoom(id:string,adults:number,children:number){
 const party:Party|undefined=plansByRoom.get(id)?.party;
 return !party||adults>=party.minAdults&&adults<=party.maxAdults&&children>=party.minChildren&&children<=party.maxChildren&&adults+children<=party.maxGuests;
}

function friendlyRate(rate:CatalogRate):CatalogRate{
 const {id,hotelId,roomId,nightlyMinor,freeCancellationUntil,mealPlan,title,includedServiceIds}=rate;
 return {id:id+'-friendly',hotelId,roomId,kind:'friendly_rate',nightlyMinor:Math.round(nightlyMinor*.65),
  freeCancellationUntil,mealPlan,title,includedServiceIds,baseRateId:id,friendlyRateBadgeOnly:true};
}
const roundNightly=(minor:number)=>Math.ceil(minor/1000)*1000;
const breakfastHotels=new Set(standardRates.filter(rate=>rate.mealPlan==='breakfast').map(rate=>rate.hotelId));
const addOns=[
 {serviceId:'daily-breakfast',label:'завтраком',increase:.14},
 {serviceId:'welcome-set',label:'приветственным набором',increase:.06},
 {serviceId:'late-checkout',label:'поздним выездом',increase:.1},
 {serviceId:'walking-kit',label:'набором для прогулки',increase:.08},
];
const planTitles:Record<string,string>={
 family:'Семейный тариф',spa:'Спа-тариф',romantic:'Романтический тариф',food:'Гастрономический тариф',
 nature:'Тариф для отдыха на природе',culture:'Тариф для знакомства с городом',active:'Тариф для активного отдыха',discover:'Тариф для любителей необычных мест',
};

function additionalRates(base:CatalogRate,count:number,hasBreakfast:boolean,plan?:TravelPlan):CatalogRate[]{
 const included=plan?.includedServiceIds||[];
 return addOns.filter(({serviceId})=>!included.includes(serviceId)&&
  (serviceId!=='daily-breakfast'||!hasBreakfast&&breakfastHotels.has(base.hotelId))).slice(0,count)
  .map(({serviceId,label,increase})=>{
   const breakfast=serviceId==='daily-breakfast';
   const title=plan?`${planTitles[plan.categoryId]} с ${label}`:
    breakfast?'Гибкий с завтраком':`Проживание с ${label}`;
   const rate={...base,id:`${base.id}-${serviceId}`,title,
    nightlyMinor:roundNightly(base.nightlyMinor*(1+increase)),mealPlan:breakfast?'breakfast':base.mealPlan};
   if(plan)planRates.set(rate.id,{...plan,id:rate.id,title,includedServiceIds:[...included,serviceId]});
   else if(!breakfast)rate.includedServiceIds=[serviceId];
   return rate;
  });
}

const extraRooms=source.hotels.flatMap(hotel=>additionalRoomCategories(hotel.id,standardRoomsByHotel.get(hotel.id)||[]));
const extraRoomDetails=new Map(extraRooms.map(room=>[room.id,room]));
const tripIdeaRoomDetails=new Map(tripIdeaInventory.rooms.map(room=>[room.id,room]));
export const demoRoomDetails=(id:string):DemoRoom|undefined=>planRooms.get(id)??extraRoomDetails.get(id)??tripIdeaRoomDetails.get(id);
const newRoomRates=extraRooms.map((room):CatalogRate=>{
 const anchor=pricesByHotel.get(room.hotelId)![0];
 const originalRoom=standardRooms.get(anchor.roomId)!;
 const increase=.18+Math.max(0,room.maxGuests-originalRoom.maxGuests)*.12;
 return {...anchor,id:`${room.id}-rate`,roomId:room.id,nightlyMinor:roundNightly(anchor.nightlyMinor*(1+increase))};
});
const regularAdditions=[...standardRatesByRoom.values(),...newRoomRates.map(rate=>[rate])].flatMap(rates=>
 additionalRates(rates[0],Math.max(0,3-rates.length),rates.some(rate=>rate.mealPlan==='breakfast')||rates[0].mealPlan!=='none'));
const supplementalRates=[...newRoomRates,...regularAdditions].flatMap(rate=>[rate,friendlyRate(rate)]);
const supplementalAvailability=extraRooms.map(room=>{
 const anchor=standardAvailability.get(standardRoomsByHotel.get(room.hotelId)![0].id)!;
 return {...anchor,roomId:room.id,remaining:3};
});

const planPrices=thematicOffers.flatMap(({plan,priceFactor})=>{
 const prices=pricesByHotel.get(plan.hotelId)!;
 const room=planRooms.get(plan.roomId)!;
 const suitable=prices.filter(rate=>standardRooms.get(rate.roomId)!.maxGuests>=room.maxGuests);
 const base=Math.min(...(suitable.length?suitable:prices).map(rate=>rate.nightlyMinor));
 const baseCapacity=Math.max(...prices.map(rate=>standardRooms.get(rate.roomId)!.maxGuests));
 const extraGuests=Math.max(0,room.maxGuests-baseCapacity);
 // Sample package price starts with the hotel's existing public rate and accounts for the larger room and inclusions.
 const nightlyMinor=Math.ceil((base*(100+15*extraGuests)+plan.includedServiceIds.length*3500000)*priceFactor/1000000)*10000;
 const rate:CatalogRate={
  id:plan.id,hotelId:plan.hotelId,roomId:plan.roomId,kind:'standard',nightlyMinor,
  freeCancellationUntil:prices[0].freeCancellationUntil,mealPlan:plan.includedServiceIds.some(id=>breakfastServices.has(id))?'breakfast':'none',
 };
 planRates.set(rate.id,plan);
 return [rate,...additionalRates(rate,2,rate.mealPlan==='breakfast',plan)].flatMap(standard=>{
  const friendly=friendlyRate(standard);
  planRates.set(friendly.id,planRates.get(standard.id)!);
  return [standard,friendly];
 });
});

const resortRooms=[...sourceRooms,...moreRooms];
export const bookingCatalog={
 ...source,
 hotels:[...source.hotels.map(h=>h.id===kazanId?kazanHotel:h),sourceHotel,...extraResorts.map(r=>r.hotel)] as (typeof source.hotels[number]&{pricing?:'perGuest'})[],
 rooms:[...source.rooms,...extraRooms,...planRooms.values(),...resortRooms],
 rates:[...source.rates,...tripIdeaInventory.rates.map(friendlyRate),...supplementalRates,...planPrices,...sourceRates,...extraRates] as CatalogRate[],
 availability:[...source.availability,...resortRooms.map(({id:roomId})=>({roomId,from:'2026-01-01',to:'2029-12-31',remaining:10,availableFrom:'2026-01-01'})),...supplementalAvailability,...Array.from(planRooms.keys(),roomId=>({roomId,from:availableFrom,to:'2027-12-31',availableFrom,remaining:3}))],
};
export const catalogRoomsByHotel=indexBy(bookingCatalog.rooms,room=>room.hotelId);
export const catalogRatesByRoom=indexBy(bookingCatalog.rates,rate=>rate.roomId);
// Сохраняем старые тарифы для просмотра бронирований. Для новых поездок
// в «Равновесие» после выбора номера гость выбирает только путёвку.
const kazanUpgrades=new Map<string,number>();
for(const room of catalogRoomsByHotel.get(kazanId)??[]){
 const rate=catalogRatesByRoom.get(room.id)!.find(r=>r.kind==='standard')!;
 catalogRatesByRoom.set(room.id,[rate]);
 // Распределяем разницу с ценой базового номера на двух гостей.
 kazanUpgrades.set(room.id,Math.max(0,rate.nightlyMinor/2-kazanNight));
}
export const kazanUpgrade=(roomId:string)=>kazanUpgrades.get(roomId)??0;
export const catalogRateById=new Map(bookingCatalog.rates.map(rate=>[rate.id,rate]));
export function travelPlanBreakfast(rateId:string){
 return travelPlanServices(rateId).find(service=>breakfastServices.has(service.id));
}
export function travelPlanServiceText(service:(typeof plans.services)[number]){
 return service.conditions?`${service.description}. ${service.conditions}`:service.description;
}
