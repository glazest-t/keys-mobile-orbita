import data from '../../../spec/demo-data.json' with {type:'json'};
import facets from '../../../spec/search-facets.json' with {type:'json'};
import type {Draft} from './model.ts';
import {catalogRateById,travelPlanRate} from './travelPlanCatalog.ts';
import {mealIncludesBreakfast} from './searchFacets.ts';

export type BookingService=(typeof data.services)[number];
type Details={
 title:string;category:'Еда'|'Отдых'|'Транспорт'|'Проживание';icon:string;image?:string;
 description:string;unit:string;caption:string;
};
const offers={
 transfer:{title:'Трансфер до места проживания',category:'Транспорт',icon:'transfer',unit:'За одну поездку',caption:'Машина с водителем',description:'Водитель встретит вас на вокзале или в аэропорту и отвезёт до места проживания. Место и время встречи можно уточнить после бронирования.',unitPriceMinor:220000},
 guide:{title:'Индивидуальная экскурсия',category:'Отдых',icon:'route',unit:'За одну экскурсию',caption:'Прогулка с местным гидом',description:'Пешая прогулка с местным гидом для вашей компании. Маршрут и время можно согласовать заранее.',unitPriceMinor:240000},
 cleaning:{title:'Дополнительная уборка',category:'Проживание',icon:'cleaning',unit:'За одну уборку',caption:'Уборка во время проживания',description:'Одна уборка во время проживания. Время можно согласовать с хозяином после бронирования.',unitPriceMinor:95000},
 groceries:{title:'Набор продуктов к заезду',category:'Еда',icon:'restaurant',unit:'За один набор',caption:'К вашему заезду',description:'К заезду подготовят воду, чай, фрукты и продукты для лёгкого перекуса.',unitPriceMinor:135000},
 linen:{title:'Дополнительный комплект белья',category:'Проживание',icon:'linen',unit:'За один комплект',caption:'Постельное бельё',description:'Один дополнительный комплект свежего постельного белья. Его подготовят к вашему заезду.',unitPriceMinor:45000},
 towels:{title:'Дополнительный комплект полотенец',category:'Проживание',icon:'towels',unit:'За один комплект',caption:'Два полотенца',description:'Два дополнительных полотенца для вашего проживания. Их можно получить после заселения.',unitPriceMinor:25000},
 laundry:{title:'Стирка вещей',category:'Проживание',icon:'laundry',unit:'За одну загрузку',caption:'До 4 кг',description:'Одна загрузка белья и одежды весом до 4 кг. Уточните время, когда можно сдать вещи.',unitPriceMinor:65000},
 picnic:{title:'Корзина для пикника',category:'Еда',icon:'picnic',unit:'За одну корзину на двоих',caption:'Набор на двоих',description:'Перекус на двоих, вода и фрукты в дорогу. Корзину подготовят к согласованному времени.',unitPriceMinor:180000},
 games:{title:'Набор настольных игр',category:'Отдых',icon:'board-games',unit:'За один набор на время проживания',caption:'На время проживания',description:'Набор настольных игр для компании на весь срок проживания. Его можно забрать при заселении.',unitPriceMinor:45000},
 breakfast:{title:'Завтрак',category:'Еда',icon:'cafe',image:'assets/services/breakfast-buffet.png',unit:'За гостя в день',caption:'За гостя в день',description:'Завтрак для всех гостей каждое утро. Меню и время подачи можно уточнить после бронирования.',unitPriceMinor:85000},
 dinner:{title:'Ужин в ресторане',category:'Еда',icon:'restaurant',image:'brand/ideas/covers/gastro.webp',unit:'За один сет на двоих',caption:'Сет на двоих',description:'Один ужин на двоих в ресторане отеля. Время и состав меню можно уточнить после бронирования.',unitPriceMinor:340000},
 spa:{title:'Расслабляющий массаж',category:'Отдых',icon:'spa',image:'brand/ideas/covers/hammam.webp',unit:'За один сеанс',caption:'50 минут',description:'Один сеанс массажа для гостя. Время можно согласовать со спа-центром после бронирования.',unitPriceMinor:320000},
 fitness:{title:'Занятие с тренером',category:'Отдых',icon:'fitness',unit:'За одно занятие',caption:'В фитнес-зале · 45 минут',description:'Индивидуальная тренировка в фитнес-зале. Уровень нагрузки и время занятия можно согласовать с тренером.',unitPriceMinor:160000},
} satisfies Record<string,Details&{unitPriceMinor:number}>;
export type BookingAddOnKind=keyof typeof offers;

