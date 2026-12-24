import {manteraPhotosForRoom} from './manteraPhotos.ts';
import {cataloguePhoto,catalogueInterior} from './cataloguePhotos.ts';
import {hotelVisual} from './presentation.ts';
import {cityHotelRooms} from './cityHotelProfiles.ts';
import {extraRoom} from './resortCatalog.ts';
import {sourcePhotos,sourceRoomFacets} from './sanatorium.ts';
import {editorialText} from '../../../prototype/domain/editorialText.mjs';
import {importedRoom} from './importedHotels.ts';
import {roomFacets,roomArea,hotelSearchSource} from './searchFacets.ts';
import {catalog} from './model.ts';
import {kazanRoomPhotos} from './kazanRoomPhotos.ts';
import {demoRoomDetails} from './travelPlanCatalog.ts';
export type RoomPhoto={src:string;label:string;category:string;illustrative?:boolean};
function catalogueRoomPhotos(hotelId:string):RoomPhoto[]|undefined{
 const src=catalogueInterior(hotelId);
 if(!hotelVisual(hotelId).photos.includes(src))return;
 const livingRoom=hotelId.startsWith('trip-idea-table-');
 return [
  {src,label:livingRoom?'Гостиная':'Спальня',category:livingRoom?'Интерьер':'Спальня'},
  {src:cataloguePhoto(hotelId),label:'Вид снаружи',category:'Территория'}
 ];
}
const demoRoomPhotos:RoomPhoto[]=[
 {src:'/brand/assets/assets/maidens-premium-king.jpg',get label(){return editorialText('room-photo-bedroom','Пример спальни','Спальня');},category:'Спальня'},
 {src:'/brand/assets/assets/room-suite-2.jpg',get label(){return editorialText('room-photo-interior','Пример интерьера','Интерьер');},category:'Интерьер'},
];
const demoRoomDescription=()=>editorialText('room-description','Фотографии и оснащение приведены для примера.','');
export function roomVisual(id:string){
 const cityRoom=cityHotelRooms[id];
 if(cityRoom)return {...cityRoom,area:roomArea(id),amenities:roomFacets(id).amenities.map(label=>['check',label])};
 const resortRoom=extraRoom(id);
 if(resortRoom)return {photos:resortRoom.photos.map((src,i)=>({src,label:resortRoom.title+' · '+(i+1),category:'Спальня'})),area:resortRoom.area,view:'',floor:'',balcony:false,description:resortRoom.title,amenities:roomFacets(id).amenities.map(label=>['check',label])};
 if(id.startsWith('istochnik-')){
  const bed=id.endsWith('twin')?'twin':'double';
  const family=id==='istochnik-family',area=sourceRoomFacets(id).area;
  const photos=(family?['2','']:['','2']).map((suffix,i)=>({src:sourcePhotos+bed+suffix+'.webp',label:(family?'Семейный номер':'Джуниор')+' · '+(i+1),category:'Спальня'}));
  return {photos,area,view:family?'':'Вид на гору Бештау',floor:'',balcony:false,description:family?'До 4 гостей, 45 м²':'До 3 гостей, 36 м²',amenities:roomFacets(id).amenities.map(label=>['check',label])};
 }
 const imported=importedRoom(id);if(imported)return imported;
 const demo=demoRoomDetails(id);
 if(demo){
  const view=demo.title.includes('видом на море')?'Вид на море':demo.title.includes('видом на горы')?'Вид на горы':demo.title.includes('видом на зелёный двор')?'Вид во двор':'';
  return {photos:manteraPhotosForRoom(id)??kazanRoomPhotos(id)??catalogueRoomPhotos(demo.hotelId)??demoRoomPhotos,area:demo.areaSquareMeters,view,floor:'',balcony:demo.equipment.includes('Балкон'),description:demoRoomDescription(),amenities:demo.equipment.map(label=>['check',label])};
 }
 const room=catalog.rooms.find(r=>r.id===id)!;
 if(hotelSearchSource(room.hotelId)){
  const {amenities}=roomFacets(id);
  return {photos:demoRoomPhotos,area:roomArea(id),view:'Вид во двор',floor:'2 этаж',balcony:amenities.includes('Балкон'),description:demoRoomDescription(),amenities:amenities.map(label=>['check',label])};
 }
 const deluxe=id==='sea-deluxe',suite=id==='sea-suite';
 const photos:RoomPhoto[]=manteraPhotosForRoom(id)??catalogueRoomPhotos(room.hotelId)??[{src:'/brand/assets/assets/maidens-premium-king.jpg',label:'Спальня',category:'Спальня'},{src:'/brand/assets/assets/room-suite-2.jpg',label:'Интерьер',category:'Интерьер'}];
 if(id.startsWith('kazan-')||catalog.hotels.find(h=>h.id===room.hotelId)?.demoMapCoordinates){const f=roomFacets(id);return {photos:kazanRoomPhotos(id)??photos,area:roomArea(id),view:'Вид на территорию',floor:'1–4 этаж',balcony:f.amenities.includes('Балкон'),description:room.title,amenities:f.amenities.map(label=>['check',label])};}
 return {photos,area:roomArea(id),view:deluxe||suite?'Вид на море':id==='sea-standard'?'Вид на горы':'Вид на территорию',floor:suite?'7 этаж':'1–4 этаж',balcony:room.hotelId!=='orbit-city',description:suite?'Спальня и отдельная гостиная, меблированный балкон.':'Светлая спальня, рабочая зона и место для отдыха.',amenities:[['safe','Сейф'],['minibar','Мини-бар по запросу'],['coffee-to-go','Кофемашина и чай'],['wifi','Wi-Fi'],['climate','Кондиционер'],['tv','Телевизор'],['towels','Халаты и тапочки'],['cleaning','Косметика']]};
}
