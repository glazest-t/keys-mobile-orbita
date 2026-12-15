import {visibleBooking} from './bookingShare.ts';
import {normalizeQuery} from './filterSchema.ts';
import {basicHotelPreferences,hotelPreferenceFeatures} from './hotelPreferences.ts';
import {catalog,type Commerce} from './model.ts';
import type {discoveryOffers} from './offers.ts';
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
