import {cataloguePhoto} from './cataloguePhotos.ts';
import type {HotelFacilityGroup} from './manteraFacilities.ts';
import type {HotelReview} from './presentation.ts';

// Вымышленный отель. Все фотографии созданы для локального прототипа.
export const mirasId='kazan-miras';
export const mirasAddress='улица Сибгата Хакима, 9Б';
export const mirasBreakfastMinor=150000;
export const mirasRestaurant='Ресторан «Яр»';
const shots={
 exterior:['Отель на берегу Казанки','Территория'],
 deluxe:['Делюкс с видом на Казанку','Спальня'],
 pool:['Крытый бассейн','Бассейн'],
 entrance:['Главный вход','Территория'],
 lobby:['Лобби','Интерьер'],
 breakfast:['Завтрак с видом на Казанку','Ресторан'],
 suite:['Спальня панорамного люкса','Спальня'],
 terrace:['Летняя терраса','Территория'],
 restaurant:[mirasRestaurant,'Ресторан'],
 hammam:['Мраморный хаммам','Спа'],
 classic:['Классик с видом на сад','Спальня'],
 garden:['Сад во внутреннем дворе','Балкон и вид'],
 salon:['Гостиная люкса','Интерьер'],
 bath:['Ванная с окном','Ванная'],
 view:['Вид на Казанский кремль','Балкон и вид'],
 fitness:['Тренажёрный зал','Спорт'],
 shower:['Ванная с душевой кабиной','Ванная'],
 coffee:['Кофейный уголок','Интерьер'],
 desk:['Рабочее место','Интерьер'],
 linen:['Халаты и тапочки','Интерьер'],
};
type Shot=keyof typeof shots;
export const mirasImage=(key:Shot|'promenade'|'pier'|'gallery')=>key==='entrance'?cataloguePhoto(mirasId):'/assets/hotels/kazan/kazan-miras-'+key+'.webp';
function photo(key:Shot){
 const [label,category]=shots[key];
 return {src:mirasImage(key),label,category};
}
const roomShots:Shot[]=['deluxe','classic','suite','salon','bath','shower','coffee','desk','linen'];
export const mirasGallery=(Object.keys(shots) as Shot[]).map(key=>({
 ...photo(key),category:roomShots.includes(key)?'Номера':key==='garden'||key==='view'?'Территория':shots[key][1],
}));
export const mirasVisual={
 styles:['Дизайн','Спа','Гастро','Тихое место','С детьми'],
 location:'Казань',address:mirasAddress,distance:'На берегу Казанки',
 stars:5,rating:4.9,reviews:186,
 amenities:['Бассейн','Спа','Ресторан','Завтрак','Терраса','Фитнес-центр','Парковка','Wi-Fi','Детская комната','Рабочее место'],
 photos:mirasGallery.map(p=>p.src),
 description:'Отель стоит на берегу Казанки, напротив Казанского кремля. Окна делюксов и люксов выходят на реку, а номеров «Классик» — в тихий сад. В ресторане «Яр» по утрам пекут эчпочмаки, летом завтрак подают и на террасе. Для гостей открыты 20-метровый бассейн и мраморный хаммам.',
};
function room(view:string,floor:string,description:string,...keys:Shot[]){
 return {view,floor,description,balcony:false,photos:keys.map(photo)};
}
export const mirasRooms:Record<string,ReturnType<typeof room>|undefined>={
 'kazan-miras-classic':room('Вид на сад','2–4 этажи','Две односпальные кровати, письменный стол у окна и ванная с тропическим душем. Окна выходят во внутренний двор.',
  'classic','garden','shower','desk','coffee','linen'),
 'kazan-miras-deluxe':room('Вид на Казанку','3–5 этажи','Можно завтракать у панорамного окна с видом на реку. В номере большая двуспальная кровать, столик на двоих и ванная с окном. По запросу поставим дополнительную кровать для третьего гостя.',
  'deluxe','view','bath','coffee','desk','linen'),
 'kazan-miras-suite':room('Вид на Казанский кремль','6 этаж','Угловой люкс с отдельной спальней и гостиной. В гостиной есть обеденный стол на четверых и раскладной диван на двоих. Из спальни и ванной видна Казанка.',
  'suite','salon','view','bath','desk','coffee','linen'),
};

