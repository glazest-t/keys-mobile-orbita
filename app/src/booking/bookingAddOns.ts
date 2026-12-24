import {severnayaId,severnayaImage,severnayaBreakfastMinor} from './severnaya.ts';
import {prechistenkaId,houseImage,prechistenkaBreakfastMinor} from './prechistenka.ts';
import {mirasId,mirasImage,mirasBreakfastMinor} from './miras.ts';
import {kazanId} from './resortCatalog.ts';
import {sourceId,isResort} from './sanatorium.ts';
import data from '../../../spec/demo-data.json' with {type:'json'};
import type {Draft} from './model.ts';
import {bookingCatalog,catalogRateById,travelPlanRate} from './travelPlanCatalog.ts';
import {hotelFacets,mealIncludesBreakfast} from './searchFacets.ts';
import {formatMoney} from './formatMoney.ts';

export type BookingService=(typeof data.services)[number];
type Details={
 title:string;category:'Еда'|'Отдых'|'Транспорт'|'Проживание';icon:string;image:string;featured?:boolean;
 description:string;unit:string;caption:string;quantityUnit?:string;amendmentOnly?:boolean;
};
const offers={
 transfer:{title:'Трансфер до места проживания',category:'Транспорт',icon:'transfer',image:'assets/services/transfer.webp',unit:'За одну поездку',caption:'Машина с водителем',description:'Водитель встретит вас на вокзале или в аэропорту и отвезёт до места проживания. Место и время встречи можно уточнить после бронирования.',unitPriceMinor:220000},
 guide:{title:'Индивидуальная экскурсия',category:'Отдых',icon:'route',image:'assets/services/guide.webp',unit:'За одну экскурсию',caption:'Прогулка с местным гидом',description:'Пешая прогулка с местным гидом для вашей компании. Маршрут и время можно согласовать заранее.',unitPriceMinor:240000},
 cleaning:{title:'Дополнительная уборка',category:'Проживание',icon:'cleaning',image:'assets/services/cleaning.webp',unit:'За одну уборку',caption:'Уборка во время проживания',description:'Одна уборка во время проживания. Время можно согласовать с хозяином после бронирования.',unitPriceMinor:95000},
 groceries:{title:'Набор продуктов к заезду',category:'Еда',icon:'restaurant',image:'assets/services/groceries.webp',unit:'За один набор',caption:'К вашему заезду',description:'К заезду подготовят воду, чай, фрукты и продукты для лёгкого перекуса.',unitPriceMinor:135000},
 linen:{title:'Дополнительный комплект белья',category:'Проживание',icon:'linen',image:'assets/services/linen.webp',unit:'За один комплект',caption:'Постельное бельё',description:'Один дополнительный комплект свежего постельного белья. Его подготовят к вашему заезду.',unitPriceMinor:45000},
 towels:{title:'Дополнительный комплект полотенец',category:'Проживание',icon:'towels',image:'assets/services/towels.webp',unit:'За один комплект',caption:'Два полотенца',description:'Два дополнительных полотенца для вашего проживания. Их можно получить после заселения.',unitPriceMinor:25000},
 laundry:{title:'Стирка вещей',category:'Проживание',icon:'laundry',image:'assets/services/laundry.webp',unit:'За одну загрузку',caption:'До 4 кг',description:'Одна загрузка белья и одежды весом до 4 кг. Уточните время, когда можно сдать вещи.',unitPriceMinor:65000},
 picnic:{title:'Корзина для пикника',category:'Еда',icon:'picnic',image:'assets/services/picnic.webp',unit:'За одну корзину на двоих',caption:'Набор на двоих',description:'Перекус на двоих, вода и фрукты в дорогу. Корзину подготовят к согласованному времени.',unitPriceMinor:180000},
 games:{title:'Набор настольных игр',category:'Отдых',icon:'board-games',image:'assets/services/games.webp',unit:'За один набор на время проживания',caption:'На время проживания',description:'Набор настольных игр для компании на весь срок проживания. Его можно забрать при заселении.',unitPriceMinor:45000},
 breakfast:{title:'Завтрак',category:'Еда',icon:'cafe',image:'assets/services/buffet.webp',featured:true,unit:'За гостя в день',caption:'За гостя в день',description:'Завтрак для всех гостей каждое утро. Меню и время подачи можно уточнить после бронирования.',unitPriceMinor:85000},
 dinner:{title:'Ужин в ресторане',category:'Еда',icon:'restaurant',image:'brand/ideas/covers/gastro.webp',featured:true,unit:'За один сет на двоих',caption:'Сет на двоих',description:'Один ужин на двоих в ресторане отеля. Время и состав меню можно уточнить после бронирования.',unitPriceMinor:340000},
 cosmetics:{title:'Косметический набор',category:'Проживание',icon:'towels',image:'assets/services/cosmetics.webp',unit:'За один набор',quantityUnit:'за набор',caption:'Шампунь, гель и крем',description:'Дополнительный набор косметики для душа и ухода за телом.',unitPriceMinor:45000},
 bouquet:{title:'Букет цветов',category:'Проживание',icon:'gift',image:'assets/services/bouquet.webp',unit:'За один букет',quantityUnit:'за букет',caption:'В номер к заезду',description:'Букет сезонных цветов поставят в номер к вашему приезду.',unitPriceMinor:250000},
 spa:{title:'Расслабляющий массаж',category:'Отдых',icon:'spa',image:'assets/services/massage.webp',featured:true,unit:'За один сеанс',quantityUnit:'за сеанс',caption:'50 минут',description:'Один сеанс массажа для гостя. Время можно согласовать со спа-центром после бронирования.',unitPriceMinor:320000},
 fitness:{title:'Занятие с тренером',category:'Отдых',icon:'fitness',image:'assets/services/fitness.webp',unit:'За одно занятие',caption:'В фитнес-зале · 45 минут',description:'Индивидуальная тренировка в фитнес-зале. Уровень нагрузки и время занятия можно согласовать с тренером.',unitPriceMinor:160000},
} satisfies Record<string,Details&{unitPriceMinor:number}>;
export type BookingAddOnKind=keyof typeof offers;

