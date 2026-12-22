import {extraRoom,extraResort} from './resortCatalog.ts';
import {resortMatches} from './sanatoriumSearch.ts';
import {isResort,sourceId,sourceVisual,sourceFacets,sourceRoomFacets} from './sanatorium.ts';
import {importedRoom} from './importedHotels.ts';
import data from '../../../spec/search-facets.json' with {type:'json'};
import {groupValues,counterValue,normalizeQuery,minimumRoomArea,queenBedLabel} from './filterSchema.ts';
import {demoRoomDetails} from './travelPlanCatalog.ts';
import {tripIdeaHotel} from './tripIdeaCatalog.ts';
import type {Commerce} from './model.ts';
type HotelFacets={type:string;district:string;network:string;bonuses:string[];amenities:string[];booking:string[];parking:string[];payment:string[]};
type RoomFacets={beds:string[];bedrooms:number;bedCount:number;bathrooms:number;amenities:string[];kitchen:boolean;area?:number};
type HotelSearchSource={url:string;image:string;capturedAt:string;checkIn:string;checkOut:string};
export const hotelFacets=(id:string):HotelFacets|undefined=>id===sourceId?sourceFacets:extraResort(id)?.facets??tripIdeaHotel(id)?.facets??(data.hotels as Record<string,HotelFacets>)[id];
export function roomFacets(id:string):RoomFacets{
 const room=extraRoom(id);
 if(room)return {beds:room.beds,bedrooms:1,bedCount:room.beds.includes('Две односпальные')?2:room.beds.length,bathrooms:1,area:room.area,kitchen:false,amenities:['Wi-Fi','Ванная комната в номере','Телевизор']};
 if(id.startsWith('istochnik-'))return sourceRoomFacets(id);
 const demo=demoRoomDetails(id);
 if(!demo)return (data.rooms as Record<string,RoomFacets>)[id];
 const equipment=demo.equipment.join(' ').toLowerCase();
 const beds=[
  ...(equipment.includes('queen size')?[queenBedLabel]:/двуспальн.*кроват|king size/u.test(equipment)?['Одна двуспальная']:[]),
  ...(/две односпаль/u.test(equipment)?['Две односпальные']:[]),
  ...(/диван.*кров/u.test(equipment)?['Диван-кровать']:[]),
 ];
 const bedCount=equipment.includes('три двуспальные')?5:equipment.includes(' или ')||equipment.includes(' / ')?1:
  Math.max(1,(beds.includes('Две односпальные')?2:0)+(beds.includes('Одна двуспальная')||beds.includes(queenBedLabel)?1:0)+(beds.includes('Диван-кровать')?1:0)+(equipment.includes('кресло-кровать')?1:0));
 return {beds,bedrooms:demo.bedrooms??(demo.title.includes('тремя спальнями')?3:demo.title.includes('двумя спальнями')?2:1),bedCount,bathrooms:1,
  kitchen:/кухн/u.test(equipment),amenities:[...demo.equipment.map(label=>label==='Ванная комната'?'Ванная комната в номере':label==='Мини-холодильник'?'Холодильник':label),...(!equipment.includes('ванная комната')?['Ванная комната в номере']:[])],area:demo.areaSquareMeters};
}
export const addedVisuals=data.visuals;
export const hotelSearchSource=(id:string)=>{
 const resort=extraResort(id);
 if(resort)return {url:resort.url+'?date=2026-12-22&nights=3&adults=2&children-age=',image:resort.visual.photos[0],capturedAt:'2026-12-22',checkIn:'2026-12-22',checkOut:'2026-12-25'};
 return id===sourceId?{
 url:'https://istochnikspa.ru/zheleznovodsk/booking/?date=2026-12-22&nights=7&adults=2&hotel_id=23199',
 image:sourceVisual.photos[0],capturedAt:'2026-12-22',checkIn:'2026-12-22',checkOut:'2026-12-29',
}:(addedVisuals as Record<string,{searchSource?:HotelSearchSource}>)[id]?.searchSource;};
export const hotelReviewProvider=(id:string)=>id===sourceId||extraResort(id)?'Яндекс Путешествия':hotelSearchSource(id)?'Ozon Travel':undefined;
export const mealLabels:Record<string,string>={none:'Без питания',breakfast:'Завтрак включён',half_board:'Завтрак и ужин включены',full_board:'Полный пансион',all_inclusive:'Всё включено'};
export const mealLabel=(meal:string)=>mealLabels[meal]||'Без питания';
export const mealIncludesBreakfast=(meal:string)=>meal!=='none'&&!!mealLabels[meal];
export function roomArea(id:string){const imported=importedRoom(id);if(imported)return imported.area;const f=roomFacets(id);if(!f||!f.bedrooms)return 0;return f.area??(id.startsWith('kazan-')?f.bedrooms*24:id==='sea-suite'?65:id==='forest-family'?48:32);}
export function matchesBedType(available:readonly string[],selected:string){
 return available.includes(selected)||(selected==='Одна двуспальная'&&available.includes(queenBedLabel));
}
export function matchesRoom(state:Commerce,roomId:string){const f=roomFacets(roomId);if(!f)return false;const filters=state.searchFilters||[],beds=groupValues(filters,'Выбор кровати');return (!beds.length||beds.some(v=>matchesBedType(f.beds,v)))&&roomArea(roomId)>=minimumRoomArea(filters)&&groupValues(filters,'Комнаты').every(v=>v==='2 спальни и больше'?f.bedrooms>=2:v==='Своя ванная'?f.amenities.includes('Ванная комната в номере'):v==='Две ванные и больше'?f.bathrooms>=2:false)&&groupValues(filters,'Удобства в номере').every(v=>f.amenities.includes(v))&&f.bedrooms>=counterValue(filters,'Спальни')&&f.bedCount>=counterValue(filters,'Кровати')&&f.bathrooms>=counterValue(filters,'Ванные комнаты');}
export function matchesRate(state:Commerce,rate:{mealPlan:string;roomId:string;hotelId:string}){
 if(isResort(rate.hotelId))return !!resortMatches(state.searchFilters,state.search,rate.hotelId).length;
 const selected=groupValues(state.searchFilters||[],'Питание');
 return !selected.length||selected.includes(mealLabel(rate.mealPlan))||selected.includes('Собственная кухня')&&roomFacets(rate.roomId)?.kitchen;
}
export function matchesDestination(query:string,hotel:{id:string;city:string;name:string}){const q=normalizeQuery(query);return q==='любой город'||normalizeQuery([hotel.name,hotel.city,hotelFacets(hotel.id)?.district].join(' ')).includes(q);}