export const mirasFacilityPhotos:Record<string,string[]>={
 pool:[mirasImage('pool')],spa:[mirasImage('hammam'),mirasImage('pool')],
 restaurant:[mirasImage('restaurant'),mirasImage('terrace')],breakfast:[mirasImage('breakfast'),mirasImage('restaurant')],
 terrace:[mirasImage('terrace'),mirasImage('garden')],fitness:[mirasImage('fitness')],
};
export const mirasFacilities:HotelFacilityGroup[]=[
 {title:'Основные удобства',icon:'hotel-building',items:[
  {label:'Стойка регистрации',tags:['Круглосуточно']},
  {label:'Wi-Fi',tags:['Бесплатно','На всей территории']},
  {label:'Камера хранения',tags:['Бесплатно'],description:'Оставьте вещи до заселения или после выезда у стойки регистрации.'},
  {label:'Сад во внутреннем дворе',tags:['Скамейки','Места для отдыха']},
 ]},
 {title:'Питание и рестораны',icon:'restaurant',items:[
  {label:'Завтрак «шведский стол»',tags:['07:00–11:00','1 этаж'],description:'Выпечка из собственной пекарни, каши, фрукты и блюда из яиц на заказ.'},
  {label:mirasRestaurant,tags:['Татарская кухня','Детское меню','Летняя терраса'],description:'На ужин подают токмач, запечённую утку и губадию. По тарифу с полупансионом ужин включён.'},
  {label:'Доставка завтрака в номер',tags:['Платно','По заказу']},
 ]},
 {title:'Спа и спорт',icon:'spa',items:[
  {label:'Крытый бассейн',tags:['Бесплатно','20 м','С подогревом','07:00–22:00'],description:'Полотенца выдают у входа. У окон стоят шезлонги.'},
  {label:'Хаммам',tags:['Бесплатно','09:00–22:00']},
  {label:'Массаж',tags:['Платно','По записи']},
  {label:'Тренажёрный зал',tags:['Бесплатно','Круглосуточно'],description:'Беговые дорожки, гантели и зона для растяжки.'},
 ]},
 {title:'Для детей',icon:'kids-room',items:[
  {label:'Детская комната',tags:['Бесплатно','С родителями'],description:'Книги, настольные игры и стол для рисования.'},
  {label:'Детская кроватка',tags:['По запросу','Бесплатно']},
  {label:'Стульчики в ресторане',tags:['Бесплатно']},
 ]},
 {title:'Транспорт',icon:'car',items:[
  {label:'Подземная парковка',tags:['Бесплатно','Для гостей'],description:'Въезд со стороны улицы Сибгата Хакима.'},
  {label:'Трансфер из аэропорта',tags:['Платно','По заказу']},
  {label:'Вызов такси',tags:['Круглосуточно']},
 ]},
 {title:'Услуги отеля',icon:'reception',items:[
  {label:'Экскурсии по Казани',tags:['Платно','По записи']},
  {label:'Уборка номера',tags:['Ежедневно','По запросу']},
  {label:'Прачечная',tags:['Платно']},
  {label:'Утюг и гладильная доска',tags:['В номере']},
 ]},
 {title:'Доступность и безопасность',icon:'accessible',items:[
  {label:'Вход без ступеней',tags:['Со стороны улицы']},
  {label:'Лифт',tags:['С парковки на все этажи']},
  {label:'Доступные номера',tags:['Широкие дверные проёмы','Поручни в ванной']},
  {label:'Охрана',tags:['Круглосуточно']},
 ]},
];

export const mirasReviews:HotelReview[]=[
 {name:'Алия М.',date:'18 августа · пара · 3 ночи',score:'5,0',tags:['Номера','Еда','Спа'],photos:[mirasImage('deluxe'),mirasImage('breakfast'),mirasImage('view')],
  text:'Первый вечер собирались гулять по центру, но в итоге остались у окна. Сначала по реке шли парусники, потом на другом берегу зажглась подсветка кремля. Из нашего делюкса было видно даже башню Сююмбике.\n\nУтром успели поплавать до завтрака. В семь в бассейне нас было трое, полотенца выдали на месте. А за горячими эчпочмаками в «Яр» мы потом возвращались каждое утро.\n\nЕсли хочется сесть на террасе у воды, приходите пораньше. В воскресенье после десяти свободный столик нашёлся только в зале.',
  reply:'Алия, спасибо за рассказ! Передадим ваши слова нашим пекарям. Будем рады снова встретить вас в Казани.'},
 {name:'Роман Т.',date:'12 августа · с детьми · 4 ночи',score:'4,8',tags:['Номера','Бассейн','Сервис'],photos:[mirasImage('salon'),mirasImage('pool')],
  text:'Брали люкс на четверых. Детям разложили диван в гостиной ещё до нашего приезда, а мы могли закрыть дверь в спальню. Вечером в бассейне многолюдно, зато утром у детей была целая дорожка.'},
 {name:'Вера С.',date:'29 июля · одна · 2 ночи',score:'4,9',tags:['Тишина','Номера'],photos:[mirasImage('classic'),mirasImage('garden')],
  text:'Попросила тихий номер и получила ключ от «Классика» во двор. Под окном берёзы и гортензии. Работала за столом до вечера, связь ни разу не оборвалась.'},
 {name:'Тимур К.',date:'21 июля · пара · 2 ночи',score:'4,5',tags:['Еда','Расположение'],photos:[mirasImage('terrace')],
  text:'На закате на террасе очень красиво. До старого города нужно ехать через реку, учтите это, если у вас утренняя экскурсия.'},
 {name:'Елена В.',date:'14 июля · одна · 3 ночи',score:'5,0',tags:['Спа','Сервис'],photos:[mirasImage('hammam')],
  text:'После долгой прогулки зашла в хаммам. Понравилось, что можно просто прийти в халате из номера. На массаж лучше записаться с утра.'},
 {name:'Ильдар Б.',date:'30 июня · пара · 1 ночь',score:'4,6',tags:['Транспорт','Сервис'],photos:[],
  text:'Въезд в паркинг заметили со второго раза. Зато из него на лифте сразу поднялись в лобби, чемоданы по улице не катили.',
  reply:'Ильдар, спасибо за подсказку. Въезд со стороны улицы Сибгата Хакима. Обсудим с коллегами, где добавить указатель.'},
];
