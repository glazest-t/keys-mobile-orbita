import {cataloguePhoto} from './cataloguePhotos.ts';

// Серии для прототипа по фотографиям соответствующих категорий Mantera.
// Первый кадр в каждой серии — обложка номера.
const base='/assets/hotels/mantera/';
function roomGallery(room:string,captions:[string,string][]){
 return captions.map(([label,category],index)=>({
  src:base+'rooms/'+room+'-'+String(index+1).padStart(2,'0')+'.webp',
  label,category,illustrative:true,
 }));
}
function planGallery(room:string,detail:string){
 return roomGallery(room,[['Спальня','Спальня'],[detail,'Интерьер']]);
}
export const manteraRoomPhotos={
 'sea-standard':roomGallery('standard',[
  ['Стандарт с балконом','Спальня'],
  ['Вид на балкон','Интерьер'],
  ['Кресло у окна','Интерьер'],
  ['Рабочее место','Интерьер'],
  ['Ванная комната','Ванная'],
  ['Вид на горы','Балкон и вид'],
  ['Детали спальни','Спальня'],
  ['Две односпальные кровати','Спальня'],
 ]),
 'sea-deluxe':roomGallery('deluxe',[
  ['Делюкс с видом на море','Спальня'],
  ['Двуспальная кровать','Спальня'],
  ['Зона отдыха','Интерьер'],
  ['Рабочее место','Интерьер'],
  ['Ванная комната','Ванная'],
  ['Вид с балкона','Балкон и вид'],
  ['Кофемашина и чайник','Интерьер'],
  ['Спальня вечером','Спальня'],
 ]),
 'sea-suite':roomGallery('suite',[
  ['Полулюкс с видом на море','Спальня'],
  ['Гостиная','Интерьер'],
  ['Спальня','Спальня'],
  ['Рабочее место','Интерьер'],
  ['Ванная комната','Ванная'],
  ['Вид на море','Балкон и вид'],
  ['Зона отдыха в гостиной','Интерьер'],
 ]),
 'plan-orbit-sea-family-room':roomGallery('family',[['Основная спальня','Спальня'],['Вторая спальня','Спальня']]),
 'plan-orbit-sea-family-room-comfort':planGallery('family-comfort','Обеденный стол'),
 'plan-orbit-sea-family-room-suite':planGallery('family-suite','Гостиная'),
 'plan-orbit-sea-spa-room':planGallery('spa','Зона отдыха'),
 'plan-orbit-sea-spa-room-comfort':planGallery('spa-comfort','Кресло для отдыха'),
 'plan-orbit-sea-spa-room-suite':planGallery('spa-suite','Зона отдыха с диваном'),
 'plan-orbit-sea-romantic-room':planGallery('romantic','Столик с видом на море'),
 'plan-orbit-sea-romantic-room-comfort':planGallery('romantic-comfort','Детали спальни'),
 'plan-orbit-sea-romantic-room-suite':planGallery('romantic-suite','Столик для двоих'),
 'plan-orbit-sea-food-room':planGallery('food','Чайная станция'),
 'plan-orbit-sea-food-room-comfort':planGallery('food-comfort','Кофемашина'),
 'plan-orbit-sea-food-room-suite':planGallery('food-suite','Обеденная зона'),
};
const byRoom=new Map(Object.entries(manteraRoomPhotos));
export const manteraPhotosForRoom=(id:string)=>byRoom.get(id);

const image=(key:string)=>base+key+'.webp';
export const MANTERA_COVER=image('resort');
export const MANTERA_LOBBY='/assets/hotels/mantera-lobby.jpg';
const shot=(key:string,label:string,category:string)=>({src:image(key),label,category,illustrative:true});
const roomCover=(id:keyof typeof manteraRoomPhotos)=>({...manteraRoomPhotos[id][0],category:'Номера'});
export const manteraGallery=[
 shot('resort','Главный корпус и открытый бассейн','Территория'),
 roomCover('sea-deluxe'),
 manteraRoomPhotos['sea-suite'].find(p=>p.category==='Балкон и вид')!,
 shot('swim','Крытый бассейн','Бассейны'),
 shot('breakfast','Свежая выпечка к завтраку','Ресторан'),
 shot('marina','Вид со стороны марины','Территория'),
 shot('terrace','У открытого бассейна','Территория'),
 roomCover('sea-suite'),
 shot('restaurant','Ресторан «Гренадин»','Ресторан'),
 shot('hammam','Турецкий хаммам','Спа'),
 shot('sauna','Финская сауна','Спа'),
 roomCover('sea-standard'),
 shot('pool-detail','Зона отдыха у бассейна','Бассейны'),
 shot('buffet','Завтрак в ресторане','Ресторан'),
 shot('baggio','Итальянский ресторан «Баджо»','Ресторан'),
 shot('fitness','Тренажёрный зал','Спорт'),
 shot('arrival','Подъезд к конгресс-центру','Территория'),
 shot('evening','Отель в сумерках','Территория'),
 {src:MANTERA_LOBBY,label:'Лобби отеля',category:'Интерьер',illustrative:false},
 {src:cataloguePhoto('orbit-sea'),label:'Стойка регистрации',category:'Интерьер',illustrative:true},
];
export const manteraPhotoBySrc=new Map(manteraGallery.map(photo=>[photo.src,photo]));
export const manteraFacilityPhotos:Record<string,string[]>={
 pool:[image('swim'),image('pool-detail')],
 spa:[image('hammam'),image('sauna')],
 sauna:[image('sauna')],
 restaurant:[image('restaurant'),image('breakfast')],
 breakfast:[image('buffet'),image('breakfast')],
 fitness:[image('fitness')],
 parking:[image('arrival')],
};

// Для демоотзывов используем только исходные фотографии из галереи отеля.
export const manteraReviewPhotos=[
 MANTERA_LOBBY,
 'https://directus.manteratravel.ru/assets/2cf9ade7-fdfe-4332-8607-51a869f276df?fit=cover&width=600&quality=80',
 'https://directus.manteratravel.ru/assets/95af3a59-a7d6-4f72-a1c7-26b4d63d5f51?fit=cover&width=600&quality=80',
];
