import {bookingDay} from './bookingDay.ts';
import {searchOptions,normalizeQuery,normalizeSpecialOfferCollection,recentSearchQuery,type RecentSearch} from './filterSchema.ts';
import {isProgramFilter,resortMode,resortType} from './sanatoriumSearch.ts';
import {hotelFacets} from './searchFacets.ts';
import {catalog,nights,searchHotels,searchError,type Commerce,type Search} from './model.ts';
import {minimumEarlyBookingDays,minimumLongStayNights,specialOffer} from './specialOffers.ts';
import {tripIdeaCollection,tripIdeaSearch} from './tripIdeas.ts';
import {tripIdeaHotel,tripIdeaInventory} from './tripIdeaCatalog.ts';

const searchDayLabel=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'});

export function compactDates({checkIn,checkOut}:Pick<Search,'checkIn'|'checkOut'>){
 const start=new Date(checkIn+'T12:00:00Z'),end=new Date(checkOut+'T12:00:00Z');
 if(!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime()))return 'Указать даты';
 const label=(date:Date)=>searchDayLabel.format(date).replace(/\.$/,'');
 return checkIn.slice(0,7)===checkOut.slice(0,7)
  ?`${start.getUTCDate()}–${label(end)}`
  :`${label(start)} — ${label(end)}`;
}

export const popularCities=['Сочи','Москва','Санкт-Петербург','Казань','Калининград','Алтай'];
const catalogCities=[...new Set([...popularCities,...catalog.hotels.map(hotel=>hotel.city)])];
// A fresh home query must not inherit a hidden sanatorium selection.
// Opening a recent query explicitly restores its own snapshot in rememberSearch.
export function homeSearchState(state:Commerce):Commerce{
 const searchFilters=resortMode(state.searchFilters)
  ?state.searchFilters?.filter(v=>v!==resortType&&!isProgramFilter(v))
  :state.searchFilters;
 return {...state,collection:undefined,searchFilters};
}
export function rememberSearch(state:Commerce,value:RecentSearch):Commerce{
 const {filtersSnapshot}=value;
 const search=recentSearchQuery(value);
 const restored=normalizeSpecialOfferCollection(filtersSnapshot?{...state,...structuredClone(filtersSnapshot)}:state);
 const next={...restored,search:structuredClone(search),searchDistrict:restored.searchDistrict?.city===search.city?restored.searchDistrict:undefined};
 const entry={...structuredClone(search),filtersSnapshot:searchOptions(next)};
 const historyKey=(s:RecentSearch)=>JSON.stringify([recentSearchQuery(s),resortMode(s.filtersSnapshot?.searchFilters)]);
 const key=historyKey(entry);
 return {...next,recentSearches:[entry,...(state.recentSearches||[]).filter(s=>historyKey(s)!==key)].slice(0,6)};
}
export const anyCity='Любой город';
export function destinationSuggestions(query:string,state:Commerce,inResults=false){
 const q=normalizeQuery(query);
 if(!q&&!inResults)return [];
 if(resortMode(state.searchFilters)){
  const resorts=catalog.hotels.filter(h=>hotelFacets(h.id)?.type==='Санаторий');
  const cities=[anyCity,...new Set(resorts.map(h=>h.city))].filter(city=>normalizeQuery(city).includes(q));
  return [...cities.map(city=>({id:city,title:city,city,hotelId:undefined as string|undefined,subtitle:''})),
   ...resorts.filter(h=>normalizeQuery(h.name+' '+h.city).includes(q)).map(h=>({id:h.id,title:h.name,city:h.city,hotelId:undefined as string|undefined,subtitle:h.city}))];
 }
 const ideaId=tripIdeaCollection(state.collection)?.id;
 const collection=inResults&&ideaId?tripIdeaInventory.hotels.filter(h=>tripIdeaHotel(h.id)?.ideaId===ideaId):null;
 // On focus show the collection's own destinations. A typed city can also be outside it.
 const destinations=q?catalogCities:collection?[...new Set(collection.map(h=>h.city))]:popularCities;
 const cities=destinations.filter(city=>normalizeQuery(city).includes(q)).map(city=>{
  const subtitle=collection?collection.some(h=>h.city===city)?'Город в подборке':'В подборке нет отелей':q?cityCount(city):'';
  return {id:city,title:city,city,hotelId:undefined as string|undefined,subtitle};
 });
 if(inResults&&(!q||q===normalizeQuery(anyCity)))cities.unshift({id:anyCity,title:anyCity,city:anyCity,hotelId:undefined,subtitle:''});
 if(!q&&!collection)return cities;
 const matches=catalog.hotels.filter(h=>tripIdeaHotel(h.id)?.ideaId===ideaId&&normalizeQuery([h.name,h.city,hotelFacets(h.id)?.district].join(' ')).includes(q));
 if(!matches.length)return cities;
 // Resolve availability once for the entire suggestion list, including hotels selected by name.
 const available=state.search.checkIn&&state.search.checkOut
  ?new Set(searchHotels({...state,search:{...state.search,city:anyCity}},{includeStyleExamples:true}).map(h=>h.id))
  :null;
 const hotels=matches.map(h=>({id:h.id,title:h.name,city:h.city,hotelId:h.id,
  subtitle:`${hotelFacets(h.id)?.type||'Отель'} · ${h.city}${available&&!available.has(h.id)?' · нет мест на эти даты':''}`}));
 return [...cities,...hotels];
}
function dateAfter(date:string,days:number){
 return new Date(Date.parse(date)+days*86400000).toISOString().slice(0,10);
}
export function collectionSearch(search:Search,kind:string,today?:string):Search{
 const idea=tripIdeaCollection(kind);
 if(idea)return tripIdeaSearch(idea,today?new Date(today+'T12:00:00Z'):undefined);
 today??=bookingDay();
 const offer=specialOffer(kind);
 if(offer){
  const validDates=Number.isFinite(Date.parse(search.checkIn))&&search.checkIn>=today&&nights(search)>=1&&nights(search)<=30;
  const arrival=validDates?search.checkIn:today;
  const duration=validDates?nights(search):2;
  const checkIn=offer.id==='special-near-dates'?today:offer.id==='special-early-booking'?dateAfter(today,minimumEarlyBookingDays):arrival;
  const stay=offer.id==='special-near-dates'?2:offer.id==='special-long-stay'?Math.max(minimumLongStayNights,duration):duration;
  return {...search,city:anyCity,checkIn,checkOut:dateAfter(checkIn,stay)};
 }
 if(kind==='weekend')return {...search,checkOut:dateAfter(search.checkIn,2)};
 return kind==='anywhere'?{...search,city:anyCity}:search;
}
export function validDateRange(search:Search){return searchError({...search,city:search.city||'Город'});}

function cityCount(city:string){const count=catalog.hotels.filter(h=>h.city===city&&!tripIdeaHotel(h.id)).length;return count?`Город · ${count} ${count===1?'отель':count<5?'отеля':'отелей'}`:'Город';}

export function guestCountLabel(s:Search){const n=s.adults+s.childrenAges.length;return `${n} ${n===1?"гость":n<5?"гостя":"гостей"}`;}

export function tripFeaturesLabel(s:Search){return [s.withPet&&'с питомцем',s.businessTrip&&'командировка',s.byCar&&'на машине'].filter(Boolean).join(', ');}
