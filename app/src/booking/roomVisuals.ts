import {manteraRoomPhotos} from './manteraPhotos.ts';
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
const photo=(id:string)=>`https://directus.manteratravel.ru/assets/${id}?fit=cover&width=800&quality=80`;
export type RoomPhoto={src:string;label:string;category:string};
const deluxePhotos:RoomPhoto[]=[
 ['e512f84a-c876-4ab6-a4bc-b332a2163c31','Спальня','Спальня'],
 ['98fd5fd7-5fd6-481a-8746-e9ae1099760b','Зона отдыха','Интерьер'],
 ['14e0f5cd-1718-48a8-ba76-1a99200ebe42','Ванная','Ванная'],
 ['762fc2c5-0380-4695-b85d-16d55aec4954','Мини-бар','Интерьер'],
 ['d6de947a-86f7-44b5-842d-9129a597c072','Вид на море','Балкон и вид'],
 ['09ac6989-6f6e-4d9d-a89e-74a9a1168bab','Детали интерьера','Интерьер'],
 ['57ffa703-7954-4a42-90e7-1422d09c629d','Рабочая зона','Интерьер'],
].map(([id,label,category])=>({src:photo(id),label,category}));
// Additional photos from the same official room galleries; original cover images stay first.
const standardPhotos=['0b6b2ffd-16c1-4c76-96c4-44bd89514c70','a4d42da4-d47a-47f0-ad0f-f55197734083','9cffd519-3507-4c5f-9e77-38c2a5330894','c5785e89-41ca-4188-8a3a-7be7118eb0d6','4fed86e5-99c7-4a9e-85a2-821fd73ca53b','134d45df-f810-4617-bbe3-bbd0860ce970','2190b1b3-8aa2-4ebb-831e-6a39e74afd99'];
const suitePhotos=['ed67b832-2e82-4e5f-bf10-9ad15d9481ab','8a3d951d-e4a4-4f0e-980b-f1358f85db2e','5b7126f7-c9d6-4d68-899b-64813dc0b998','1c102f41-a722-4482-a228-e5872c0c5664','958b8a32-36cd-4044-b1a2-deb2fdc037c0','f17f7c04-8bf5-485d-8950-2b45c32a7399'];
function manteraRoomGallery(id:keyof typeof manteraRoomPhotos):RoomPhoto[]{
 const originals=id==='sea-deluxe'?deluxePhotos:(id==='sea-suite'?suitePhotos:standardPhotos)
  .map((key,i)=>({src:photo(key),label:`Фото номера · ${i+1}`,category:'Все фото'}));
 const extra=manteraRoomPhotos[id];
 return [originals[0],extra,...originals.slice(1)];
}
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
  return {photos:kazanRoomPhotos(id)??catalogueRoomPhotos(demo.hotelId)??demoRoomPhotos,area:demo.areaSquareMeters,view,floor:'',balcony:demo.equipment.includes('Балкон'),description:demoRoomDescription(),amenities:demo.equipment.map(label=>['check',label])};
 }
 const room=catalog.rooms.find(r=>r.id===id)!;
 if(hotelSearchSource(room.hotelId)){
  const {amenities}=roomFacets(id);
  return {photos:demoRoomPhotos,area:roomArea(id),view:'Вид во двор',floor:'2 этаж',balcony:amenities.includes('Балкон'),description:demoRoomDescription(),amenities:amenities.map(label=>['check',label])};
 }
 const deluxe=id==='sea-deluxe',suite=id==='sea-suite';
 const photos:RoomPhoto[]=room.hotelId==='orbit-sea'
  ?manteraRoomGallery(deluxe?'sea-deluxe':suite?'sea-suite':'sea-standard')
  :catalogueRoomPhotos(room.hotelId)??[{src:'/brand/assets/assets/maidens-premium-king.jpg',label:'Спальня',category:'Спальня'},{src:'/brand/assets/assets/room-suite-2.jpg',label:'Интерьер',category:'Интерьер'}];
 if(id.startsWith('kazan-')||catalog.hotels.find(h=>h.id===room.hotelId)?.demoMapCoordinates){const f=roomFacets(id);return {photos:kazanRoomPhotos(id)??photos,area:roomArea(id),view:'Вид на территорию',floor:'1–4 этаж',balcony:f.amenities.includes('Балкон'),description:room.title,amenities:f.amenities.map(label=>['check',label])};}
 return {photos,area:roomArea(id),view:deluxe||suite?'Вид на море':id==='sea-standard'?'Вид на горы':'Вид на территорию',floor:suite?'7 этаж':'1–4 этаж',balcony:room.hotelId!=='orbit-city',description:suite?'Спальня и отдельная гостиная, меблированный балкон.':'Светлая спальня, рабочая зона и место для отдыха.',amenities:[['safe','Сейф'],['minibar','Мини-бар по запросу'],['coffee-to-go','Кофемашина и чай'],['wifi','Wi-Fi'],['climate','Кондиционер'],['tv','Телевизор'],['towels','Халаты и тапочки'],['cleaning','Косметика']]};
}
