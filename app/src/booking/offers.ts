import {resortMode} from './sanatoriumSearch.ts';
import {resortFreeCancellation} from './bookingCancellation.ts';
import {isResort} from './sanatorium.ts';
import {calculateBookingQuote,type BookingQuote} from '../../../prototype/domain/booking.mjs';
import {getPrototypeVariant} from '../prototypeVariant.ts';
import {swipePreferenceScore,travelStyleMatch} from './swipePreferences.ts';
import {promotionBasisPoints} from './promotions.ts';
import {isEarlyOfferCheckIn,isNearOfferCheckIn,minimumLongStayNights,specialOffers} from './specialOffers.ts';
import {type Commerce,catalog,searchHotels,pricedBookingRates,cancellationDeadline,nights} from './model.ts';
import {catalogRateById,travelPlanRate} from './travelPlanCatalog.ts';
import {hotelVisual} from './presentation.ts';
import {hotelFacets} from './searchFacets.ts';
import {tripIdeaHotel} from './tripIdeaCatalog.ts';
import {tripIdeaCollection} from './tripIdeas.ts';
import {featuredCityHotels} from './cityHotelProfiles.ts';
import {filterGroups,normalizeQuery,normalizeFilters,groupValues,priceRange,matchesSearchPrice,priceError,sortKey,compareNumber,updateSearchOptions,bonusFilterGroup,normalizeSpecialOfferCollection,selectedSpecialOffers} from './filterSchema.ts';

export function publicNightlyPricesByCity(){
 const cities=new Map(catalog.hotels.filter(hotel=>!hotel.styleExample&&!tripIdeaHotel(hotel.id)).map(hotel=>[hotel.id,hotel.city]));
 const rooms=new Set(catalog.availability.filter(slot=>slot.remaining>0).map(slot=>slot.roomId));
 const prices=new Map<string,number>();
 for(const rate of catalog.rates){
  const city=cities.get(rate.hotelId);
  if(!city||rate.kind!=='standard'||rate.nightlyMinor<=0||!rooms.has(rate.roomId)||travelPlanRate(rate.id))continue;
  const {lodgingMinor}=calculateBookingQuote({
   hotelId:rate.hotelId,nights:1,rate,hotelierStatus:'none',hotelDiscountBasisPoints:promotionBasisPoints(rate.hotelId),
   wallets:{hotelId:rate.hotelId,keysPoints:0,hotelPoints:0},usePoints:false,
  });
  prices.set(city,Math.min(prices.get(city)??Infinity,lodgingMinor));
 }
 return prices;
}

