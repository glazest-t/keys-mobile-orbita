import {visibleBooking} from './bookingShare.ts';
import {normalizeQuery} from './filterSchema.ts';
import {hotelPreferenceFeatures} from './hotelPreferences.ts';
import {catalog,type Commerce} from './model.ts';
import type {discoveryOffers} from './offers.ts';
import {hotelVisual} from './presentation.ts';
import {hotelFacets} from './searchFacets.ts';

type Hotel=typeof catalog.hotels[number];
export function stayedHotelIds(commerce:Commerce,owner:string|null){
 if(!owner)return new Set<string>();
 const completed=commerce.bookings.filter(b=>b.owner===owner&&b.draft.bookingFor!=='other'&&
  b.operation.status==='confirmed'&&b.stay?.status==='checked_out'&&visibleBooking(commerce,owner,b));
 return new Set(completed.map(b=>b.draft.hotelId));
}

/** Keep the Sochi demo badge local to the visible results, separate from booking history. */
export function resultStayIds(commerce:Commerce,owner:string|null,shown:ReturnType<typeof discoveryOffers>){
 const stayed=stayedHotelIds(commerce,owner);
 if(normalizeQuery(commerce.search.city)!=='сочи'||!shown.length||shown.some(({h})=>stayed.has(h.id)))return stayed;
 const eligible=new Set(shown.filter(({h})=>h.city==='Сочи').map(({h})=>h.id));
 // Use catalogue order so changing the sort doesn't move the badge to a different hotel.
 const example=eligible.has('lighthouse-sochi')?'lighthouse-sochi':catalog.hotels.find(h=>eligible.has(h.id))?.id;
 if(example)stayed.add(example);
 return stayed;
}

// Only distinctive shared features belong in the explanation. Everyday amenities
// such as Wi-Fi and air conditioning would match most of the catalogue.
const familiarFeatures=[
 ['Спа','Спа в отеле'],
 ['Завтрак','Завтраки в отеле'],
 ['Дизайн','Стильные номера'],
 ['У моря','Море рядом'],
 ['Бассейн','Свой бассейн'],
 ['Тихое место','Тихое место'],
 ['В центре','В самом центре'],
 ['В горах','Отдых в горах'],
 ['С детьми','Отдых с детьми'],
 ['На природе','Ближе к природе'],
 ['Можно с питомцем','Можно с питомцем'],
 ['Ресторан','Свой ресторан'],
 ['Сауна','Сауна в отеле'],
 ['Вид из окна','Красивый вид из окна'],
 ['Парк рядом','Парк рядом'],
 ['Кухня','Своя кухня'],
 ['Историческое здание','Здание с историей'],
 ['Рядом с достопримечательностями','Достопримечательности рядом'],
] as const;

export type FamiliarFeature=typeof familiarFeatures[number][0];
type FamiliarMatch={offer:ReturnType<typeof discoveryOffers>[number];feature:FamiliarFeature;title:string;source:Hotel;priority:number;sourceFeatures:ReadonlySet<string>;features:ReadonlySet<string>};

export function familiarStayOffers(commerce:Commerce,owner:string|null,offers:ReturnType<typeof discoveryOffers>,excluded:ReadonlySet<string>){
 if(!owner)return [];
 const bookings=commerce.bookings.filter(b=>b.owner===owner&&b.draft.bookingFor!=='other'&&
  b.operation.status==='confirmed'&&visibleBooking(commerce,owner,b))
  .sort((a,b)=>Number(b.stay?.status==='checked_out')-Number(a.stay?.status==='checked_out')||b.createdAt.localeCompare(a.createdAt));
 const bookedIds=new Set(bookings.map(b=>b.draft.hotelId));
 if(!bookedIds.size)return [];
 const sources=[...bookedIds].flatMap(id=>{
  const hotel=catalog.hotels.find(h=>h.id===id);
  return hotel?[{hotel,features:new Set(hotelPreferenceFeatures(id))}]:[];
 });
 const candidates=offers.filter(({h})=>!bookedIds.has(h.id)&&!excluded.has(h.id)&&
  ['Гостиница','Апарт-отель','Гостевой дом','Санаторий'].includes(hotelFacets(h.id)?.type??'')).map(offer=>({
  offer,features:new Set(hotelPreferenceFeatures(offer.h.id)),rating:hotelVisual(offer.h.id).rating,
 }));
 const matches:FamiliarMatch[]=[];
 for(const [feature,label] of familiarFeatures){
  const source=sources.find(s=>s.features.has(feature));
  if(!source)continue;
  for(const candidate of candidates){
   if(!candidate.features.has(feature))continue;
   const {offer,features,rating}=candidate;
   const combined=feature==='Спа'&&source.features.has('Бассейн')&&features.has('Бассейн');
   const breakfast=feature==='Завтрак'&&features.has('Гастро')&&source.features.has('Гастро');
   const title=combined?'Спа и бассейн':breakfast?'Вкусные завтраки':label;
   const priority=rating+Number(offer.h.city!==source.hotel.city)+Number(combined||breakfast);
   matches.push({offer,feature,title,source:source.hotel,priority,sourceFeatures:source.features,features});
  }
 }
 // Show a different past booking first when several can explain the recommendations.
 const shownSources=new Set<string>();
 const cities=new Set<string>();
 const picked=new Set<string>();
 const shownFeatures=new Set<string>();
 const result=[];
 const score=(m:FamiliarMatch)=>m.priority+Number(!cities.has(m.offer.h.city))*2+
  Number(!shownFeatures.has(m.feature))*5+Number(!shownSources.has(m.source.id))*10;
 while(result.length<8){
  let best:FamiliarMatch|undefined;
  for(const match of matches){
   if(!picked.has(match.offer.h.id)&&(!best||score(match)>score(best)))best=match;
  }
  if(!best)break;
  const {sourceFeatures,features,feature,title,source}=best;
  const shared=familiarFeatures.map(([key])=>key).filter(key=>sourceFeatures.has(key)&&features.has(key));
  result.push({...best.offer,match:{feature,title,source,shared}});
  shownSources.add(source.id);
  picked.add(best.offer.h.id);
  cities.add(best.offer.h.city);
  shownFeatures.add(best.feature);
 }
 return result;
}

export function familiarStayContext(offers:ReturnType<typeof familiarStayOffers>){
 const sources=[...new Map(offers.map(({match})=>[match.source.id,match.source])).values()];
 const sourceFeatures=sources.map(h=>hotelPreferenceFeatures(h.id));
 const shared=offers.flatMap(({match})=>match.shared);
 // A group summary must apply to every booking it names.
 const features=new Set(shared.filter(key=>sourceFeatures.every(keys=>keys.includes(key))));
 return {sources,features};
}
