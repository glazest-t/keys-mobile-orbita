import {activeRoomFilters,type RoomSelectionFilters} from './roomFilters.ts';
import {getPrototypeVariant} from '../prototypeVariant.ts';
import {roomVisual} from './roomVisuals.ts';
import {canBookRate} from './rateAccess.ts';
import {mealLabel,hotelFacets,roomFacets,matchesBedType} from './searchFacets.ts';
import {queenBedLabel,matchesSearchPrice} from './filterSchema.ts';
import {trimGuests} from './bookingParty.ts';
import {available,cancellationDeadline,quoteDraft,type Commerce,type Draft,type Search} from './model.ts';
import {catalogRoomsByHotel,catalogRatesByRoom,catalogRateById,catalogIncludedServices,prioritizeFamilyPlan,travelPlanRate,travelPlanForRoom,travelPlanServiceText,travelPlanBreakfast,type CatalogRate} from './travelPlanCatalog.ts';
import {amenityIcon} from './amenityIcons.ts';
import {bookingAddOnDetails,bookingServiceIncludedInRate} from './bookingAddOns.ts';
import {calculatePayment,type Quote} from '../../../prototype/domain/payment.mjs';
import {programWallets} from '../rewards/loyalty.ts';

export type RoomFilters={selection?:RoomSelectionFilters;includeOtherPlans?:boolean;bed:'any'|'double'|'twin';breakfast:boolean;freeCancellation:boolean;payment:'any'|'at_hotel'|'online'};
export const emptyRoomFilters:RoomFilters={bed:'any',breakfast:false,freeCancellation:false,payment:'any'};
export const bedOptions={double:{label:'Одна двуспальная',icon:'bed-double'},queen:{label:queenBedLabel,icon:'bed-double'},twin:{label:'Две односпальные',icon:'bed-twin'},single:{label:'Одна односпальная',icon:'bed-single'},sofa:{label:'Диван-кровать',icon:'sofa-bed'},bunk:{label:'Двухъярусная',icon:'bunk-bed'},cot:{label:'Детская кроватка',icon:'baby-cot'}} as const;
export const roomBeds=(id:string):(keyof typeof bedOptions)[]=>roomFacets(id)?.beds.flatMap(label=>(Object.keys(bedOptions) as (keyof typeof bedOptions)[]).filter(key=>bedOptions[key].label===label))||['double','twin'];
// Все тарифы текущего демонстрационного каталога допускают оба способа оплаты.
export const roomPaymentMethods = ['at_hotel','online'] as const;
export function rateTitle(rate:CatalogRate){
 const title=rate.title??travelPlanRate(rate.id)?.title;
 if(title)return title;
 return rate.kind==='hotel_loyalty'?'Закрытый тариф'+(rate.mealPlan==='breakfast'?' с завтраком':''):rate.kind==='friendly_rate'?(rate.mealPlan==='breakfast'?'Friendly Rate с завтраком':rate.mealPlan==='none'?'Friendly Rate без питания':'Friendly Rate · '+mealLabel(rate.mealPlan)):rate.mealPlan==='breakfast'?'Гибкий с завтраком':rate.mealPlan==='none'?'Гибкий без питания':mealLabel(rate.mealPlan);
}
export function rateMealLabel(rate:CatalogRate){
 const breakfast=travelPlanBreakfast(rate.id);
 if(breakfast)return breakfast.title+(breakfast.allowance?.frequency==='per_stay'?' · 1 раз за проживание':'');
 if(travelPlanRate(rate.id)?.includedServiceIds.includes('dinner-two'))return 'Ужин для двоих · 1 раз за проживание';
 return mealLabel(rate.mealPlan);
}
export function bookingMealLabel(rate:CatalogRate,services:string[]){
 const meals=services.filter(id=>!bookingServiceIncludedInRate(id,rate.id)).map(id=>bookingAddOnDetails(id)?.kind);
 const breakfast=meals.includes('breakfast'),dinner=meals.includes('dinner');
 const included=rate.mealPlan!=='none'||travelPlanRate(rate.id)?.includedServiceIds.includes('dinner-two');
 if(!breakfast&&!dinner)return included?rateMealLabel(rate):undefined;
 const added=breakfast&&dinner?'Добавлены завтрак и ужин':breakfast?'Добавлен завтрак':'Добавлен ужин';
 return included?rateMealLabel(rate)+' · '+added:added;
}
export function includedRoomServices(roomId:string){
 const services=[{icon:'cleaning',title:'Уборка номера'}];
 if(roomVisual(roomId).amenities.some(([,label])=>label==='Wi-Fi')){
  services.unshift({icon:'wifi',title:'Wi-Fi в номере'});
 }
 return services;
}
const includedMeals:Record<string,readonly string[]>={
 breakfast:['Завтрак'],
 half_board:['Завтрак','Ужин'],
 full_board:['Завтрак','Обед','Ужин'],
 all_inclusive:['Питание по программе «Всё включено»'],
};
export function includedRateServices(rate:CatalogRate){
 const meals=travelPlanRate(rate.id)?[]:includedMeals[rate.mealPlan]||[];
 const packageServices=catalogIncludedServices(rate).map(service=>({
  id:service.id,title:service.title,detail:travelPlanServiceText(service),icon:amenityIcon(service.title,'gift'),
 }));
 return [
  ...meals.map(title=>({id:'meal-'+title,title,icon:'cafe',detail:undefined})),
  ...packageServices,
  ...includedRoomServices(rate.roomId).map(service=>({...service,id:service.icon,detail:undefined})),
 ];
}
export function includedRateDescriptions(rate:CatalogRate){
 return includedRateServices(rate).map(service=>service.detail||service.title);
}
export function roomQuote(state:Commerce,owner:string|null,rateId:string){
 const rate=catalogRateById.get(rateId);
 if(!state.draft||!rate||rate.hotelId!==state.draft.hotelId)throw Error('Тариф недоступен');
 return quoteDraft({...state,draft:{...state.draft,roomId:rate.roomId,rateId,services:[],usePoints:false}},owner);
}
function roomPlanThemes(draft:Draft){
 if(getPrototypeVariant()==='november')return prioritizeFamilyPlan([],draft.search.childrenAges.length);
 const current=travelPlanRate(draft.rateId);
 return prioritizeFamilyPlan(draft.travelPlanThemes??(current?[current.categoryId]:[]),draft.search.childrenAges.length);
}
export function roomOffers(state:Commerce,owner:string|null,filters:RoomFilters={...emptyRoomFilters,selection:activeRoomFilters(state)},now=Date.now()){
 const d=state.draft;if(!d)return [];
 const selected=filters.selection;
 const free=now<=Date.parse(cancellationDeadline(d.search));
 if(selected?.payments.length&&!selected.payments.some(value=>roomPaymentMethods.includes(value as typeof roomPaymentMethods[number])))return [];
 if(selected?.cancellations.length&&!selected.cancellations.includes(free?'free':'penalty'))return [];
 if(filters.payment!=='any'&&!roomPaymentMethods.includes(filters.payment))return [];
 const themes=roomPlanThemes(d);
 const includeOtherPlans=filters.includeOtherPlans&&themes.length>0&&getPrototypeVariant()!=='november';
 const acceptsChildren=!themes.length||!d.search.childrenAges.length||hotelFacets(d.hotelId)?.booking.includes('Можно с детьми');
 const priority=(roomId:string)=>{
  const plan=travelPlanForRoom(roomId);
  if(!plan)return themes.length+1;
  const index=themes.indexOf(plan.categoryId);
  if(index<0)return themes.length+2;
  return roomId===d.roomId?-1:index;
 };
 return (catalogRoomsByHotel.get(d.hotelId)||[]).filter(r=>{
  const plan=travelPlanForRoom(r.id);
  return (plan?includeOtherPlans||r.id===d.roomId||themes.includes(plan.categoryId):acceptsChildren)&&available(state,r.id,d.search)&&(filters.bed==='any'||roomBeds(r.id).some(bed=>bed===filters.bed||bed==='queen'&&filters.bed==='double'))&&(!selected?.beds.length||selected.beds.some(value=>matchesBedType(roomFacets(r.id)?.beds||[],value)))&&(!selected?.views.length||selected.views.includes(roomVisual(r.id).view));
 })
 .sort((a,b)=>priority(a.id)-priority(b.id))
 .map(room=>({room,rates:(catalogRatesByRoom.get(room.id)||[]).filter(rate=>canBookRate(state,owner,rate)&&(!selected?.meals.length||selected.meals.includes(mealLabel(rate.mealPlan))||selected.meals.includes('Собственная кухня')&&roomFacets(room.id)?.kitchen)&&(!filters.breakfast||rate.mealPlan==='breakfast')&&(!filters.freeCancellation||now<=Date.parse(cancellationDeadline(d.search))))
 .sort((a,b)=>Number(b.kind==='friendly_rate')-Number(a.kind==='friendly_rate')).map(rate=>({rate,quote:roomQuote(state,owner,rate.id)}))
 .filter(({rate,quote})=>!themes.length||rate.id===d.rateId||matchesSearchPrice(state,quote))})).filter(r=>r.rates.length);
}
export function groupedRoomOffers(state:Commerce,owner:string|null){
 const november=getPrototypeVariant()==='november';
 const themes=state.draft?roomPlanThemes(state.draft):[];
 const offers=roomOffers(state,owner,{...emptyRoomFilters,selection:activeRoomFilters(state),includeOtherPlans:true});
 if(november||!themes.length)return {matching:offers,other:[]};
 const matching:typeof offers=[],other:typeof offers=[];
 for(const {room,rates} of offers){
  const preferred:typeof rates=[],alternatives:typeof rates=[];
  for(const offer of rates){
   const category=travelPlanRate(offer.rate.id)?.categoryId;
   (category&&themes.includes(category)?preferred:alternatives).push(offer);
  }
  if(preferred.length)matching.push({room,rates:preferred});
  if(alternatives.length)other.push({room,rates:alternatives});
 }
 if(matching.length)return {matching,other};

 const regular:typeof offers=[],unmatched:typeof offers=[];
 for(const {room,rates} of other){
  const standard:typeof rates=[],packages:typeof rates=[];
  for(const offer of rates){
   (travelPlanRate(offer.rate.id)?packages:standard).push(offer);
  }
  if(standard.length)regular.push({room,rates:standard});
  if(packages.length)unmatched.push({room,rates:packages});
 }
 return {matching:regular,other:unmatched};
}
export function lowestHotelOffer(state:Commerce,owner:string|null){
 const draft=state.draft;
 if(!draft)return;
 const offers=roomOffers(state,owner,{...emptyRoomFilters,selection:activeRoomFilters(state),includeOtherPlans:true});
 const wallets=programWallets(state,owner,draft.hotelId);
 let best:({room:typeof offers[number]['room'];withPoints:Quote}&typeof offers[number]['rates'][number])|undefined;
 for(const {room,rates} of offers)for(const {rate,quote} of rates){
  const withPoints=calculatePayment({
   hotelId:draft.hotelId,lodgingMinor:quote.lodgingMinor,wallets,
   usePoints:true,hotelBenefitsAllowed:quote.hotelBenefitsAllowed,
  });
  if(!best||withPoints.cashDueMinor<best.withPoints.cashDueMinor||
     withPoints.cashDueMinor===best.withPoints.cashDueMinor&&quote.lodgingMinor<best.quote.lodgingMinor){
   best={room,rate,quote,withPoints};
  }
 }
 return best;
}
export function selectRoomRate(state:Commerce,owner:string|null,rateId:string):Commerce{
 const rate=catalogRateById.get(rateId),d=state.draft;
 if(!d||!rate||rate.hotelId!==d.hotelId||!available(state,rate.roomId,d.search))throw Error('Предложение недоступно. Проверьте даты и гостей');
 if(!canBookRate(state,owner,rate))throw Error(rate.kind==='friendly_rate'?'Friendly Rate доступен подтверждённым отельерам':'Закрытый тариф недоступен для вашего уровня');
 return {...state,draft:{...d,roomId:rate.roomId,rateId,services:d.services.filter(id=>!bookingServiceIncludedInRate(id,rateId))}};
}
export function updateRoomSearch(state:Commerce,owner:string|null,search:Search):Commerce{
 if(!state.draft)throw Error('Выберите отель');
 const next={...state,draft:{...state.draft,search,...trimGuests(state.draft,search)}};
 const offers=roomOffers(next,owner,{...emptyRoomFilters,includeOtherPlans:true});
 if(!offers.length)throw Error('Нет доступных номеров на эти даты или состав гостей');
 const current=offers.flatMap(o=>o.rates).find(o=>o.rate.id===state.draft!.rateId);
 return selectRoomRate(next,owner,current?.rate.id||offers[0].rates[0].rate.id);
}
