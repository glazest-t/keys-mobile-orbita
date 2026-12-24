import {severnayaId,severnayaImage} from './severnaya.ts';
import {prechistenkaId,houseImage} from './prechistenka.ts';
import {mirasId,mirasImage} from './miras.ts';
import {tripEditorialText} from '../../../prototype/domain/tripEditorialText.mjs';
import snapshot from '../../../spec/nearby-places.json' with {type:'json'};
import photos from '../../../spec/nearby-photos.json' with {type:'json'};
import {hotelDetailLocation} from '../maps/locations.ts';

export type NearbyCategory='Всё'|'Музеи'|'Прогулки'|'Культура'|'Пляжи';
export type NearbyPhoto={url:string;source?:string;credit:string;illustrative?:boolean};
export type NearbyPlace={details?:string[];photos?:NearbyPhoto[];photo?:NearbyPhoto;id:string;name:string;category:Exclude<NearbyCategory,'Всё'>;categoryLabel:string;icon:string;about:string;coordinates:number[];source?:string;radialDistanceMeters:number;walk?:{distanceMeters:number;durationSeconds:number};demo?:boolean};
const rawHotels=snapshot.hotels as Record<string,NearbyPlace[]>;
const tripPlaceDescriptions:Record<string,()=>string>={
 "70030076507742266":()=>tripEditorialText("ПР-106", "Городская достопримечательность, которую можно включить в прогулку от отеля.", "Городская достопримечательность, которую можно включить в прогулку"),
 "70030077099875637":()=>tripEditorialText("ПР-107", "Олимпийские кольца — декоративный объект, представляющий собой одну из самых узнаваемых эмблем современного спорта. Композиция выполнена в виде пяти переплетённых колец, символизирующих единство пяти континентов и идеалы олимпийского движения.", "Олимпийские кольца — декоративный объект, представляющий собой одну из самых узнаваемых эмблем современного спорта. Композиция выполнена в виде пяти переплетённых колец, символизирующих единство пяти континентов и идеалы олимпийского движения"),
 "70030076384219338":()=>tripEditorialText("ПР-108", "Зелёное место для прогулки недалеко от отеля. Вход на отдельные территории может быть платным.", "Зелёное место для прогулки. Вход на отдельные территории может быть платным"),
 "70030076166803535":()=>tripEditorialText("ПР-108", "Зелёное место для прогулки недалеко от отеля. Вход на отдельные территории может быть платным.", "Зелёное место для прогулки. Вход на отдельные территории может быть платным"),
 "70030076166803455":()=>tripEditorialText("ПР-108", "Зелёное место для прогулки недалеко от отеля. Вход на отдельные территории может быть платным.", "Зелёное место для прогулки. Вход на отдельные территории может быть платным"),
 "70000001023757124":()=>tripEditorialText("ПР-109", "Парк «Южные культуры» — дендрологический парк, основанный в начале XX века генералом Драчевским по проекту архитектора А. Э. Регеля. При создании использовался ландшафтный стиль, характерный для конца XIX — начала XX века, с многочисленными тропинками, куртинами и декоративными водоемами.", "Парк «Южные культуры» — дендрологический парк, основанный в начале XX века генералом Драчевским по проекту архитектора А. Э. Регеля. При создании использовался ландшафтный стиль, характерный для конца XIX — начала XX века, с многочисленными тропинками, куртинами и декоративными водоемами"),
 "70000001076239111":()=>tripEditorialText("ПР-110", "Музейная остановка рядом с отелем. Перед посещением проверьте часы работы и доступность билетов.", "Музейная остановка рядом с вами. Перед посещением проверьте часы работы и доступность билетов"),
 "70000001084000045":()=>tripEditorialText("ПР-110", "Музейная остановка рядом с отелем. Перед посещением проверьте часы работы и доступность билетов.", "Музейная остановка рядом с вами. Перед посещением проверьте часы работы и доступность билетов")
};
const hotels:Record<string,NearbyPlace[]>=Object.fromEntries(Object.entries(rawHotels).map(([id,places])=>[id,id==='orbit-sea'?places.map(p=>tripPlaceDescriptions[p.id]?{...p,get about(){return tripPlaceDescriptions[p.id]();}}:p):places]));
export function nearbyPlaces(hotelId:string):NearbyPlace[]{return hotels[hotelId]||[];}
export function filterNearbyPlaces(hotelId:string,category:NearbyCategory){return nearbyPlaces(hotelId).filter(p=>category==='Всё'||p.category===category);}
export function nearbyPlace(hotelId:string,id?:string){return nearbyPlaces(hotelId).find(p=>p.id===id);}
const nearbyExamples=[
 {slug:'garden',name:'Сквер «Тихий сад»',category:'Прогулки',categoryLabel:'Сквер',icon:'park',about:'Небольшой сквер с дорожками в тени деревьев и скамейками у центральной аллеи.',east:190,north:230},
 {slug:'gallery',name:'Галерея «Окна города»',category:'Культура',categoryLabel:'Галерея',icon:'museum',about:'Камерная галерея с выставками местных художников и фотографов.',east:-420,north:200},
 {slug:'museum',name:'Музей «Истории квартала»',category:'Музеи',categoryLabel:'Музей',icon:'museum',about:'Небольшая коллекция старых фотографий и предметов, посвящённая повседневной жизни района.',east:340,north:-590},
] as const;

