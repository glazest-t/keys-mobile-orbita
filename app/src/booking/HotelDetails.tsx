import {cityHotelProfile} from './cityHotelProfiles.ts';
import {useNearbyPlacesMode} from '../demoNearbyPlaces';
import {isDesktop} from '../desktop/surface';
import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import {FullscreenPhotoGallery} from './FullscreenPhotoGallery';
import {ReviewText} from './ReviewText';
import {ReviewPhotos} from './ReviewPhotos';
import {usePrototypeCopy} from '../usePrototypeText';
import {usePrototypeIcons} from '../usePrototypeIcons';
import {iconAsset} from '../iconAssets';
import {getPrototypeVariant} from '../prototypeVariant';
import {useNovember} from '../usePrototypeVariant';
import {RatingBadge} from './RatingBadge';
import {HotelReviewScore} from './HotelReviewScore';
import {ReviewSort,sortHotelReviews,type ReviewSortOrder} from './ReviewSort';
import {cataloguePhoto} from './cataloguePhotos';
import {hotelSearchSource} from './searchFacets';
import {RouteOrigin} from './RouteOrigin';
import {createContext,useContext,useState,type ReactNode} from 'react';
import {MobileScroll,Carousel,BottomSheet,useFlow,type FlowScreen} from '../mobile';
import {Button,Icon,IconButton,Row} from '../ui';
import {catalog,type Commerce} from './model';
import {hotelGalleryPhoto,hotelVisual,hotelReviews,hotelReviewTags,MANTERA_COVER} from './presentation';
import {HotelMap} from '../maps/HotelMap';
import {twoGisPlaceUrl,hotelLocation,cityCenter} from '../maps/locations';
import {TwoGisMap} from '../maps/TwoGisMap';
import {useHotelRoute} from '../maps/useHotelRoute';
import {routeDuration,routeDistance,type TravelMode} from '../maps/routing';
import {NearbyPlaces} from './NearbyPlaces';
import './details.css';
export type HotelDetail='gallery'|'reviews'|'nearby'|'route';
const photo=(id:string)=>`https://directus.manteratravel.ru/assets/${id}?fit=cover&width=600&quality=80`;
const manteraPhotos=[
 {src:MANTERA_COVER,label:'Лобби отеля',category:'Интерьер'},
 hotelGalleryPhoto('orbit-sea',cataloguePhoto('orbit-sea'),1),
 {src:photo('df48b87e-948a-4a65-bfad-1633f5257cd1'),label:'Премиум с видом на море',category:'Номера'},
 {src:photo('ed67b832-2e82-4e5f-bf10-9ad15d9481ab'),label:'Полулюкс с видом на море',category:'Номера'},
 {src:photo('e512f84a-c876-4ab6-a4bc-b332a2163c31'),label:'Делюкс с видом на море',category:'Номера'},
 {src:photo('2cf9ade7-fdfe-4332-8607-51a869f276df'),label:'Полулюкс с гидромассажной ванной',category:'Номера'},
 {src:photo('95af3a59-a7d6-4f72-a1c7-26b4d63d5f51'),label:'Президентский люкс',category:'Номера'},
 {src:photo('0b6b2ffd-16c1-4c76-96c4-44bd89514c70'),label:'Стандарт с видом на горы',category:'Номера'},
];
const DetailContext=createContext<{commerce:Commerce;reviewOrder:ReviewSortOrder;setReviewOrder:(order:ReviewSortOrder)=>void;routeMode:number;setRouteMode:(mode:number)=>void;initialPlaceId?:string;initialMapOpen?:boolean;activeTab:'find'|'trips';category:string;setCategory:(v:string)=>void;onNavigate:(route:string)=>void;onBack?:()=>void;backLabel?:string;origin:string;setOrigin:(v:string)=>void;recentOrigins:string[];setRecentOrigins:(v:string[])=>void}|null>(null);
export function HotelDetailProvider({commerce,onNavigate,children,onBack,backLabel,initialPlaceId,initialMapOpen,activeTab='find'}:{initialPlaceId?:string;initialMapOpen?:boolean;activeTab?:'find'|'trips';commerce:Commerce;onNavigate:(route:string)=>void;children:ReactNode;onBack?:()=>void;backLabel?:string}){
 const [reviewOrder,setReviewOrder]=useState<ReviewSortOrder>('popular');
 const [routeMode,setRouteMode]=useState(0),[category,setCategory]=useState('Все фото'),[origin,setOrigin]=useState(''),[recentOrigins,setRecentOrigins]=useState<string[]>([]);
 return <DetailContext.Provider value={{commerce,reviewOrder,setReviewOrder,routeMode,setRouteMode,initialPlaceId,initialMapOpen,activeTab,category,setCategory,onNavigate,onBack,backLabel,origin,setOrigin,recentOrigins,setRecentOrigins}}>{children}</DetailContext.Provider>;
}
function useDetails(){const c=useContext(DetailContext)!,hotel=catalog.hotels.find(h=>h.id===c.commerce.draft!.hotelId)!;return {...c,hotel,visual:hotelVisual(hotel.id)};}
export function useHotelReviews(hotelId:string,tag:string){
 const {reviewOrder,setReviewOrder}=useContext(DetailContext)!;
 const november=useNovember();
 const reviews=hotelReviews(hotelId).filter(r=>november||tag==='Все'||r.tags.includes(tag));
 return {reviews:sortHotelReviews(reviews,reviewOrder),reviewOrder,setReviewOrder};
}
function DetailHeader({kind}:{kind:HotelDetail}){
 const nearbyPhotos=useNearbyPlacesMode()==='photos';
 const flow=useFlow(),{hotel,onBack,backLabel}=useDetails();
 const desktopNearby=isDesktop&&kind==='nearby';
 const nearbySubtitle=hotel.id==='orbit-sea'?'Сочи и Сириус':nearbyPhotos?'Отель и достопримечательности':'В радиусе 1,5 км';
 return <header className={'detail-header '+(kind==='gallery'?'gallery-header':'')}>
  <IconButton name="back" inheritColor={kind==='nearby'} label={flow.canGoBack?'Назад':backLabel||'Назад к отелю'} onClick={()=>flow.canGoBack?flow.pop():onBack?.()}/>
  {desktopNearby
   ?<div className="nearby-header-title"><h1>Рядом с вами</h1><small>{nearbySubtitle}</small></div>
   :<span className={kind==='nearby'?'nearby-header-title':undefined}>{kind==='nearby'?<><span>Рядом с вами</span><small>{nearbySubtitle}</small></>:kind==='gallery'?hotel.name:'Отзывы гостей'}</span>}
  {kind!=='gallery'&&!desktopNearby&&<i/>}
 </header>;
}
function galleryFor(id:string,photos:string[]){
 return cityHotelProfile(id)?.gallery??(id==='orbit-sea'?manteraPhotos:photos.map((src,i)=>hotelGalleryPhoto(id,src,i)));
}
function GalleryFooter(){const november=useNovember();const {hotel,visual,category,setCategory}=useDetails();if(november)return null;
 const gallery=galleryFor(hotel.id,visual.photos);
 const choices=[...new Set(['Все фото',...gallery.map(p=>p.category)])];return <div className="gallery-footer"><Carousel ariaLabel="Категории фотографий" contentClassName="gallery-categories">{choices.map(c=><button key={c} aria-pressed={category===c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</Carousel></div>;}
function NearbyFooter(){usePrototypeIcons();const {onNavigate,activeTab}=useDetails();const tabs=[['trips','Поездки','nav-trips'],['find','Найти','nav-search'],['chats','Чаты','nav-chats'],['rewards','Выгоды','nav-rewards']];return <nav className="bottom-navigation detail-navigation" aria-label="Главные разделы" style={{'--active-tab':activeTab==='trips'?0:1} as React.CSSProperties}><span className="nav-active-pill" aria-hidden="true"/>{tabs.map(([id,label,icon])=><button key={id} className={id===activeTab?'active':''} aria-current={id===activeTab?'page':undefined} onClick={()=>onNavigate(id)}><span className="nav-icon" style={{maskImage:`url(${iconAsset(icon)})`}}/><span>{label}</span></button>)}</nav>;}
export function hotelDetailScreen(kind:HotelDetail,nearby?:{initialPlaceId?:string;initialMapOpen?:boolean}):FlowScreen{return {id:'hotel-'+kind,headerHeight:0,footerHeight:kind==='gallery'?(getPrototypeVariant()==='november'?0:80):kind==='nearby'?100:0,footer:kind==='gallery'?()=> <GalleryFooter/>:kind==='nearby'?()=> <NearbyFooter/>:undefined,render:()=> <DetailContent kind={kind} nearby={nearby}/>};}
function DetailContent({kind,nearby}:{kind:HotelDetail;nearby?:{initialPlaceId?:string;initialMapOpen?:boolean}}){const {hotel,initialPlaceId,initialMapOpen}=useDetails();if(kind==='nearby')return <NearbyPlaces header={<div className="scroll-detail-header"><DetailHeader kind={kind}/></div>} key={hotel.id} hotelId={hotel.id} initialPlaceId={nearby?.initialPlaceId??initialPlaceId} initialMapOpen={nearby?.initialMapOpen??initialMapOpen}/>;return <MobileScroll className={'detail-scroll '+kind+(kind==='route'?'':' page-scroll')}>{kind!=='route'&&<div className={kind==='gallery'?'scroll-gallery-header':'scroll-detail-header'}><DetailHeader kind={kind}/></div>}<main className={'detail-content detail-'+kind}>{kind==='gallery'?<Gallery/>:kind==='reviews'?<Reviews/>:<Route/>}</main></MobileScroll>;}
function Gallery(){const november=useNovember();const {hotel,visual,category}=useDetails(),[selected,setSelected]=useState<number|null>(null);const photos=galleryFor(hotel.id,visual.photos);const filtered=photos.filter(p=>november||category==='Все фото'||p.category===category);const card=(p:typeof photos[number],i:number)=><button className={'gallery-tile tile-'+i+(p.label.includes('Премиум')||p.label.includes('гидромассажной')?' portrait':'')} key={p.src} onClick={()=>setSelected(photos.indexOf(p))}><img src={p.src} alt={p.label} />{!november&&<span>{p.label}</span>}</button>;
return <>{!november&&<h1>{category}</h1>}{filtered.length?<div className="hotel-photo-grid">{(november||category==='Все фото'||filtered.length===1)&&card(filtered[0],0)}<div className="photo-columns">{[0,1].map(col=><div key={col}>{filtered.slice(november||category==='Все фото'||filtered.length===1?1:0).filter((_,i)=>i%2===col).map((p,i)=>card(p,i*2+col+1))}</div>)}</div></div>:<div className="gallery-empty"><Icon outline name="camera" size={32}/><p>Фото этой категории пока не добавлены</p><Button variant="secondary" onClick={()=>setSelected(0)}>Посмотреть отель</Button></div>}<FullscreenPhotoGallery title="Фото отеля" photos={photos} selected={selected} onSelect={setSelected} subject="отеля"/></>;}
function Reviews(){
 const november=useNovember();
 const {hotel}=useDetails(),[tag,setTag]=useState('Все'),[limit,setLimit]=useState(3);
 const {reviews,reviewOrder,setReviewOrder}=useHotelReviews(hotel.id,tag);

const source=hotelSearchSource(hotel.id);
const reviewsTitle=usePrototypeCopy(source?'Примеры отзывов':'Что пишут гости','Что пишут гости');
return <>
 <div className="detail-review-summary"><HotelReviewScore hotelId={hotel.id} showSource/></div>
 <div className="reviews-heading">
  <h2>{reviewsTitle}</h2>
  <ReviewSort value={reviewOrder} onChange={setReviewOrder}/>
 </div>
 {!november&&<Carousel ariaLabel="Темы отзывов" contentClassName="discovery-chip-track">{hotelReviewTags(hotel.id).map(t=><button className={'filter-chip '+(tag===t?'selected':'')} key={t} aria-pressed={tag===t} onClick={()=>{setTag(t);setLimit(3);}}>{t}</button>)}</Carousel>}<div className="review-list">{reviews.slice(0,limit).map((r,i)=><article key={r.name}><header><span className={'review-avatar avatar-'+i}>{r.name[0]}</span><span><strong>{r.name}</strong><small>{r.date}</small></span><RatingBadge value={r.score}/></header><ReviewText text={r.text}/><ReviewPhotos photos={r.photos} author={r.name}/>{r.reply&&<aside><strong>Ответ отеля</strong><p>{r.reply}</p></aside>}</article>)}</div>{reviews.length>limit&&<Button variant="secondary" onClick={()=>setLimit(n=>n+3)}>Показать ещё · {reviews.length-limit}</Button>}</>;}
const modes:{label:string;type:TravelMode;summary:string}[]=[{label:'Такси',type:'taxi',summary:'На такси'},{label:'Авто',type:'driving',summary:'На машине'},{label:'Транспорт',type:'transit',summary:'На транспорте'},{label:'Пешком',type:'walking',summary:'Пешком'}];
function Route(){
 const {hotel,visual,onBack,backLabel,origin:savedOrigin,setOrigin,recentOrigins,setRecentOrigins,routeMode:mode,setRouteMode:setMode}=useDetails(),flow=useFlow();
 const [app,setApp]=useState<string|null>(null),[copied,setCopied]=useState(false);
 const origin=savedOrigin||'Аэропорт '+hotel.city,selected=modes[mode];
 const routing=useHotelRoute(hotel.id,hotel.city,origin,selected.type),destination=hotelLocation(hotel.id)?.coordinates;
 const editOrigin=()=>flow.push({id:'route-origin-'+crypto.randomUUID(),headerHeight:0,render:()=> <RouteOrigin city={hotel.city} value={origin} recent={recentOrigins} onSave={v=>{setOrigin(v);setRecentOrigins([v,...recentOrigins.filter(p=>p!==v)].slice(0,5));flow.pop();}} onBack={()=>flow.pop()}/>});
 const points=[...(destination?[{id:hotel.id,coordinates:destination,name:hotel.name,label:'Ваш отель'}]:[]),...(routing.origin?[{id:'route-start',coordinates:routing.origin.coordinates,name:routing.origin.name,label:'Отправление'}]:[])];
 const duration=routing.route?routeDuration(routing.route.duration):routing.loading?'Расчёт…':'Нет маршрута';
 const externalRoute=()=>{if(!destination||!routing.origin)return;const from=routing.origin.coordinates;const params=new URLSearchParams({rtext:`${from[1]},${from[0]}~${destination[1]},${destination[0]}`,rtt:selected.type==='walking'?'pd':selected.type==='transit'?'mt':'auto'});window.open('https://yandex.ru/maps/?'+params,'_blank','noopener,noreferrer');};
 const orderTaxi=()=>{if(!destination||!routing.origin)return;const from=routing.origin.coordinates;const params=new URLSearchParams({'start-lat':String(from[1]),'start-lon':String(from[0]),'end-lat':String(destination[1]),'end-lon':String(destination[0]),ref:'keysorbita',appmetrica_tracking_id:'25395763362139037'});window.open('https://3.redirect.appmetrica.yandex.com/route?'+params,'_blank','noopener,noreferrer');};
 return <><div className="route-hero">
  <TwoGisMap points={points} route={routing.route?.segments} center={cityCenter(hotel.city)} selected={hotel.id} interactive label="Маршрут до отеля"/>
  <span className="route-time" role="status"><Icon name={["taxi","car","transfer","walk"][mode]} size={14} inheritColor/>{duration}</span>
  <div className="route-back"><IconButton name="back" label={flow.canGoBack?'Назад':backLabel||'Назад к отелю'} onClick={()=>flow.canGoBack?flow.pop():onBack?.()}/></div>
  <button className="route-locate" aria-label="Выбрать точку отправления" onClick={editOrigin}><Icon name="locate" size={20}/></button>
 </div><div className="route-panel"><i className="route-handle"/><h1>Маршрут до отеля</h1>
  <section className="route-addresses"><i className="route-origin-dot"/><span><small>Откуда</small><strong>{routing.origin?.name||origin}</strong></span><button onClick={editOrigin}>Изменить<Icon name="chevron-right" size={14} inheritColor/></button><Icon name="pin" size={22}/><span><small>Куда</small><strong>{hotel.name}</strong><small>{visual.location}, {visual.address}</small></span><button className="route-copy" aria-label={copied?novemberEditorialText("Т-1041", 'Адрес скопирован', "Скопировали адрес"):'Скопировать адрес'} onClick={async()=>{try{await navigator.clipboard.writeText(`${hotel.name}, ${visual.location}, ${visual.address}`);setCopied(true);}catch{setApp('Адрес отеля');}}}>{copied?<Icon name="check" size={18}/>:<Icon name="copy" size={18}/>}</button></section>
  <div className="detail-segments route-modes">{modes.map((m,i)=><button key={m.type} aria-pressed={mode===i} className={mode===i?'active':''} onClick={()=>setMode(i)}><Icon name={["taxi","car","transfer","walk"][i]} size={20} inheritColor/><strong>{m.label}</strong></button>)}</div>
  <section className="route-summary" aria-live="polite"><span><small>{selected.summary}</small>{routing.route?<strong>≈ {duration} · {routeDistance(routing.route.distance)}</strong>:routing.loading?<strong>Строим маршрут…</strong>:<span className="route-error">{routing.error}</span>}</span></section>
  {routing.error&&<Button variant="secondary" onClick={routing.retry}>Повторить расчёт</Button>}
  <Button disabled={!routing.origin||!destination} onClick={selected.type==='taxi'?orderTaxi:externalRoute}><Icon name={["taxi","car","transfer","walk"][mode]} size={20} inheritColor/>{selected.type==='taxi'?'Заказать такси в Яндекс Go':'Открыть маршрут в навигаторе'}</Button>
  <section className="route-apps"><h2>Открыть в приложении</h2><div>{[['Яндекс Карты','Я','Маршрут от выбранной точки'],['2ГИС','2ГИС','Карта и адрес отеля']].map(([name,logo,subtitle],i)=><button key={name} onClick={()=>{if(name==='2ГИС'&&twoGisPlaceUrl(hotel.id))window.open(twoGisPlaceUrl(hotel.id),'_blank','noopener,noreferrer');else if(name==='Яндекс Карты')externalRoute();else setApp(name);}}><b className={'provider-'+i}>{logo}</b><span><strong>{name}</strong><small>{subtitle}</small></span><Icon name="chevron-right" size={18}/></button>)}</div></section>
  {visual.amenities.includes('Парковка')&&<section className="route-parking"><span className="icon-tile"><Icon name="parking" size={22} inheritColor/></span><span><strong>Парковка для гостей</strong><small>{hotel.id==='orbit-sea'?'Бесплатно · въезд с ул. Голубая':'Уточните условия у отеля'}</small></span></section>}
 </div><BottomSheet open={!!app} onOpenChange={o=>{if(!o)setApp(null);}} title={app||'Маршрут'} snap={.45}><div className="sheet-body"><p>{origin} → {hotel.name}</p>{app==='Адрес отеля'?<p>{visual.location}, {visual.address}</p>:<p>Открытие {app} пока недоступно.</p>}<Button dismissOnly onClick={()=>setApp(null)}>Понятно</Button></div></BottomSheet></>;
}