const presets:Record<string,readonly BookingAddOnKind[]>={
 'Гостиница':['transfer','guide'],
 'Апарт-отель':['cleaning','groceries','transfer'],
 'Квартира':['cleaning','groceries','linen'],
 'Гостевой дом':['transfer','linen','guide'],
 'База отдыха':['picnic','games','transfer'],
 'Загородный дом':['picnic','games','groceries'],
 'Хостел':['towels','guide'],
 'Санаторий':['transfer','guide'],
};
const hotelFacets=facets.hotels as Record<string,{type:string;amenities:string[]}>;
const hotelsWithBreakfast=new Set(data.rates.filter(rate=>rate.mealPlan==='breakfast').map(rate=>rate.hotelId));
const detailsById=new Map<string,Details&{kind:BookingAddOnKind}>([
 ['sea-transfer',{kind:'transfer',title:'Трансфер из аэропорта',category:'Транспорт',icon:'transfer',description:'Поездка из аэропорта в отель на автомобиле. Время в пути зависит от дорожной обстановки. Данные рейса и время встречи можно уточнить в чате с отелем.',unit:'За одну поездку',caption:'Аэропорт → отель'}],
 ['sea-dinner',{kind:'dinner',title:'Ужин в ресторане',category:'Еда',icon:'restaurant',image:'brand/ideas/covers/gastro.webp',description:'Ужин в ресторане отеля: сет на двоих. Стоимость включает один сет для двух гостей, независимо от длительности проживания. Время посещения и состав меню можно уточнить у отеля.',unit:'За один сет на двоих',caption:'Сет на двоих'}],
 ['sea-spa',{kind:'spa',title:'Спа-программа',category:'Отдых',icon:'spa',image:'brand/ideas/covers/hammam.webp',description:'Два часа отдыха в термальной зоне отеля. Услуга включает одно посещение; дополнительные посещения не входят в стоимость. Удобное время и правила посещения можно уточнить у отеля.',unit:'За одно посещение',caption:'Термы · 2 часа'}],
 ['sea-breakfast',{kind:'breakfast',title:'Завтрак «шведский стол»',category:'Еда',icon:'cafe',image:'assets/services/breakfast-buffet.png',description:'Завтрак «шведский стол» в ресторане отеля. При добавлении в бронирование завтраки рассчитываются на всех гостей и каждый день проживания. Приходите в любое время в часы работы ресторана.',unit:'За гостя в день',caption:'За гостя в день'}],
]);
const hotelsWithExistingAddOns=new Set(data.services.filter(service=>detailsById.has(service.id)).map(service=>service.hotelId));

// Prices and assortments are demonstration data; amenities limit services that require on-site facilities.
const generated=data.hotels.flatMap(({id:hotelId}):BookingService[]=>{
 if(hotelsWithExistingAddOns.has(hotelId))return [];
 const {type,amenities}=hotelFacets[hotelId]??{type:'Гостиница',amenities:[]};
 const restaurant=amenities.includes('Ресторан');
 const kinds:BookingAddOnKind[]=[
  ...(presets[type]??presets['Гостиница']),
  ...(restaurant||hotelsWithBreakfast.has(hotelId)?['breakfast'] as const:[]),
  ...(restaurant?['dinner'] as const:[]),
  ...(amenities.includes('Спа')?['spa'] as const:[]),
  ...(amenities.includes('Фитнес-центр')?['fitness'] as const:[]),
  ...(amenities.includes('Прачечная')?['laundry'] as const:[]),
 ];
 return kinds.map(kind=>{
  const id=`add-on-${hotelId}-${kind}`;
  const {unitPriceMinor,...details}=offers[kind];
  detailsById.set(id,{...details,kind});
  return {id,hotelId,title:details.title,unitPriceMinor};
 });
});
export const bookingServices:BookingService[]=[...data.services,...generated];
const servicesById=new Map(bookingServices.map(service=>[service.id,service]));
export const bookingAddOnDetails=(id:string)=>detailsById.get(id);
export const isBookingBreakfast=(id:string)=>bookingAddOnDetails(id)?.kind==='breakfast';

export function bookingServiceIncludedInRate(id:string,rateId:string){
 const kind=bookingAddOnDetails(id)?.kind;
 const meal=catalogRateById.get(rateId)?.mealPlan||'none';
 if(kind==='breakfast')return mealIncludesBreakfast(meal);
 if(kind==='dinner')return ['half_board','full_board','all_inclusive'].includes(meal)||
  !!travelPlanRate(rateId)?.includedServiceIds.some(service=>service==='dinner-two'||service==='regional-dinner');
 if(kind==='picnic')return !!travelPlanRate(rateId)?.includedServiceIds.includes('picnic');
 return false;
}

export function availableBookingAddOns(draft:Pick<Draft,'hotelId'|'rateId'>){
 return bookingServices.filter(service=>service.hotelId===draft.hotelId&&detailsById.has(service.id)&&!bookingServiceIncludedInRate(service.id,draft.rateId));
}

export function bookingServiceQuantity(id:string,guests:number,nights:number){
 return isBookingBreakfast(id)?guests*nights:1;
}

export function bookingServiceItems(draft:Pick<Draft,'hotelId'|'rateId'|'search'|'services'>,nights:number,strict=false){
 const guests=draft.search.adults+draft.search.childrenAges.length;
 return draft.services.flatMap(id=>{
  const service=servicesById.get(id);
  if(!service||service.hotelId!==draft.hotelId){
   if(strict)throw Error('Услуга недоступна');
   return [];
  }
  if(bookingServiceIncludedInRate(id,draft.rateId))return [];
  return [{...service,quantity:bookingServiceQuantity(id,guests,nights)}];
 });
}