const illustration=(key:'promenade'|'pier'|'gallery')=>({url:mirasImage(key),credit:'Иллюстрация',illustrative:true});
const mirasExamples=[
 {slug:'promenade',photo:illustration('promenade'),name:'Набережная Казанки',category:'Прогулки',categoryLabel:'Набережная',icon:'park',about:'С дорожки вдоль реки видно Казанский кремль. На скамейках под берёзами удобно отдохнуть после прогулки.',east:75,north:-80},
 {slug:'pier',photo:illustration('pier'),name:'Речной причал',category:'Прогулки',categoryLabel:'Причал',icon:'park',about:'В небольшой заводи у деревянного настила швартуются парусники. Вечером с причала хорошо видно закат над рекой.',east:-340,north:-40},
 {slug:'gallery',photo:illustration('gallery'),name:'Галерея «Узор»',category:'Культура',categoryLabel:'Галерея',icon:'museum',about:'В зале у арочного окна собраны вышитые панно и керамика казанских мастеров. На тканях и посуде можно отыскать один и тот же узор с тюльпанами.',east:440,north:210},
] as const;
const houseIllustration=(key:'lane'|'gallery'|'park')=>({url:houseImage(key),credit:'Иллюстрация',illustrative:true});
const houseExamples=[
 {slug:'lane',photo:houseIllustration('lane'),name:'Переулки Пречистенки',category:'Прогулки',categoryLabel:'Пешеходный маршрут',icon:'park',about:'Если свернуть с Пречистенки, за чугунными оградами видны сады и старые особняки. На фасадах поищите сохранившиеся витражи и лепные цветы.',east:155,north:65},
 {slug:'gallery',photo:houseIllustration('gallery'),name:'Мастерская «Северное окно»',category:'Музеи',categoryLabel:'Музей-мастерская',icon:'museum',about:'В мастерской у окна стоит мольберт с незаконченной картиной. Рядом можно рассмотреть этюды московских дворов и найти на них знакомые переулки.',east:-210,north:235},
 {slug:'park',photo:houseIllustration('park'),name:'Липовый сквер',category:'Прогулки',categoryLabel:'Сквер',icon:'park',about:'В глубине сквера за липами прячется белая беседка. Вдоль аллеи стоят скамейки, на которых приятно посидеть с книгой.',east:-370,north:-220},
] as const;
const petersburgIllustration=(key:'quay'|'theatre'|'museum')=>({url:severnayaImage(key),credit:'Иллюстрация',illustrative:true});
const petersburgExamples=[
 {slug:'quay',photo:petersburgIllustration('quay'),name:'Набережная Мойки',category:'Прогулки',categoryLabel:'Набережная',icon:'park',about:'У чугунной ограды удобно остановиться и посмотреть, как катера проходят под мостом. Вечером в воде отражаются фонари и разноцветные фасады.',east:55,north:60},
 {slug:'museum',photo:petersburgIllustration('museum'),name:'Музей «Музыка в шкатулке»',category:'Музеи',categoryLabel:'Музей',icon:'museum',about:'В двух залах собраны музыкальные шкатулки и патефоны. Экскурсовод заводит механизм и показывает, как зубцы гребёнки извлекают звуки.',east:320,north:-110},
 {slug:'theatre',photo:petersburgIllustration('theatre'),name:'Театр «Малый ярус»',category:'Культура',categoryLabel:'Камерный театр',icon:'museum',about:'В зале с бархатными креслами и небольшим балконом ставят спектакли по рассказам петербургских писателей. По выходным бывают дневные представления для детей.',east:-290,north:-340},
] as const;
type CityExample=Omit<NearbyPlace,'id'|'coordinates'|'radialDistanceMeters'>&{slug:string;east:number;north:number};
const cityExamples=new Map<string,readonly CityExample[]>([[mirasId,mirasExamples],[prechistenkaId,houseExamples],[severnayaId,petersburgExamples]]);
export function hotelNearbyPlaces(hotelId:string):NearbyPlace[]{
 const places=nearbyPlaces(hotelId);
 if(places.length)return places;
 const location=hotelDetailLocation(hotelId);
 if(!location)return [];
 const [longitude,latitude]=location.coordinates;
 const metersPerLongitude=111320*Math.cos(latitude*Math.PI/180);
 const examples=cityExamples.get(hotelId)??nearbyExamples;
 return examples.map(({slug,east,north,...place})=>({
  ...place,id:`${hotelId}-demo-${slug}`,demo:true,
  coordinates:[longitude+east/metersPerLongitude,latitude+north/111320],
  radialDistanceMeters:Math.round(Math.hypot(east,north)),
 }));
}
const placesById=new Map(Object.values(hotels).flat().map(p=>[p.id,p]));
const illustrations={garden:'/assets/nearby/generated/garden.png',park:'/assets/nearby/generated/park.png',museum:'/assets/nearby/generated/museum.png',culture:'/assets/nearby/generated/culture.png',architecture:'/assets/nearby/generated/architecture.png'};
export function nearbyIllustration(p:NearbyPlace):NearbyPhoto{
 const kind=p.category==='Музеи'?'museum':p.category==='Прогулки'?(p.coordinates[1]<45?'garden':'park'):/дом|здани|усадьб|дворец|особняк|театр|храм|церков|собор|башн/i.test(p.name)?'architecture':'culture';
 return {url:illustrations[kind],credit:'Иллюстрация',illustrative:true};
}
export function nearbyPhoto(placeId:string):NearbyPhoto|undefined{const p=placesById.get(placeId);return (photos as Record<string,NearbyPhoto>)[placeId]||(p?nearbyIllustration(p):undefined);}
export function nearbyReason(p:NearbyPlace){
 if(p.category==='Прогулки')return tripEditorialText("ПР-103", 'Если хочется сменить обстановку и провести время на свежем воздухе — добавьте это место в прогулку рядом с отелем.', "Если хочется сменить обстановку и провести время на свежем воздухе — добавьте это место в прогулку");
 if(p.category==='Музеи')return tripEditorialText("ПР-104", 'Если любите узнавать новое, загляните сюда во время поездки. Это повод познакомиться с городом через его истории и коллекции.', "Если любите узнавать новое, загляните сюда во время поездки. Это повод познакомиться с городом через его истории и коллекции");
 return tripEditorialText("ПР-105", 'Если нравится замечать необычные детали города, включите это место в свой маршрут — за новыми впечатлениями и кадрами на память.', "Если нравится замечать необычные детали, включите это место в свой маршрут — за новыми впечатлениями и кадрами на память");
}
export function nearbyDistance(meters:number){return meters<1000?`${Math.max(10,Math.round(meters/10)*10)} м`:`${(meters/1000).toFixed(1).replace('.',',')} км`;}
export function nearbyJourney(p:NearbyPlace){return p.walk?`${nearbyDistance(p.walk.distanceMeters)} · ≈ ${Math.max(1,Math.ceil(p.walk.durationSeconds/60))} мин пешком`:`≈ ${nearbyDistance(p.radialDistanceMeters)}`;}
