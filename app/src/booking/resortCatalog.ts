import {cataloguePhoto} from './cataloguePhotos.ts';
import base from '../../../spec/demo-data.json' with {type:'json'};
import type {Program} from './sanatorium.ts';

export const sourceId='istochnik-23199';
export const sourceHotel={id:sourceId,pricing:'perGuest' as const,name:'Санаторий «Источник»',city:'Железноводск',hotelDiscountBasisPoints:0,checkInTime:'14:00',checkOutTime:'12:00',hotelPointsProgram:false};
export const sourcePhotos='/assets/istochnik/';
export const sourceRooms=['double','twin'].map((bed,index)=>({
 id:'istochnik-'+bed,hotelId:sourceId,title:'Джуниор с '+(index?'двумя раздельными кроватями':'двуспальной кроватью'),maxGuests:3,
}));
// Двухкомнатный семейный номер.
sourceRooms.push({id:'istochnik-family',hotelId:sourceId,title:'Семейный номер',maxGuests:4});
export const sourceRates=sourceRooms.map(room=>({
 id:room.id+'-stay',hotelId:sourceId,roomId:room.id,kind:'standard',nightlyMinor:920000,
 mealPlan:'breakfast',title:'Путёвки по гостям',freeCancellationUntil:'1970-01-01T00:00:00Z',
}));

