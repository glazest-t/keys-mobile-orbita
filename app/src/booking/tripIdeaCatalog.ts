import {cataloguePair} from './cataloguePhotos.ts';
import {eligibleTripIdeaRates,tripIdeaDefinitions,tripIdeaSearch} from './tripIdeas.ts';

const profiles={
 season:{city:'Санкт-Петербург',coordinates:[30.12,60.18],type:'База отдыха',room:'Домик на двоих',capacity:2,meal:'none',
  amenities:['Сауна'],rate:'Раннее бронирование',area:36,equipment:['Двуспальная кровать','Терраса']},
 date:{city:'Калининград',coordinates:[20.51,54.71],type:'Гостиница',room:'Двухместный комфорт',capacity:2,meal:'breakfast',
  amenities:['Ресторан'],rate:'Проживание с завтраком',area:25,equipment:['Двуспальная кровать','Рабочий стол']},
 kids:{city:'Казань',coordinates:[49.18,55.85],type:'Гостиница',room:'Семейный номер',capacity:3,meal:'half_board',
  amenities:['Бассейн','Ресторан'],rate:'Семейный тариф с завтраком и ужином',area:36,equipment:['Двуспальная кровать','Односпальная кровать']},
 car:{city:'Нижний Новгород',coordinates:[44.00,56.32],type:'Гостиница',room:'Стандарт на двоих',capacity:2,meal:'none',
  amenities:['Парковка'],rate:'Проживание на ближайшие даты',area:24,equipment:['Двуспальная кровать','Телевизор']},
 table:{city:'Москва',coordinates:[37.35,55.42],type:'Загородный дом',room:'Дом с тремя спальнями',capacity:6,meal:'none',
  amenities:[],rate:'Аренда дома целиком',area:92,equipment:['Три двуспальные кровати','Кухня','Обеденный стол на шестерых']},
 food:{city:'Сочи',coordinates:[39.96,43.48],type:'Гостиница',room:'Двухместный комфорт',capacity:2,meal:'full_board',
  amenities:['Ресторан'],rate:'Проживание с полным пансионом',area:28,equipment:['Двуспальная кровать','Телевизор']},
};

const entries=tripIdeaDefinitions.flatMap(idea=>eligibleTripIdeaRates(idea).map((item,index)=>{
 const profile=profiles[idea.id];
 const id=`trip-idea-${item.photo.replace(/\.jpg$/,'')}`;
 const roomId=`${id}-room`;
 const discount=(item.discount??0)*100;
 const dinner=item.dinnerForTwo;
 const checkIn=tripIdeaSearch(idea).checkIn;
 const terms=idea.id==='season'?item.terms.replace('21 декабря 2026',`21 декабря ${Number(checkIn.slice(0,4))-1}`):item.terms;
 const amenities=[...profile.amenities,'Wi-Fi'];
 const hotel={
  id,name:item.name,city:profile.city,hotelDiscountBasisPoints:discount,checkInTime:'15:00',checkOutTime:'12:00',
  demoMapCoordinates:profile.coordinates.map((value,axis)=>value+(axis===0?1:-1)*index*.008),
 };
 const room={
  id:roomId,hotelId:id,title:profile.room,maxGuests:profile.capacity,areaSquareMeters:profile.area,
  equipment:[...profile.equipment,'Wi-Fi','Ванная комната'],bedrooms:idea.id==='table'?3:1,
 };
 const rate={
  id:`${id}-rate`,hotelId:id,roomId,kind:'standard' as const,
  nightlyMinor:Math.round((item.original??item.price)*100/idea.nights),
  freeCancellationUntil:new Date(Date.parse(checkIn)-3*86_400_000).toISOString(),
  mealPlan:profile.meal,title:dinner?'Проживание с завтраком и ужином для двоих':profile.rate,
  ...(dinner?{includedServiceIds:['dinner-two']}:{}),
 };
 const facets={
  type:profile.type,district:'',network:'',bonuses:[],amenities,
  booking:['Можно с детьми'],parking:idea.id==='car'?['Есть парковка',...(item.paidParking?[]:['Бесплатная парковка'])]:[],
  payment:['Оплата картой','Оплата на месте'],
 };
 const visual={
  styles:[],location:profile.city,address:profile.city,distance:idea.id==='car'?'В центре города':'',
  stars:0,rating:4.7,reviews:32+index*11,amenities,photos:cataloguePair(id),description:terms,
 };
 return {ideaId:idea.id,hotel,room,rate,facets,visual,availability:{roomId,from:'2026-01-01',to:'2099-12-31',availableFrom:'2026-01-01',remaining:3}};
}));

const byHotel=new Map(entries.map(entry=>[entry.hotel.id,entry]));
export const tripIdeaHotel=(id:string)=>byHotel.get(id);
export const tripIdeaInventory={
 hotels:entries.map(entry=>entry.hotel),
 rooms:entries.map(entry=>entry.room),
 rates:entries.map(entry=>entry.rate),
 availability:entries.map(entry=>entry.availability),
};
