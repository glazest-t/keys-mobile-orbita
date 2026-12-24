import {cataloguePhoto} from './cataloguePhotos.ts';

// Иллюстрации для прототипа по материалам mantera.ru и manteracongress.ru.
const shots={
 resort:['Главный корпус и открытый бассейн','Территория'],
 deluxe:['Делюкс с видом на море','Номера'],
 harbour:['Вид на море с балкона','Балкон и вид'],
 swim:['Крытый бассейн','Бассейны'],
 breakfast:['Свежая выпечка к завтраку','Ресторан'],
 marina:['Вид со стороны марины','Территория'],
 terrace:['У открытого бассейна','Бассейны'],
 suite:['Полулюкс','Номера'],
 restaurant:['Ресторан «Гренадин»','Ресторан'],
 hammam:['Турецкий хаммам','Спа'],
 sauna:['Финская сауна','Спа'],
 standard:['Вид на горы с балкона','Балкон и вид'],
 'pool-detail':['Зона отдыха у бассейна','Бассейны'],
 buffet:['Завтрак в ресторане','Ресторан'],
 baggio:['Итальянский ресторан «Баджо»','Ресторан'],
 fitness:['Тренажёрный зал','Спорт'],
 arrival:['Подъезд к конгресс-центру','Территория'],
 evening:['Отель в сумерках','Территория'],
} as const;
type Shot=keyof typeof shots;
const image=(key:Shot)=>'/assets/hotels/mantera/'+key+'.webp';
export const MANTERA_COVER=image('resort');
// Исходное фото лобби https://mantera.ru/upload/iblock/085/k3rkzcqoh8t9b345pyoiz36iafe9ouro.jpg
export const MANTERA_LOBBY='/assets/hotels/mantera-lobby.jpg';
export const manteraGallery=[
 ...(Object.keys(shots) as Shot[]).map(key=>({
  src:image(key),label:shots[key][0],category:shots[key][1],illustrative:true
 })),
 {src:MANTERA_LOBBY,label:'Лобби отеля',category:'Интерьер',illustrative:false},
 {src:cataloguePhoto('orbit-sea'),label:'Стойка регистрации',category:'Интерьер',illustrative:true},
];
export const manteraPhotoBySrc=new Map(manteraGallery.map(photo=>[photo.src,photo]));
export const manteraRoomPhotos={
 'sea-standard':{src:image('standard'),label:shots.standard[0],category:'Балкон и вид'},
 'sea-deluxe':{src:image('deluxe'),label:shots.deluxe[0],category:'Спальня'},
 'sea-suite':{src:image('suite'),label:shots.suite[0],category:'Спальня'},
};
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
 'https://directus.manteratravel.ru/assets/e512f84a-c876-4ab6-a4bc-b332a2163c31?fit=cover&width=600&quality=80',
 'https://directus.manteratravel.ru/assets/ed67b832-2e82-4e5f-bf10-9ad15d9481ab?fit=cover&width=600&quality=80',
];
