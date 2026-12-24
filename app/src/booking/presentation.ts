import {importedHotel} from './importedHotels.ts';
import {cataloguePhoto,cataloguePair,isCataloguePhoto} from './cataloguePhotos.ts';
import {cityHotelVisuals,cityHotelProfile} from './cityHotelProfiles.ts';
import {extraResort} from './resortCatalog.ts';
import {sourceVisual,sourceId} from './sanatorium.ts';
import {editorialText} from '../../../prototype/domain/editorialText.mjs';
import editorial from '../../../spec/hotel-editorial.json' with {type:'json'};
import highlights from '../../../spec/hotel-highlights.json' with {type:'json'};
import type {PrototypeText} from '../prototypeText.ts';
import {hotelDistanceToCityCenterMeters} from '../maps/locations.ts';
import {addedVisuals,hotelSearchSource} from './searchFacets.ts';
import {tripIdeaHotel} from './tripIdeaCatalog.ts';
// Visual content follows «Все экраны». Prices, inventory and all bookings remain demo data.
// The hotel's cover is served locally so contrast can be measured on the image.
// Source: https://mantera.ru/upload/iblock/085/k3rkzcqoh8t9b345pyoiz36iafe9ouro.jpg
export const MANTERA_COVER='/assets/hotels/mantera-lobby.jpg';
const asset=(name:string)=>'/brand/assets/assets/'+name;
type HotelVisual={styles:string[];location:string;address:string;distance:string;distanceToCenter?:string;stars:number;rating:number;reviews:number;amenities:string[];photos:string[];description:string;editedDescription?:string};
export const visuals:Record<string,HotelVisual>={
 ...cityHotelVisuals,
 'orbit-sea':{styles:["Тихое место", "У моря", "Спа", "С детьми", "Гастро"],location:'Сочи · Сириус',address:'Голубая улица, 1а',distance:'200 м до моря',stars:5,rating:4.8,reviews:214,amenities:['Завтрак','Бассейн','Спа','Ресторан','Парковка','Wi-Fi','Рабочее место'],photos:[MANTERA_COVER,cataloguePhoto('orbit-sea'),asset('next-trip.jpg'),asset('maidens-premium-king.jpg'),asset('room-suite-2.jpg')],description:'Курорт на первой линии: свой пляж, спа с термами и четыре ресторана.'},
 'pine-sochi':{styles:["Тихое место", "С детьми"],location:'Сочи',address:'Курортный район',distance:'6 км до центра',stars:4,rating:4.7,reviews:168,amenities:['Завтрак','Парковка','Wi-Fi','Можно с питомцем','Рабочее место'],photos:cataloguePair('pine-sochi'),description:'Спокойный отдых среди зелени. Просторные номера и завтраки в ресторане.'},
 'lighthouse-sochi':{styles:["У моря", "Дизайн", "С детьми", "Гастро"],location:'Сочи',address:'Приморский район',distance:'400 м до моря',distanceToCenter:'1,2 км до центра',stars:4,rating:4.9,reviews:96,amenities:['Завтрак','Бассейн','Ресторан','Wi-Fi'],photos:cataloguePair('lighthouse-sochi'),description:'Светлые номера рядом с морем. Бассейн и прогулки по набережной.'},
 'orbit-city':{styles:["Дизайн", "Спа"],location:'Москва',address:'Центральный район',distance:'В центре города',stars:5,rating:4.8,reviews:112,amenities:['Завтрак','Спа','Wi-Fi'],photos:cataloguePair('orbit-city'),description:'Отель для знакомства с городом и деловых поездок.'},
 'orbit-forest':{styles:["Тихое место", "С детьми"],location:'Санкт-Петербург',address:'Курортный район',distance:'Рядом с парком',distanceToCenter:'34 км до центра',stars:4,rating:4.7,reviews:84,amenities:['Завтрак','Парковка','Wi-Fi','Можно с питомцем','Рабочее место'],photos:cataloguePair('orbit-forest'),description:'Семейный отдых рядом с парком и прогулочными маршрутами.'},
};
Object.assign(visuals,addedVisuals);
export function hotelVisual(id:string):HotelVisual{
 if(id===sourceId)return sourceVisual;
 const resort=extraResort(id);if(resort)return resort.visual;
 const visual:HotelVisual=tripIdeaHotel(id)?.visual??visuals[id]??visuals['orbit-sea'];
 if(!visual.editedDescription)return visual;
 return {...visual,description:editorialText('hotel-description',visual.description,visual.editedDescription)};
}
function hasSourcePhotos(id:string){
 return id==='orbit-sea'||!!importedHotel(id)||!!hotelSearchSource(id);
}
export function hotelGalleryPhoto(id:string,src:string,index:number){
 if(hasSourcePhotos(id)){
  if(isCataloguePhoto(src))return {src,label:'Иллюстрация отеля',category:'Иллюстрации',illustrative:true};
  return {src,label:src===MANTERA_COVER?'Лобби отеля':'Фото отеля',category:'Все фото'};
 }
 if(isCataloguePhoto(src)){
  if(id.startsWith('trip-idea-table-')&&src.endsWith('-room.webp'))return {src,label:'Гостиная',category:'Интерьер'};
  if(id==='kazan-apartment'||src.endsWith('-room.webp'))return {src,label:'Интерьер',category:'Номера'};
  return {src,label:'Вид снаружи',category:'Территория'};
 }
 return {src,label:index?'Фото отеля':'Отель',category:index?'Интерьер':'Территория'};
}
export function hotelCenterDistance(id:string,city:string){
 const {distance,distanceToCenter}=hotelVisual(id);
 const caption=distanceToCenter??(distance.includes('центр')?distance:undefined);
 if(caption)return caption.replace(/(\d) (км|м)/u,'$1\u00a0$2');
 const meters=hotelDistanceToCityCenterMeters(id,city);
 if(meters===undefined)return '';
 const rounded=Math.round(meters/100)*100;
 if(rounded===0)return 'В центре города';
 const value=rounded<1000?`${rounded}\u00a0м`:`${(rounded/1000).toLocaleString('ru-RU',{maximumFractionDigits:1})}\u00a0км`;
 return `≈\u00a0${value} до центра`;
}
const hotelHighlights:Partial<Record<string,string|Record<PrototypeText,string>>>=highlights;
export function hotelHighlight(id:string,mode:PrototypeText){
 const resort=extraResort(id);
 if(resort)return mode==='edited'?(resort.city==='Кисловодск'?'Тёплый бассейн':resort.stars===5?'Релакс в спа':'Детям тут раздолье'):resort.highlight;
 if(id===sourceId)return mode==='edited'?'Горы как на ладони':'Вид на горы';
 const label=hotelHighlights[id];
 return typeof label==='object'?label[mode]:label;
}
/** Break at the nearest word boundary so the sticker can size to its widest line. */
export function hotelStickerText(label:string){
 const text=label.replace(/(^| )(в|с|на|под|до) /giu,'$1$2\u00a0').replace('как ','как\u00a0').replace(' —','\u00a0—');
 if(text.length<18)return text;
 const middle=(text.length-1)/2;
 let split=-1;
 for(let i=0;i<text.length;i++){
  if(text[i]===' '&&Math.abs(i-middle)<Math.abs(split-middle))split=i;
 }
 return split<0?text:text.slice(0,split)+'\n'+text.slice(split+1);
}
export function hotelStarLabel(stars:number|undefined){
 if(stars===undefined||!Number.isInteger(stars)||stars<1||stars>5)return null;
 return `${stars} ${stars===1?'звезда':stars<5?'звезды':'звёзд'}`;
}
export type HotelReview = {name:string;date:string;score:string;text:string;tags:string[];photos?:string[];reply?:string};
export const reviewExamples:HotelReview[]=[
 {name:'Анна',date:'18 августа · пара · 5 ночей',score:'4,8',text:`Завтраки отличные, море в двух шагах. Номер тихий, хотя окна на парк. Отдыхали вдвоём пять ночей и успели оценить отель в разное время дня. Приехали немного раньше заселения: вещи оставили на хранение и отправились гулять. Когда вернулись, номер уже был готов, а сотрудники рассказали, где проходят завтраки и как пройти к бассейну.

В номере понравились удобная кровать, плотные шторы и мягкое освещение вечером. Чемоданы удалось убрать так, чтобы они не мешали проходу. Уборка была аккуратной, полотенца меняли вовремя. Один раз попросили дополнительную подушку — принесли довольно быстро. На завтраках хороший выбор: были горячие блюда, фрукты и выпечка, поэтому за несколько дней питание не надоело.

Из небольших замечаний: в выходной утром в ресторане было больше людей, чем обычно, и пришлось немного подождать свободный стол. Ещё хотелось бы больше крючков для вещей в ванной. Это не испортило отдых, но такие мелочи сделали бы проживание удобнее.

Больше всего запомнились вечерние прогулки и возможность спокойно отдохнуть после насыщенного дня. Для следующей поездки с удовольствием рассмотрим этот отель снова. Прикрепила несколько фотографий, чтобы было проще представить атмосферу.`,reply:'Анна, спасибо за отзыв! Рады, что вам понравились завтраки и расположение отеля. Будем ждать вас снова.',tags:['Еда','Тишина','Номера']},
 {name:'Максим',date:'2 августа · с детьми · 7 ночей',score:'4,5',text:'Спа с термами — лучшее в отеле. До Олимпийского парка дошли пешком.',tags:['Спа','Транспорт']},
 {name:'Ирина',date:'21 июля · одна · 3 ночи',score:'4,2',text:'Хороший номер, но вечером у бассейна шумно.',tags:['Номера','Тишина','Бассейн']},
 {name:'Мария',date:'10 июля · пара · 4 ночи',score:'5,0',text:'Светлый номер и удобная кровать. Понравились бассейн и забота сотрудников.',tags:['Номера','Бассейн']},
 {name:'Денис',date:'4 июля · пара · 2 ночи',score:'4,6',text:'Удобно добираться от вокзала. Завтраки разнообразные.',tags:['Транспорт','Еда']},
 {name:'Ольга',date:'28 июня · одна · 3 ночи',score:'4,7',text:'Уютный номер и спокойный отдых. Вернулась бы ещё.',tags:['Номера','Тишина']},
];

