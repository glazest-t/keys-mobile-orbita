import {visibleBooking} from './bookingShare.ts';
import {normalizeQuery} from './filterSchema.ts';
import {basicHotelPreferences,hotelPreferenceFeatures} from './hotelPreferences.ts';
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

function hotelProfile(hotel:Hotel){
 const basic=basicHotelPreferences(hotel.id);
 const features=new Set(hotelPreferenceFeatures(hotel.id).filter(feature=>!basic.includes(feature)));
 return {city:hotel.city,type:hotelFacets(hotel.id)?.type,features};
}

function similarity(a:ReturnType<typeof hotelProfile>,b:ReturnType<typeof hotelProfile>){
 const shared=[...a.features].filter(feature=>b.features.has(feature)).length;
 if(!shared)return 0;
 const featureOverlap=shared/(a.features.size+b.features.size-shared);
 return featureOverlap+Number(a.city===b.city)*0.1+Number(!!a.type&&a.type===b.type)*0.1;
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

type FamiliarMatch={offer:ReturnType<typeof discoveryOffers>[number];feature:string;title:string;source:Hotel;priority:number};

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
   matches.push({offer,feature,title,source:source.hotel,priority});
  }
 }
 // Prioritize a variety of familiar experiences and destinations in the first few cards.
 const cities=new Set<string>();
 const picked=new Set<string>();
 const shownFeatures=new Set<string>();
 const result=[];
 const score=(m:FamiliarMatch)=>m.priority+Number(!cities.has(m.offer.h.city))*2+Number(!shownFeatures.has(m.feature))*5;
 while(result.length<8){
  let best:FamiliarMatch|undefined;
  for(const match of matches){
   if(!picked.has(match.offer.h.id)&&(!best||score(match)>score(best)))best=match;
  }
  if(!best)break;
  result.push({...best.offer,match:{feature:best.feature,title:best.title,source:best.source}});
  picked.add(best.offer.h.id);
  cities.add(best.offer.h.city);
  shownFeatures.add(best.feature);
 }
 return result;
}

export function similarStayOffers(commerce:Commerce,owner:string|null,offers:ReturnType<typeof discoveryOffers>,featuredIds:ReadonlySet<string>){
 if(!owner)return [];
 const stayedIds=stayedHotelIds(commerce,owner);
 if(!stayedIds.size)return [];
 const pastHotels=catalog.hotels.filter(h=>stayedIds.has(h.id)).map(hotelProfile);
 if(!pastHotels.length)return [];
 return offers.filter(({h})=>!stayedIds.has(h.id)&&!featuredIds.has(h.id)).map(offer=>{
  const profile=hotelProfile(offer.h);
  const score=Math.max(...pastHotels.map(pastHotel=>similarity(profile,pastHotel)));
  return {offer,score};
 }).filter(({score})=>score>0).sort((a,b)=>b.score-a.score).slice(0,8).map(({offer})=>offer);
}