const mirasOffers:Partial<Record<BookingAddOnKind,Details&{unitPriceMinor:number}>>={
 breakfast:{...offers.breakfast,unitPriceMinor:mirasBreakfastMinor,image:'assets/services/kazan-buffet.webp',title:'Завтрак «шведский стол»',description:'Каждое утро с 07:00 до 11:00 в ресторане «Яр» на первом этаже. Завтрак добавится для всех гостей на каждый день проживания.'},
 dinner:{...offers.dinner,image:mirasImage('restaurant').slice(1),description:'Ужин на двоих в ресторане «Яр». В сет входят токмач, утка и губадия. Время ужина можно выбрать после бронирования.'},
 spa:{...offers.spa,image:'assets/services/kazan-massage.webp'},
};
const houseOffers:typeof mirasOffers={
 breakfast:{...offers.breakfast,unitPriceMinor:prechistenkaBreakfastMinor,image:'assets/services/moscow-buffet.webp',title:'Завтрак «шведский стол»',description:'Каждое утро с 07:00 до 11:00 в ресторане «Ирис» на первом этаже. Завтрак добавится на все дни для каждого гостя.'},
 dinner:{...offers.dinner,unitPriceMinor:760000,image:houseImage('dinner').slice(1),description:'Ужин на двоих в ресторане «Ирис». В меню салат, судак со спаржей или бефстроганов с белыми грибами и медовик. Время ужина можно согласовать с рестораном.'},
 spa:{...offers.spa,image:'assets/services/moscow-massage.webp',unitPriceMinor:520000},
 guide:{...offers.guide,image:'assets/services/moscow-guide.webp',featured:true,title:'Прогулка по Хамовникам',description:'Гид встретит вас в лобби и проведёт по переулкам Пречистенки и Остоженки. О времени прогулки договоритесь после бронирования.'},
 fitness:{...offers.fitness,image:'assets/services/moscow-fitness.webp',featured:true},
};
const severnayaOffers:typeof mirasOffers={
 breakfast:{...offers.breakfast,unitPriceMinor:severnayaBreakfastMinor,image:'assets/services/spb-buffet.webp',title:'Завтрак «шведский стол»',description:'Каждое утро с 07:00 до 11:00 в ресторане «Камертон» на первом этаже. Завтрак добавится на все дни для каждого гостя.'},
 dinner:{...offers.dinner,unitPriceMinor:680000,image:severnayaImage('dinner').slice(1),description:'Ужин на двоих в ресторане «Камертон». В сет входят салат, форель с молодым картофелем и тарталетки с чёрной смородиной. Время ужина можно согласовать с рестораном.'},
 spa:{...offers.spa,image:'assets/services/spb-massage.webp',unitPriceMinor:490000},
 guide:{...offers.guide,image:'assets/services/spb-guide.webp',featured:true,title:'Пешая прогулка по набережным',description:'За полтора часа гид покажет мосты и особняки на Мойке. Встреча в лобби, время можно согласовать после бронирования.'},
 fitness:{...offers.fitness,image:'assets/services/spb-fitness.webp',featured:true},
};
const cityOffers=new Map([[mirasId,mirasOffers],[prechistenkaId,houseOffers],[severnayaId,severnayaOffers]]);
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
const hotelsWithBreakfast=new Set(data.rates.filter(rate=>rate.mealPlan==='breakfast').map(rate=>rate.hotelId));
const detailsById=new Map<string,Details&{kind:BookingAddOnKind}>([
 ['sea-transfer',{kind:'transfer',title:'Трансфер из аэропорта',category:'Транспорт',icon:'transfer',image:offers.transfer.image,description:'Поездка из аэропорта в отель на автомобиле. Время в пути зависит от дорожной обстановки. Данные рейса и время встречи можно уточнить в чате с отелем.',unit:'За одну поездку',caption:'Аэропорт → отель'}],
 ['sea-dinner',{kind:'dinner',title:'Ужин в ресторане',category:'Еда',icon:'restaurant',featured:true,image:'assets/services/mantera-dinner.webp',description:'Ужин в ресторане отеля: сет на двоих. Стоимость включает один сет для двух гостей, независимо от длительности проживания. Время посещения и состав меню можно уточнить у отеля.',unit:'За один сет на двоих',caption:'Сет на двоих'}],
 ['sea-spa',{kind:'spa',title:'Спа-программа',category:'Отдых',icon:'spa',image:'assets/services/spa.webp',featured:true,description:'Два часа отдыха в термальной зоне отеля. Услуга включает одно посещение; дополнительные посещения не входят в стоимость. Удобное время и правила посещения можно уточнить у отеля.',unit:'За одно посещение',caption:'Термы · 2 часа'}],
 ['sea-breakfast',{kind:'breakfast',title:'Завтрак «шведский стол»',category:'Еда',icon:'cafe',image:offers.breakfast.image,featured:true,description:'Завтрак «шведский стол» в ресторане отеля. При добавлении в бронирование завтраки рассчитываются на всех гостей и каждый день проживания. Приходите в любое время в часы работы ресторана.',unit:'За гостя в день',caption:'За гостя в день'}],
]);
const hotelsWithExistingAddOns=new Set(data.services.filter(service=>detailsById.has(service.id)).map(service=>service.hotelId));

