import {manteraFacilityPhotos} from './manteraPhotos.ts';
import {cityHotelProfile} from './cityHotelProfiles.ts';
import {amenityIcon} from './amenityIcons.ts';
import {breakfastVenue} from './breakfastVenue.ts';
import {hotelVisual} from './presentation.ts';
import {roomVisual} from './roomVisuals.ts';
import {hotelFacets} from './searchFacets.ts';

export type FacilityCard={label:string;photos:string[];description?:string};

export function hotelAmenities(hotelId:string,base:string[]){
 const facilityPriority=['Бассейн','Спа','Свой пляж','Ресторан','Парковка','Wi-Fi'];
 return [...new Set([...base,...(hotelId==='orbit-sea'?['Свой пляж']:[]),...(hotelFacets(hotelId)?.amenities||[])])].filter(a=>a!=='Рабочее место').sort((a,b)=>(facilityPriority.includes(a)?facilityPriority.indexOf(a):99)-(facilityPriority.includes(b)?facilityPriority.indexOf(b):99));
}

const facilityPhotos:Record<string,string[]> = {
 pool:['/brand/ideas/covers/pool.webp'],
 breakfast:['/brand/ideas/covers/breakfast.webp','/assets/services/breakfast-buffet.png','/assets/services/breakfast-in-room.png'],
 restaurant:['/brand/ideas/covers/gastro.webp','/assets/nearby/restaurant.webp'],
 spa:['/brand/ideas/covers/hammam.webp'],
 sauna:['/brand/ideas/covers/hammam.webp'],
 terrace:['/brand/ideas/covers/terrace.webp'],
};

// Reference photos from the booking widget and official site of Istochnik, Zheleznovodsk.
const istochnikPhotos:Record<string,string[]> = {
 pool:['/assets/istochnik-amenities/pool-1.jpg','/assets/istochnik-amenities/pool-2.jpg'],
 breakfast:['/assets/istochnik-amenities/buffet-1.jpg','/assets/istochnik-amenities/buffet-2.jpg'],
 restaurant:['/assets/istochnik-amenities/restaurant-1.jpg','/assets/istochnik-amenities/restaurant-2.jpg'],
 spa:['/assets/istochnik-amenities/hammam-1.jpg','/assets/istochnik-amenities/sauna-1.jpg'],
 fitness:['/assets/istochnik-amenities/fitness-1.jpg'],
 parking:['/assets/istochnik-amenities/parking-1.jpg'],
};

export const photosForHotel=(hotelId:string)=>cityHotelProfile(hotelId)?.facilityPhotos??(hotelId==='orbit-sea'?manteraFacilityPhotos:facilityPhotos);

type FacilityDetails={tags:string[];description?:string};
export function facilityDetails(label:string,hotelId:string):FacilityDetails{
 if(label==='Круглосуточная стойка регистрации')return {tags:['Круглосуточно']};
 if(label==='Уборка по запросу')return {tags:['По запросу']};
 if(label==='Заказ трансфера'||label==='Вызов такси')return {tags:['По заказу']};
 if(label==='Парковка'){
  if(hotelId==='orbit-sea')return {tags:['Бесплатно'],description:'Въезд с ул. Голубая'};
  const parking=hotelFacets(hotelId)?.parking||[];
  return {tags:parking.filter(detail=>detail!=='Есть парковка').map(detail=>detail==='Бесплатная парковка'?'Бесплатно':detail==='Платная парковка'?'Платно':detail)};
 }
 return {tags:[]};
}

export function tripFacilityCards(hotelId:string,roomId:string):FacilityCard[]{
 const visual=hotelVisual(hotelId);
 const amenities=hotelAmenities(hotelId,visual.amenities);
 const mantera=hotelId==='orbit-sea';
 const profile=cityHotelProfile(hotelId);
 const photos:Record<string,string[]>=profile?.facilityPhotos??(mantera?manteraFacilityPhotos:{
  ...photosForHotel(hotelId),
  parking:istochnikPhotos.parking,fitness:istochnikPhotos.fitness,
  sauna:['/assets/istochnik-amenities/sauna-1.jpg'],
 });
 const breakfast=breakfastVenue(hotelId);
 const parking=facilityDetails('Парковка',hotelId);
 const captions:Record<string,string>={
  pool:mantera?'С подогревом круглый год':'Для плавания и отдыха',
  spa:mantera?'Хаммам и сауна':'Отдых и расслабление',
  sauna:'Отдых в парной',
  restaurant:mantera?'Есть детское меню':'На территории отеля',
  parking:parking.description||parking.tags.join(' · ')||'Для гостей отеля',
  breakfast:`${breakfast.hours} · ${breakfast.floor}`,
  fitness:'Тренажёрный зал',
  terrace:'Отдых на свежем воздухе',
  ...profile?.captions,
 };
 const cards:FacilityCard[]=[];
 for(const label of amenities){
  const icon=amenityIcon(label);
  const gallery=photos[icon];
  if(!gallery?.length||!captions[icon])continue;
  const named=mantera||!!profile;
  const title=named&&icon==='pool'?'Крытый бассейн':named&&icon==='restaurant'?breakfast.restaurant:label;
  cards.push({label:title,photos:gallery,description:captions[icon]});
 }
 if(cards.length>=3)return cards.slice(0,6);

 // Smaller properties can have only in-room amenities. Use distinct photos of the booked room.
 const roomPhotos=roomVisual(roomId).photos.map(photo=>photo.src);
 if(amenities.includes('Уборка по запросу')&&roomPhotos[0]){
  cards.push({label:'Уборка номера',description:'По запросу',photos:[roomPhotos[0]]});
 }
 if(cards.length<3&&amenities.includes('Wi-Fi')){
  const photo=[...roomPhotos,...visual.photos].find(src=>!cards.some(card=>card.photos.includes(src)));
  if(photo)cards.push({label:'Wi-Fi',description:'Гостевая сеть',photos:[photo]});
 }
 return cards;
}
