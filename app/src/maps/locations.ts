import {cityHotelProfile} from '../booking/cityHotelProfiles.ts';
import locations from '../../../spec/map-locations.json' with {type:'json'};
import resortLocations from '../../../spec/resort-locations.json' with {type:'json'};
import catalogue from '../../../spec/demo-data.json' with {type:'json'};
import facets from '../../../spec/search-facets.json' with {type:'json'};
import {tripIdeaHotel} from '../booking/tripIdeaCatalog.ts';
export type Coordinates = [number, number];
export type Location = {coordinates:number[];source:string;sourceName:string;address:string;fullAddress?:string;checkedAt:string;demo?:false};
const mappedHotels:Record<string,Location>={...locations,...resortLocations};
export const hotelLocation = (id:string) => mappedHotels[id];
// Fictional catalogue entries can appear on the search map without becoming routable addresses.
export function hotelSearchCoordinates(id:string){
 return hotelLocation(id)?.coordinates??tripIdeaHotel(id)?.hotel.demoMapCoordinates??catalogue.hotels.find(hotel=>hotel.id===id)?.demoMapCoordinates;
}
export function hotelAddress(id:string,city:string){
 const location=hotelLocation(id);
 if(!location)return undefined;
 return location.fullAddress||(city&&location.address.includes(city)?location.address:[city,location.address].filter(Boolean).join(', '));
}
const cityCenters:Record<string,Coordinates> = {
 'Москва':[37.6178,55.7558],
 'Санкт-Петербург':[30.3158,59.939],
 'Сочи':[39.7231,43.5855],
 'Казань':[49.1064,55.7961],
 'Калининград':[20.5101,54.7104],
 'Нижний Новгород':[44.0027,56.3269],
 'Екатеринбург':[60.6057,56.8389],
 'Владивосток':[131.8855,43.1155],
 'Алтай':[85.8483,51.79],
};
export const cityCenter = (city:string):Coordinates => cityCenters[city] || cityCenters['Москва'];

export function hotelDistanceToCityCenterMeters(id:string,city:string){
 const coordinates=hotelSearchCoordinates(id),center=cityCenters[city];
 if(!coordinates||!center||city==='Алтай')return undefined;
 const radians=Math.PI/180;
 const [longitude,latitude]=coordinates;
 const [centerLongitude,centerLatitude]=center;
 const latitudeDelta=(latitude-centerLatitude)*radians;
 const longitudeDelta=(longitude-centerLongitude)*radians;
 const a=Math.sin(latitudeDelta/2)**2+
  Math.cos(latitude*radians)*Math.cos(centerLatitude*radians)*Math.sin(longitudeDelta/2)**2;
 return 2*6_371_000*Math.asin(Math.min(1,Math.sqrt(a)));
}

const demoStreets=['Тенистая аллея','Курортный проезд','Садовая аллея'];
const visualLocations=facets.visuals as Record<string,{distance:string}>;

// Detail previews use sample points. Route providers and booking documents still use hotelLocation.
export function hotelDetailLocation(id:string):Location|{coordinates:number[];address:string;demo:true}|undefined{
 const location=hotelLocation(id);
 if(location)return location;
 const hotel=tripIdeaHotel(id)?.hotel??catalogue.hotels.find(entry=>entry.id===id);
 if(!hotel)return;
 const seed=[...id].reduce((value,character)=>(Math.imul(31,value)+character.charCodeAt(0))>>>0,0);
 const distance=Number(visualLocations[id]?.distance.match(/^([\d,]+) км/)?.[1].replace(',','.'));
 let center=cityCenter(hotel.city);
 if(hotel.city==='Сочи'&&distance>=18)center=distance>=35?[40.265,43.679]:[39.935,43.441];
 const coordinates=hotel.demoMapCoordinates??[center[0]+(seed%31-15)*.0009,center[1]+(Math.floor(seed/31)%29-14)*.0006];
 const profile=cityHotelProfile(id);
 const address=profile?hotel.city+', '+profile.visual.address:`${hotel.city}, ${demoStreets[seed%demoStreets.length]}, ${seed%38+1}`;
 return {coordinates,address,demo:true};
}
export function locationBounds(points:number[][]){
 if(!points.length)return null;
 return {southWest:[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1]))],northEast:[Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))]};
}
export function twoGisPlaceUrl(id:string){
 const place=hotelLocation(id);
 if(!place)return;
 return place.source.startsWith('https://2gis.ru/')?place.source:`https://2gis.ru/geo/${place.coordinates.join(',')}`;
}