// Additional fictional samples cover short/long text, photos and hotel replies.
const variedReviewExamples:HotelReview[]=[
 {"name":"Екатерина М.","date":"25 ноября · с детьми · 6 ночей","score":"4,9","text":"Провели здесь почти неделю. В первый день попросили дополнительные полотенца — принесли быстро. В номере хватило места для наших вещей и детского чемодана. Особенно приятно, что сотрудники спокойно отвечали на все вопросы. Вечерами хорошо отдыхали после прогулок.","tags":["Сервис","Номера"],"reply":"Екатерина, благодарим за подробный отзыв. Рады, что вашей семье было комфортно!"},
 {"name":"Алексей К.","date":"22 июня · один · 1 ночь","score":"4,0","text":"Останавливался на одну ночь. Чисто, удобно, без лишних хлопот.","tags":["Чистота"]},
 {"name":"Светлана Р.","date":"19 июня · пара · 3 ночи","score":"3,6","text":"Сам номер понравился, но при заселении пришлось подождать. Хотелось бы заранее понимать, сколько времени займёт подготовка. В остальном всё хорошо: удобная кровать, чистое бельё и вежливые сотрудники.","tags":["Сервис","Номера"],"reply":"Светлана, извините за ожидание. Передали замечание команде, чтобы точнее сообщать гостям время готовности номера."},
 {"name":"Павел Д.","date":"16 июня · один · 2 ночи","score":"4,7","text":"Приезжал по работе. Удалось и спокойно подготовиться к встрече, и выспаться. В следующий раз рассмотрю этот отель снова.","tags":["Тишина","Номера"]},
 {"name":"Наталья С.","date":"13 июня · с детьми · 4 ночи","score":"5,0","text":"Очень заботливый персонал!","tags":["Сервис"],"reply":"Наталья, спасибо за тёплые слова — обязательно передадим их коллегам."},
 {"name":"Роман В.","date":"10 июня · пара · 5 ночей","score":"3,2","text":"Ночью было слышно разговоры в коридоре и закрывающиеся двери. Мы чутко спим, поэтому это мешало. При этом уборка хорошая, а с просьбой о дополнительной подушке помогли сразу.","tags":["Тишина","Чистота","Сервис"]},
 {"name":"Юлия А.","date":"7 ноября · одна · 3 ночи","score":"4,8","text":"Понравилось, как выглядит номер вживую: спокойные цвета и приятное освещение. Добавила несколько фотографий. После насыщенного дня в городе возвращаться сюда было особенно приятно.","tags":["Номера"]},
 {"name":"Михаил Н.","date":"4 июня · пара · 2 ночи","score":"4,4","text":"Хороший вариант на выходные. Всё необходимое есть, заселение прошло спокойно.","tags":["Номера","Сервис"]},
 {"name":"Виктория Л.","date":"1 июня · с друзьями · 3 ночи","score":"4,6","text":"Приехали раньше времени и оставили вещи до заселения. Сотрудники подсказали, куда можно сходить поблизости. Комната аккуратная, постель удобная. Хотелось бы чуть больше места для небольших вещей в ванной.","tags":["Сервис","Номера"],"reply":"Виктория, спасибо! Пожелание по хранению в ванной передали управляющему."},
 {"name":"Андрей Б.","date":"29 мая · один · 1 ночь","score":"2,8","text":"Впечатление испортило долгое ожидание при заезде. В номере обнаружил недостаточно тщательно убранную поверхность стола. После обращения всё исправили, но хотелось бы обойтись без этого.","tags":["Чистота","Сервис"],"reply":"Андрей, приносим извинения. Обсудили ситуацию с сотрудниками и усилили проверку подготовки номеров."},
 {"name":"Дарья Е.","date":"26 мая · пара · 4 ночи","score":"4,9","text":"Провели здесь небольшие каникулы. Уютно и спокойно.","tags":["Тишина","Номера"]},
 {"name":"Сергей П.","date":"23 мая · один · 5 ночей","score":"4,3","text":"Жил пять ночей во время командировки. Каждый день возвращался поздно, с доступом и обращениями к сотрудникам проблем не возникало. Уборка аккуратная. Подушка для меня оказалась слишком мягкой, но это уже вопрос привычки.","tags":["Чистота","Сервис","Номера"]},
 {"name":"Алина Г.","date":"20 мая · с детьми · 7 ночей","score":"4,8","text":"Выбирали место для спокойного семейного отдыха и остались довольны. Вещей было много, но разместились удобно. Сотрудники помогли разобраться с бытовыми вопросами, не пришлось обращаться повторно. За неделю успели привыкнуть к номеру как к дому. Спасибо за внимательное отношение!","tags":["Номера","Сервис"],"reply":"Алина, очень приятно получить такой отзыв. Будем рады новой встрече с вашей семьёй."},
 {"name":"Игорь Т.","date":"17 мая · пара · 2 ночи","score":"3,9","text":"В целом понравилось. Только вечером слышали соседей.","tags":["Тишина"]},
 {"name":"Елена Ф.","date":"14 мая · одна · 3 ночи","score":"5,0","text":"Чистое бельё, аккуратная ванная, удобная кровать. Именно то, что нужно после долгой дороги. Заселение заняло несколько минут.","tags":["Чистота","Номера","Сервис"]},
 {"name":"Артём О.","date":"11 мая · с друзьями · 2 ночи","score":"4,1","text":"Останавливались на выходные. Номер соответствует фотографиям. Вечером у входа было довольно оживлённо, но внутри удалось отдохнуть.","tags":["Номера","Тишина"]},
 {"name":"Ксения И.","date":"8 мая · пара · 6 ночей","score":"4,7","text":"Особенно запомнилось отношение сотрудников: спокойно выслушали пожелания, помогли с вещами и подсказали удобное время выезда. Номер светлый, без ощущения тесноты. После уборки всё на своих местах. Для нас это важные мелочи.","tags":["Сервис","Чистота","Номера"],"reply":"Ксения, благодарим! Рады, что внимание нашей команды сделало проживание приятнее."},
 {"name":"Вадим З.","date":"5 мая · один · 1 ночь","score":"3,5","text":"Для короткой остановки нормально. Хотелось бы более плотные шторы: утром в комнате было светло.","tags":["Номера"]},
 {"name":"Полина Ч.","date":"2 мая · пара · 3 ночи","score":"4,9","text":"Очень хорошо отдохнули. Сохранили отель для следующей поездки.","tags":["Номера"]},
 {"name":"Григорий У.","date":"29 апреля · один · 4 ночи","score":"4,2","text":"Несколько дней работал и гулял по городу. В комнате приятно находиться, всё аккуратно. На второй день понадобилась помощь с бытовым вопросом — решили быстро.","tags":["Номера","Сервис"]},
 {"name":"Тамара Я.","date":"26 апреля · пара · 5 ночей","score":"4,6","text":"Спасибо за спокойный отдых и вежливое общение.","tags":["Тишина","Сервис"],"reply":"Тамара, спасибо за отзыв. Приезжайте снова!"},
 {"name":"Олег Ж.","date":"23 апреля · с детьми · 3 ночи","score":"3,7","text":"В номере чисто, кровати удобные. На заселении возникла небольшая путаница с нашей просьбой, но сотрудник помог разобраться. В дальнейшем всё прошло хорошо.","tags":["Чистота","Сервис"]},
 {"name":"Лидия Ц.","date":"20 апреля · одна · 2 ночи","score":"4,8","text":"Люблю, когда нет лишнего шума и можно спокойно отдохнуть. Здесь именно так и получилось. Прикрепила фото номера — мне понравились детали интерьера.","tags":["Тишина","Номера"]},
 {"name":"Борис Ш.","date":"17 апреля · пара · 4 ночи","score":"4,0","text":"Хороший отель для поездки на несколько дней. Есть небольшие следы использования мебели, но всё работает. Для нас важнее чистота и удобный сон — с этим порядок.","tags":["Номера","Чистота"]},
 {"name":"Вероника Ю.","date":"14 апреля · с друзьями · 3 ночи","score":"4,9","text":"Остались приятные впечатления. Быстро заселились, хорошо выспались и успели всё, что планировали. Спасибо команде за помощь!","tags":["Сервис","Номера"]}
];

