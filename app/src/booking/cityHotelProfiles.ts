import {severnayaId,severnayaVisual,severnayaGallery,severnayaRooms,severnayaFacilities,severnayaFacilityPhotos,severnayaReviews,severnayaRestaurant,severnayaBreakfastMinor} from './severnaya.ts';
import {mirasId,mirasVisual,mirasGallery,mirasRooms,mirasFacilities,mirasFacilityPhotos,mirasReviews,mirasRestaurant,mirasBreakfastMinor} from './miras.ts';
import {prechistenkaId,houseVisual,houseGallery,houseRooms,houseFacilities,houseFacilityPhotos,houseReviews,prechistenkaRestaurant,prechistenkaBreakfastMinor} from './prechistenka.ts';

// Единые данные для поиска, карточки отеля, оформления и поездки.
const profiles=[
 {
  id:severnayaId,visual:severnayaVisual,gallery:severnayaGallery,rooms:severnayaRooms,facilities:severnayaFacilities,
  facilityPhotos:severnayaFacilityPhotos,reviews:severnayaReviews,praise:'вид на Мойку, вечера у рояля и завтраки',
  restaurant:severnayaRestaurant,breakfastMinor:severnayaBreakfastMinor,roomBreakfastMinor:210000,
  captions:{pool:'16 м · с подогревом',spa:'Хаммам и массаж',restaurant:'Северная кухня',terrace:'В саду · май — сентябрь'},
 },
 {
  id:mirasId,visual:mirasVisual,gallery:mirasGallery,rooms:mirasRooms,facilities:mirasFacilities,
  facilityPhotos:mirasFacilityPhotos,reviews:mirasReviews,praise:'вид на Казанку, завтраки и бассейн',
  restaurant:mirasRestaurant,breakfastMinor:mirasBreakfastMinor,roomBreakfastMinor:180000,
  captions:{pool:'20 м · с подогревом',spa:'Хаммам и массаж',restaurant:'Татарская кухня'},
 },
 {
  id:prechistenkaId,visual:houseVisual,gallery:houseGallery,rooms:houseRooms,facilities:houseFacilities,
  facilityPhotos:houseFacilityPhotos,reviews:houseReviews,praise:'террасу на крыше, завтраки и тишину во дворе',
  restaurant:prechistenkaRestaurant,breakfastMinor:prechistenkaBreakfastMinor,roomBreakfastMinor:230000,
  captions:{pool:'18 м · с подогревом',spa:'Финская сауна и массаж',restaurant:'Русская кухня',terrace:'На крыше · 4 этаж'},
 },
];
const byHotel=new Map(profiles.map(profile=>[profile.id,profile]));
export const cityHotelProfile=(id:string)=>byHotel.get(id);
export const cityHotelVisuals=Object.fromEntries(profiles.map(({id,visual})=>[id,visual]));
export const cityHotelRooms=Object.fromEntries(profiles.flatMap(({rooms})=>Object.entries(rooms)));
export const cityHotelServices=Object.fromEntries(profiles.map(({id,breakfastMinor,roomBreakfastMinor})=>[
 id,{breakfastOrder:true,roomBreakfast:true,breakfastMinor,roomBreakfastMinor,earlyRequest:true},
]));
export const featuredCityHotels=new Map(profiles.map(({visual,id})=>[visual.location.toLocaleLowerCase('ru-RU'),id]));