// Prices and assortments are demonstration data; amenities limit services that require on-site facilities.
const generated=bookingCatalog.hotels.flatMap(({id:hotelId}):BookingService[]=>{
 if(isResort(hotelId)&&hotelId!==kazanId){
  const id=hotelId===sourceId?'istochnik-transfer':hotelId+'-transfer',title='Трансфер в санаторий';
  const {unitPriceMinor,...info}=offers.transfer;
  detailsById.set(id,{...info,title,kind:'transfer',caption:'Для всех гостей'});
  return [{id,hotelId,title,unitPriceMinor:200000}];
 }
 const existing=hotelsWithExistingAddOns.has(hotelId);
 const facets=hotelFacets(hotelId);
 const type=facets?.type??'Гостиница';
 const amenities:readonly string[]=facets?.amenities??[];
 const restaurant=amenities.includes('Ресторан');
 const kinds:BookingAddOnKind[]=existing?[]:[
  ...(presets[type]??presets['Гостиница']),
  ...(restaurant||hotelsWithBreakfast.has(hotelId)?['breakfast'] as const:[]),
  ...(restaurant?['dinner'] as const:[]),
  ...(amenities.includes('Спа')?['spa'] as const:[]),
  ...(amenities.includes('Фитнес-центр')?['fitness'] as const:[]),
  ...(amenities.includes('Прачечная')?['laundry'] as const:[]),
 ];
 // The original Mantera spa pass covers the thermal area, not massage.
 const extras:BookingAddOnKind[]=['cosmetics',...(hotelId==='orbit-sea'?['spa'] as const:[]),'bouquet'];
 return [...kinds,...extras].map(kind=>{
  const id=`add-on-${hotelId}-${kind}`;
  const {unitPriceMinor,...details}=cityOffers.get(hotelId)?.[kind]??offers[kind];
  detailsById.set(id,{...details,kind,amendmentOnly:extras.includes(kind)});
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

export function availableBookingAddOns(draft:Pick<Draft,'hotelId'|'rateId'|'spa'>,scope:'booking'|'amendment'='booking'){
 return bookingServices.filter(service=>{
  if(service.hotelId!==draft.hotelId)return false;
  const details=bookingAddOnDetails(service.id);
  if(draft.spa&&draft.hotelId===kazanId&&details&&['breakfast','dinner','fitness'].includes(details.kind))return false;
  return details&&(!details.amendmentOnly||scope==='amendment')&&!bookingServiceIncludedInRate(service.id,draft.rateId);
 });
}

export const maxServiceQuantity=99;
export function bookingServiceQuantity(id:string,guests:number,nights:number,quantities?:Draft['serviceQuantities']){
 if(isBookingBreakfast(id))return guests*nights;
 return bookingAddOnDetails(id)?.quantityUnit?quantities?.[id]??1:1;
}

export function bookingServiceLabel(id:string,quantities?:Draft['serviceQuantities']){
 const title=servicesById.get(id)?.title||id;
 return bookingAddOnDetails(id)?.quantityUnit?title+' × '+(quantities?.[id]??1):title;
}

export function bookingServiceBreakdown({id,quantity,unitPriceMinor}:BookingService&{quantity:number}){
 return bookingAddOnDetails(id)?.quantityUnit?`${quantity} × ${formatMoney(unitPriceMinor)}`:undefined;
}

export function bookingServiceItems(draft:Pick<Draft,'hotelId'|'rateId'|'search'|'services'|'serviceQuantities'>,nights:number,strict=false){
 const guests=draft.search.adults+draft.search.childrenAges.length;
 if(strict)for(const [id,count] of Object.entries(draft.serviceQuantities??{})){
  if(!draft.services.includes(id)||!bookingAddOnDetails(id)?.quantityUnit||!Number.isInteger(count)||count<1||count>maxServiceQuantity){
   throw Error('Проверьте количество услуг');
  }
 }
 return draft.services.flatMap(id=>{
  const service=servicesById.get(id);
  if(!service||service.hotelId!==draft.hotelId){
   if(strict)throw Error('Услуга недоступна');
   return [];
  }
  if(bookingServiceIncludedInRate(id,draft.rateId))return [];
  return [{...service,quantity:bookingServiceQuantity(id,guests,nights,draft.serviceQuantities)}];
 });
}
