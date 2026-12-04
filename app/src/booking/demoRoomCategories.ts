import facets from '../../../spec/search-facets.json' with {type:'json'};
import {tripIdeaHotel} from './tripIdeaCatalog.ts';

type Category={key:string;title:string;maxGuests:number;areaSquareMeters:number;equipment:string[]};
const hotel:Category[]=[
 {key:'comfort',title:'Улучшенный двухместный номер',maxGuests:2,areaSquareMeters:26,equipment:['Две односпальные кровати','Рабочий стол','Телевизор']},
 {key:'deluxe',title:'Делюкс с зоной отдыха',maxGuests:3,areaSquareMeters:34,equipment:['Двуспальная кровать','Диван-кровать','Мини-холодильник']},
 {key:'suite',title:'Полулюкс с гостиной',maxGuests:3,areaSquareMeters:42,equipment:['Кровать Queen size','Диван-кровать','Гостиная']},
];
const apartments:Category[]=[
 {key:'studio',title:'Студия с кухней',maxGuests:2,areaSquareMeters:28,equipment:['Двуспальная кровать','Кухня','Обеденный стол']},
 {key:'one-bedroom',title:'Апартаменты с отдельной спальней',maxGuests:3,areaSquareMeters:42,equipment:['Кровать Queen size','Диван-кровать','Кухня']},
 {key:'two-bedroom',title:'Апартаменты с двумя спальнями',maxGuests:4,areaSquareMeters:56,equipment:['Двуспальная кровать','Две односпальные кровати','Кухня']},
];
const cottages:Category[]=[
 {key:'terrace',title:'Дом с террасой',maxGuests:2,areaSquareMeters:32,equipment:['Двуспальная кровать','Терраса','Мини-кухня']},
 {key:'two-bedroom',title:'Коттедж с двумя спальнями',maxGuests:4,areaSquareMeters:64,equipment:['Двуспальная кровать','Две односпальные кровати','Кухня']},
 {key:'family',title:'Семейный дом с гостиной',maxGuests:3,areaSquareMeters:49,equipment:['Двуспальная кровать','Диван-кровать','Гостиная']},
];
const hostel:Category[]=[
 {key:'twin',title:'Двухместный номер с отдельными кроватями',maxGuests:2,areaSquareMeters:15,equipment:['Две односпальные кровати','Шкаф']},
 {key:'triple',title:'Трёхместный номер',maxGuests:3,areaSquareMeters:20,equipment:['Две односпальные кровати','Диван-кровать','Шкаф']},
 {key:'double',title:'Двухместный номер с двуспальной кроватью',maxGuests:2,areaSquareMeters:16,equipment:['Двуспальная кровать','Рабочий стол']},
];
const categoriesByType:Record<string,Category[]>={
 'Квартира':apartments,'Апарт-отель':apartments,'Загородный дом':cottages,'База отдыха':cottages,'Хостел':hostel,
};

export function additionalRoomCategories(hotelId:string,existing:readonly {title:string}[]){
 const type=tripIdeaHotel(hotelId)?.facets.type??(facets.hotels as Record<string,{type:string}>)[hotelId]?.type;
 const titles=new Set(existing.map(room=>room.title.toLocaleLowerCase('ru')));
 return (categoriesByType[type]||hotel).filter(category=>!titles.has(category.title.toLocaleLowerCase('ru')))
  .slice(0,Math.max(0,3-titles.size))
  .map(({key,equipment,...category})=>({
   ...category,id:`demo-${hotelId}-${key}-room`,hotelId,equipment:[...equipment,'Wi-Fi','Ванная комната'],
  }));
}