// Per person in a double room. The booking forms showed these nightly amounts
// on 1–11 Feb 2027, with separate 22–25 Dec 2026 short-stay prices.
// Store the lowest quoted promotion once per program. All amounts in kopecks.
export const essId='essentuki-istochnik',rusId='rus-essentuki',sunId='solnechny-kislovodsk';
export const photo=(name:string)=>'/assets/resorts/'+name+'.jpg';
function program(id:string,name:string,min:number,night:number,image:string,description:string,extra:Partial<Program>={}):Program{
 return {id,name,min,night,photo:photo(image),description,...extra};
}
// «Равновесие» уже есть в демокаталоге. Номера и фотографии остаются его собственными.
export const kazanId='kazan-health';
export const kazanHotel={...base.hotels.find(h=>h.id===kazanId)!,pricing:'perGuest' as const};
export const kazanNight=base.rates.find(r=>r.id==='kazan-health-rate')!.nightlyMinor/2;
const kazanResort={
 minAge:0,included:['Бассейн','Фитнес-центр','Детская комната'],
 programs:[
  program('kazan-rest','Семейный отдых',1,kazanNight,'sun-pool','Отдых без лечения с посещением бассейна и семейными занятиями.',{cancellation:{daysBefore:1,time:'00:00:00'},features:['Семейные занятия'],leisure:true,childNight:330000}),
  {id:'kazan-spa',name:'Спа-отдых',min:1,night:600000,photo:'/assets/hotels/kazan/kazan-health-spa.webp',description:'Посещение спа-зоны для взрослых.',features:['Спа для взрослых'],leisure:true,meal:'Без питания' as const,restriction:'От 18 лет'},
  program('kazan-course','Курс оздоровления',3,650000,'rus-care','Приём врача, лечебная физкультура и занятия в бассейне.',{features:['Приём врача','Лечебная физкультура','Занятия в бассейне'],childMin:4,childNight:390000}),
  program('kazan-sleep','Спокойный сон',5,710000,'sun-spa','Консультация врача, расслабляющий массаж и занятия по релаксации.',{cancellation:{daysBefore:2,time:'14:00:00'},features:['Расслабляющий массаж','Релаксация','Приём врача']}),
  program('kazan-motion','Лёгкость движения',7,780000,'sun-massage','Приём врача, лечебная гимнастика и курс массажа.',{features:['Лечебная гимнастика','Курс массажа','Приём врача'],restriction:'От 18 лет'}),
  program('kazan-kids','Детское оздоровление',5,0,'ess-kids','Осмотр педиатра, детская гимнастика и занятия в бассейне.',{features:['Приём педиатра','Детская гимнастика','Занятия в бассейне'],childOnly:true,childMin:7,childNight:420000}),
 ].map(p=>({...p,meal:p.meal??'Всё включено' as const})),
};
const ess=[
 program('rest','Отдых',3,949000,'ess-rest','Отдых в акватермальном комплексе.',{features:['Акватермальный комплекс'],short:977500,leisure:true}),
 program('ess-health','Здоровье (базовая)',10,1095000,'ess-health','Кислородные ингаляции, локальная магнитотерапия и орошение дёсен минеральной водой.',{features:['Ингаляции','Магнитотерапия','Орошение дёсен']}),
 program('digestion','Лечение заболеваний органов пищеварения',10,1138800,'ess-therapy','Гастроэнтерологическая программа с питьевым курсом минеральной воды.',{features:['Питьевой курс минеральной воды']}),
 program('joints','Здоровье суставов',10,1138800,'ess-massage','Программа для опорно-двигательного аппарата.',{features:['Опорно-двигательный аппарат']}),
 program('immune','Укрепление иммунитета',10,1138800,'ess-health','Специализированная программа укрепления иммунитета.',{features:['Укрепление иммунитета']}),
 program('anti','Антистресс',10,1138800,'ess-rest','Восстановление и отдых при повышенных нагрузках.',{features:['Снятие стресса','Восстановление']}),
 program('energy','Энергия жизни',7,1350500,'ess-massage','Лечебно-оздоровительный курс на семь дней.',{features:['Оздоровительный курс']}),
 program('women','Женское здоровье',10,1138800,'ess-health','Магнитолазеротерапия, цветоритмотерапия и гинекологические орошения.',{features:['Магнитолазеротерапия','Цветоритмотерапия','Гинекологические орошения'],restriction:'Для женщин от 18 лет'}),
 program('men','Мужское здоровье',10,1138800,'ess-therapy','Ректоманоскопия, лекарственные микроклизмы, вакуумная терапия и восходящий душ.',{features:['Вакуумная терапия','Восходящий душ','Ректоманоскопия','Лекарственные микроклизмы'],restriction:'Для мужчин от 18 лет'}),
 program('diabetes','Лечение сахарного диабета',10,1138800,'ess-therapy','Программа с эндокринологическим профилем.',{features:['Эндокринология'],restriction:'От 18 лет'}),
 program('ess-infant','Проживание без места',3,0,'ess-kids','Бесплатное размещение малыша до трёх лет.',{features:['До 3 лет','Без отдельного места'],childOnly:true,leisure:true,childNight:0,childMax:2}),
 program('ess-child','Отдых Детство',3,0,'ess-kids','Детская путёвка без лечебного курса.',{features:['Детский отдых'],childOnly:true,leisure:true,childMin:3,childNight:605170,childShort:623050}),
 program('ess-child-health','Здоровье Детство',10,0,'ess-kids','Детская лечебная программа с семи лет.',{features:['Детская программа','От 7 лет'],childOnly:true,childMin:7,childNight:698245}),
];
const rus=[
 program('wellness','Оздоровительная',3,819000,'rus-care','Трёхразовое диетическое питание, бассейн, тренажёрный зал и кислородный коктейль.',{features:['Кислородный коктейль','Диетическое питание'],leisure:true,short:801000,childShort:400500,childNight:409500,childMin:4,upgrade:108000}),
 program('rus-base','Базовая',10,945000,'rus-treatment','Диагностика и лечение, диетическое питание три раза в день и бассейн.',{features:['Диагностика','Диетическое питание'],childNight:472500,childMin:4,upgrade:108000}),
 program('orvi','СТОП ОРВИ',10,1035000,'rus-spa','Диагностика и лечебные процедуры, трёхразовое диетическое питание и бассейн.',{features:['Диагностика','Лечебные процедуры','Диетическое питание'],showOnShortStay:false,childNight:517500,childMin:4,upgrade:108000}),
 program('rus-lux','Многопрофильная «Люкс»',10,1215000,'rus-treatment','Полное обследование и многопрофильное лечение, трёхразовое диетическое питание и бассейн.',{features:['Полное обследование','Многопрофильное лечение'],upgrade:108000}),
 program('rus-kid','Проживание с питанием',3,0,'rus-standard','Для детей до четырёх лет. Полный пансион без лечения.',{features:['Для детей до 4 лет'],childOnly:true,childMin:1,childMax:3,childNight:409500,leisure:true,upgrade:108000}),
];
const sun=[
 program('holiday','Курортный отдых',2,708000,'sun-pool','Оздоровительный отдых с посещением аквазоны.',{features:['Посещение аквазоны'],leisure:true,childNight:424800,upgrade:84000}),
 program('formula','Формула здоровья',7,780000,'sun-treatment','Базовая санаторно-курортная программа с диагностикой и процедурами.',{features:['Диагностика','Лечебные процедуры'],childMin:4,childNight:468000,upgrade:132000}),
 program('strong','Сильный иммунитет',7,796000,'sun-health','Оздоровительный курс с акцентом на укрепление иммунитета.',{features:['Укрепление иммунитета'],childMin:4,childNight:477600,upgrade:140000}),
 program('spine','Здоровый позвоночник',10,912000,'sun-massage','Профильная программа для спины и позвоночника.',{features:['Здоровье спины'],restriction:'От 18 лет',upgrade:160000}),
 program('anti','Антистресс',10,912000,'sun-spa','Программа восстановления и снятия напряжения.',{features:['Снятие стресса','Восстановление'],restriction:'От 18 лет',upgrade:160000}),
 program('longevity','Активное долголетие',10,840000,'sun-park','Программа оздоровления и поддержания активности.',{features:['Поддержание активности'],restriction:'От 18 лет',upgrade:144000}),
 program('women','Женское здоровье',10,952000,'sun-fitness','Магнитолазеротерапия, цветоритмотерапия и гинекологические орошения.',{features:['Магнитолазеротерапия','Цветоритмотерапия','Гинекологические орошения'],restriction:'Для женщин от 18 лет',upgrade:168000}),
 program('men','Мужское здоровье',10,976000,'sun-care','Ректоманоскопия, лекарственные микроклизмы, вакуумная терапия и восходящий душ.',{features:['Вакуумная терапия','Восходящий душ','Ректоманоскопия','Лекарственные микроклизмы'],restriction:'Для мужчин от 18 лет',upgrade:176000}),
 program('breath','Здоровые органы дыхания',10,1030400,'sun-treatment','Профильная программа для органов дыхания.',{features:['Здоровье органов дыхания'],restriction:'От 18 лет',upgrade:185600}),
];
function room(hotelId:string,id:string,title:string,area:number,photos:string[],beds:string[],upgrade=false){
 return {id,hotelId,title,area,maxGuests:id.endsWith('-family')?4:3,photos:photos.map(photo),beds,upgrade};
}
const double='Одна двуспальная',twin='Две односпальные';
// Демо для размещения вчетвером. Фото и тарифы взяты из двухместных категорий.
function familyRoom(hotelId:string,prefix:string,photoId:string,upgrade=false){
 return room(hotelId,prefix+'-family','Семейный номер',48,[photoId+'2',photoId],[double,'Диван-кровать'],upgrade);
}
const amenities=['Бассейн','Спа','Wi-Fi','Ресторан'];
// Ratings and review counts (including sourceVisual) are a snapshot of
// https://travel.yandex.ru/hotels/stavropol-krai/filter-sanatoriums/
export const extraResorts=[
 {id:essId,rating:5,reviews:1290,name:'Санаторий «Источник» в Ессентуках',city:'Ессентуки',stars:5,address:'ул. Семашко, 6–8',highlight:'Акватермальный комплекс',
  description:'В «Источнике» в Ессентуках есть акватермальный комплекс. Можно выбрать отдых с трёхразовым питанием или лечебную программу для взрослых и детей.',
  url:'https://spaistochnik.ru/booking',phone:'+78002009900',cover:'ess-cover',gallery:['ess-dining','ess-massage'],
  included:['Бассейн','Фитнес-зал','Фитотерапия','Кислородный коктейль'],programs:ess,minAge:0,
  rooms:[room(essId,'ess-double','Стандарт Double',30,['ess-double','ess-double2'],[double]),room(essId,'ess-twin','Стандарт Twin',30,['ess-twin'],[twin]),familyRoom(essId,'ess','ess-double')]},
 {id:rusId,rating:5,reviews:2536,name:'Санаторий «Русь»',city:'Ессентуки',stars:4,address:'ул. Пушкина, 16',highlight:'Бассейн и спа',
  description:'В «Руси» есть бассейн, спа и тренажёрный зал. В оздоровительную путёвку входит трёхразовое диетическое питание.',
  url:'https://ruskmv.ru/booking/',phone:'+78005551140',cover:'rus-cover',gallery:['rus-care','rus-spa'],
  included:['Тренажёрный зал','Теннисный корт','Автопарковка','Интернет','Бассейн'],programs:rus,minAge:1,
  rooms:[room(rusId,'rus-standard','Стандарт',22,['rus-standard','rus-standard2'],[twin]),room(rusId,'rus-plus','Стандарт Плюс',22,['rus-plus','rus-plus2'],[double],true),familyRoom(rusId,'rus','rus-plus',true)]},
 {id:sunId,rating:5,reviews:3972,name:'Санаторий «Солнечный»',city:'Кисловодск',stars:4,address:'ул. Куйбышева, 66, стр. 1',highlight:'Аквазона с бассейном',
  description:'В «Солнечном» в Кисловодске есть аквазона с бассейном. Для гостей организован полный пансион в зале «Гостиный двор».',
  url:'https://www.san-solnechniy.com/bronirovanie',phone:'+78005007740',cover:'sun-cover',gallery:['sun-pool','sun-spa'],
  included:['Тренажёрный зал','Бассейн','Развлекательная программа','Бювет с минеральной водой'],programs:sun,minAge:0,
  rooms:[room(sunId,'sun-standard','Стандарт',22,['sun-standard','sun-standard2'],[twin]),room(sunId,'sun-junior','Джуниор Сюит',26,['sun-junior','sun-junior2'],[double],true),familyRoom(sunId,'sun','sun-junior',true)]},
].map(r=>({...r,hotel:{id:r.id,name:r.name,city:r.city,pricing:'perGuest' as const,hotelDiscountBasisPoints:0,checkInTime:'14:00',checkOutTime:'12:00',hotelPointsProgram:false},
 visual:{styles:['Спа','С детьми'],location:r.city,address:r.address,distance:r.highlight,stars:r.stars,rating:r.rating,reviews:r.reviews,amenities,photos:[r.cover,...r.gallery,...r.rooms.map(room=>room.id)].map(photo).concat(cataloguePhoto(r.id)),description:r.description},
 facets:{type:'Санаторий',district:r.city,network:r.id===essId?'Источник':r.name,bonuses:[],amenities,booking:['Можно с детьми'],parking:[],payment:['Онлайн','Оплата картой']}}));
export const extraResort=(id?:string)=>extraResorts.find(r=>r.id===id);
export const resortDetails=(id?:string)=>id===kazanId?kazanResort:extraResort(id);
export const extraRooms=extraResorts.flatMap(r=>r.rooms);
export const extraRoom=(id?:string)=>extraRooms.find(r=>r.id===id);
export const extraRates=extraResorts.flatMap(r=>r.rooms.map(room=>({
 id:room.id+'-stay',hotelId:r.id,roomId:room.id,kind:'standard',
 nightlyMinor:r.programs[0].night+(room.upgrade?r.programs[0].upgrade??0:0),
 mealPlan:'full_board',title:'Путёвки по гостям',freeCancellationUntil:'1970-01-01T00:00:00Z',
})));