export function appliedOfferFilters(commerce:Commerce){
 const filters=normalizeFilters(commerce.searchFilters);
 return getPrototypeVariant()==='november'?filters.filter(v=>!v.startsWith('Сеть отеля: ')):filters;
}
export function matchesHotelFilter(commerce:Commerce,id:string,group:string,value:string,rateId?:string):boolean|undefined{
 const h=hotelFacets(id),visual=hotelVisual(id);
 const plan=travelPlanRate(rateId);
 if(group==='Тип размещения')return h?.type===value;
 if(group==='Звездность отеля')return visual.stars===(value==='Без звёзд'?0:Number(value[0]));
 if(group==='Сеть отеля')return h?.network===value;
 if(group===bonusFilterGroup){
  const offer=specialOffers.find(offer=>offer.title===value);
  if(offer)return promotionBasisPoints(id)>=1000&&(!rateId||catalogRateById.get(rateId)?.kind!=='friendly_rate')&&
   (offer.id!=='special-long-stay'||nights(commerce.search)>=minimumLongStayNights)&&
   (offer.id!=='special-near-dates'||isNearOfferCheckIn(commerce.search.checkIn))&&
   (offer.id!=='special-early-booking'||isEarlyOfferCheckIn(commerce.search.checkIn));
  return value==='Горячие скидки'?promotionBasisPoints(id)>=1000:(h?.bonuses.includes(value)??false);
 }
 if(group==='Возможности бронирования')return !!h?.booking.includes(value)||value==='Можно с детьми'&&!!plan?.party.maxChildren;
 if(group==='Парковка')return (h?.parking.includes(value)??false);
 if(group==='Общие удобства')return !!h?.amenities.includes(value)||value==='Детская комната'&&!!plan?.includedServiceIds.includes('kids-room');
 if(group==='Оплата')return value==='Бесплатная отмена'?(isResort(id)?resortFreeCancellation(id,commerce.search.checkIn):Date.now()<=Date.parse(cancellationDeadline(commerce.search))):(h?.payment.includes(value)??false);
 if(!group)return value==='У моря'?(visual.styles.includes(value)||visual.distance.includes('моря')):value==='В центре'?visual.distance.includes('центре'):visual.styles.includes(value)||visual.amenities.includes(value);
 // Room and meal groups are matched together on an available room/rate in searchHotels.
 return undefined;
}
export function appliedSpecialOffers(commerce:Commerce,hotelId:string,quote:BookingQuote){
 if(quote.hotelDiscountMinor<=0)return [];
 const options=normalizeSpecialOfferCollection(commerce);
 return selectedSpecialOffers(options.searchFilters||[])
  .filter(offer=>matchesHotelFilter(options,hotelId,bonusFilterGroup,offer.title,quote.rateId));
}
export function searchPlanThemes(commerce:Commerce,owner:string|null){
 if(getPrototypeVariant()==='november')return [];
 const options=normalizeSpecialOfferCollection(commerce);
 return options.collection==='friendly'||options.collection==='discount'||tripIdeaCollection(options.collection)||selectedSpecialOffers(options.searchFilters||[]).length?[]:commerce.swipePreferences?.[owner||'guest']?.themes||[];
}
export function discoveryOffers(commerce:Commerce,owner:string|null,{rankByStyle=false}:{rankByStyle?:boolean}={}){
 commerce=normalizeSpecialOfferCollection(commerce);
 const november=getPrototypeVariant()==='november';
 if(november)commerce={...commerce,searchDistrict:undefined,searchFilters:commerce.searchFilters?.filter(f=>!f.startsWith('Сеть отеля: '))};
 const filters=appliedOfferFilters(commerce),range=priceRange(commerce),sort=sortKey(commerce.searchSort);
 const featuredOffers=selectedSpecialOffers(filters);
 const tripIdea=tripIdeaCollection(commerce.collection);
 const discounted=commerce.collection==='discount';
 const sortByDiscount=featuredOffers.some(offer=>offer.id==='special-discount')&&groupValues(filters,bonusFilterGroup).length===1;
 if(priceError(range))return [];
 const useSavedStyle=!november&&rankByStyle;
 const themes=useSavedStyle?searchPlanThemes(commerce,owner):[];
 const includeStyleExamples=useSavedStyle&&!!commerce.swipePreferences?.[owner||'guest']?.themes.length;
 const hotels=searchHotels(commerce,{includeStyleExamples,themes}).flatMap(h=>{
  const visual=hotelVisual(h.id),district=commerce.searchDistrict;
  if(visual.rating<(commerce.minRating||0)||district&&district.city===commerce.search.city&&hotelFacets(h.id)?.district!==district.name)return [];
  if(!filters.filter(f=>!f.includes(': ')).every(f=>matchesHotelFilter(commerce,h.id,'',f)))return [];
  const options={themes,fromSearch:true};
  const candidates=pricedBookingRates(commerce,h.id,owner,options);
  for(const {rate,q} of candidates){
   const complies=filterGroups.every(group=>{
    const values=groupValues(filters,group.name),matches=(value:string)=>matchesHotelFilter(commerce,h.id,group.name,value,rate.id)!==false;
    return !values.length||(group.mode==='or'?values.some(matches):values.every(matches));
   });
   if(!complies)continue;
   if(discounted&&!(promotionBasisPoints(h.id)>=1000&&q.hotelDiscountMinor>0)||commerce.collection==='friendly'&&rate.kind!=='friendly_rate')continue;
   if(matchesSearchPrice(commerce,q,range))return [{h,q}];
   // In a regular search the price filter applies to the hotel's lowest offer.
   if(!themes.length&&!commerce.search.childrenAges.length)break;
  }
  return [];
 });
 const recommendCity=sort==='recommended'&&!commerce.collection;
 const featuredId=recommendCity?featuredCityHotels.get(normalizeQuery(commerce.search.city)):undefined;
 const styleMatches=recommendCity&&themes.length&&(!filterCount(commerce)||hotels.some(({q})=>travelPlanRate(q.rateId)))
  ?new Map(hotels.map(({h})=>[h.id,travelStyleMatch(h.id,themes).percent])):null;
 const preferPrograms=sort==='recommended'&&resortMode(filters);
 hotels.sort((a,b)=>{
  if(featuredId&&(a.h.id===featuredId||b.h.id===featuredId))return Number(b.h.id===featuredId)-Number(a.h.id===featuredId);
  if(styleMatches)return Number(!!travelPlanRate(b.q.rateId))-Number(!!travelPlanRate(a.q.rateId))||compareNumber(styleMatches.get(a.h.id),styleMatches.get(b.h.id),true);
  if(preferPrograms&&a.h.pricing!==b.h.pricing)return Number(b.h.pricing==='perGuest')-Number(a.h.pricing==='perGuest');
  const av=hotelVisual(a.h.id),bv=hotelVisual(b.h.id);
  if(sort==='price'||sort==='price-desc'||sort==='recommended'&&tripIdea)return compareNumber(a.q.lodgingMinor,b.q.lodgingMinor,sort==='price-desc');
  if(sort==='stars-asc'||sort==='stars-desc')return compareNumber(av.stars<0?NaN:av.stars,bv.stars<0?NaN:bv.stars,sort==='stars-desc');
  if(sort==='reviews-desc')return compareNumber(av.rating,bv.rating,true)||compareNumber(av.reviews,bv.reviews,true);
  if(sortByDiscount)return promotionBasisPoints(b.h.id)-promotionBasisPoints(a.h.id);
  return !november&&sort==='recommended'&&owner?swipePreferenceScore(commerce,owner,b.h.id)-swipePreferenceScore(commerce,owner,a.h.id):0;
 });
 return hotels;
}
export function districtsFor(commerce:Commerce,owner:string|null=null){
 const hasStyle=!!commerce.swipePreferences?.[owner||'guest']?.themes.length;
 return [...new Set(catalog.hotels.filter(h=>h.city===commerce.search.city&&(!h.styleExample||hasStyle)).map(h=>hotelFacets(h.id)?.district).filter((v):v is string=>!!v))].sort((a,b)=>a.localeCompare(b,'ru'));}
// Retained for old consumers; the filter editor validates reversed input instead of silently swapping it.
export function normalizePriceRange(min:number|null,max:number|null){const clean=(v:number|null)=>v===null||!Number.isFinite(v)?null:Math.max(0,Math.round(v));let a=clean(min),b=clean(max);if(a!==null&&b!==null&&a>b)[a,b]=[b,a];return {min:a,max:b};}
export function clearFilters(s:Commerce):Commerce{return updateSearchOptions(s,{searchFilters:[],priceRangeMinor:undefined,priceMode:'stay',searchDistrict:undefined,minRating:0,maxNightly:null,collection:undefined});}
export function filterCount(s:Commerce){if(getPrototypeVariant()==='november')s={...s,searchDistrict:undefined,searchFilters:s.searchFilters?.filter(f=>!f.startsWith('Сеть отеля: '))};const r=priceRange(s);return normalizeFilters(s.searchFilters).length+(s.minRating?1:0)+(r.min!==null||r.max!==null?1:0)+(s.searchDistrict?.city===s.search.city?1:0);}