// Fictional review samples explicitly requested for the local prototype; never sourced reviews.
function reviewSamples(id:string):HotelReview[]{
 const imported=(editorial as Record<string,{reviews:typeof reviewExamples}>)[id]?.reviews;if(imported)return imported;
 const profile=cityHotelProfile(id);if(profile)return profile.reviews;
 if(id==='orbit-sea')return reviewExamples;
 const v=hotelVisual(id),breakfast=v.amenities.includes('Завтрак'),pool=v.amenities.includes('Бассейн');
 return [
 {name:'Анна',date:'18 августа · пара · 3 ночи',score:'4,8',text:breakfast?'Понравился завтрак. В комнате было чисто, заселились без долгого ожидания.':'В комнате было чисто. Сотрудники помогли с заселением и ответили на наши вопросы.',tags:breakfast?['Еда','Номера']:['Номера','Сервис']},
 {name:'Максим',date:'2 августа · с детьми · 4 ночи',score:'4,5',text:pool?'Дети с удовольствием ходили в бассейн. Для семейного отдыха оказалось удобно.':'Хороший вариант для поездки с семьёй. В номере хватило места для вещей.',tags:pool?['Бассейн','Номера']:['Номера']},
 {name:'Ирина',date:'21 июля · одна · 2 ночи',score:'4,2',text:'Удобная кровать и аккуратный номер. Иногда слышно гостей в коридоре.',tags:['Номера','Тишина']},
 {name:'Мария',date:'10 июля · пара · 4 ночи',score:'5,0',text:'Приятно возвращаться после прогулок. Понравилось внимательное отношение сотрудников.',tags:['Сервис','Номера']},
 {name:'Денис',date:'4 июля · пара · 2 ночи',score:'4,6',text:'Все вопросы по проживанию удалось быстро решить. Комната соответствовала ожиданиям.',tags:['Сервис','Номера']},
 {name:'Ольга',date:'28 июня · одна · 3 ночи',score:'4,7',text:'Спокойно отдохнула и хорошо выспалась. Вернулась бы ещё.',tags:['Номера','Тишина']},
 ];
}
// Demo attachments reuse this hotel's gallery; they are not real guest uploads.
export function hotelReviews(id:string):HotelReview[]{
 const original=reviewSamples(id);
 if(hotelSearchSource(id))return original;
 const photos=[...new Set(hotelVisual(id).photos)].filter(src=>!isCataloguePhoto(src)||!hasSourcePhotos(id));
 const names=new Set(original.map(review=>review.name));
 const reviews=[...original,...variedReviewExamples.filter(review=>!names.has(review.name))].slice(0,25);
 const photoCounts=[3,2,0,0,1,0,0,2,0,3,0,1,0,0,2,0,0,3,0,1,0,0,2,0,0];
 return reviews.map((review,index)=>({...review,photos:review.photos??Array.from({length:Math.min(['Юлия А.','Лидия Ц.'].includes(review.name)?3:photoCounts[index],photos.length)},(_,offset)=>photos[(index+offset)%photos.length])}));
}
export function hotelReviewTags(id:string){return ['Все',...new Set(hotelReviews(id).flatMap(r=>r.tags))];}

// Short summaries of the prototype's positive review examples.
export function hotelReviewPraise(id:string){
 const profile=cityHotelProfile(id);if(profile)return profile.praise;
 if(id==='orbit-sea')return 'завтраки, спа и\u00a0близость к\u00a0морю';
 if(hotelSearchSource(id))return '';
 const labels:Record<string,string>={'Еда':'питание','Тишина':'спокойную атмосферу','Номера':'комфортные номера','Спа':'спа','Транспорт':'удобное расположение','Бассейн':'бассейн','Сервис':'внимательный персонал','Чистота':'чистоту','Расположение':'расположение','Завтрак':'завтраки'};
 const points=[...new Set(hotelReviews(id).filter(r=>Number(r.score.replace(',','.'))>=4.5).flatMap(r=>r.tags).map(tag=>labels[tag]).filter(Boolean))].slice(0,3);
 return points.length>1?points.slice(0,-1).join(', ')+' и\u00a0'+points[points.length-1]:points[0]||'';
}
