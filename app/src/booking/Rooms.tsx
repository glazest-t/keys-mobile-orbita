import {sourceSample} from './sourceOffers';
import {duration,nightText,spaBasket} from './sanatorium';
import {guestCountLabel} from './search';
import {RoomFilterBar} from './RoomFilterBar';
import {activeRoomFilters,emptyRoomSelectionFilters,updateRoomFilters} from './roomFilters';
import {amenityIcon} from './amenityIcons';
import {isDesktop} from '../desktop/surface';
import {RoomPhotoGallery} from './RoomPhotoGallery';
import {getPrototypeVariant} from '../prototypeVariant';
import {useNovember} from '../usePrototypeVariant';
import {usePrototypeCopy} from '../usePrototypeText';
import {rateAppearance} from './rateAccess';
import {hotelProgramProgress} from '../rewards/loyalty';
import {ratePrice} from './friendlyRate';
import {FriendlyRateBadge} from '../hotelier/FriendlyRateBadge';
import {mealLabel,mealIncludesBreakfast} from './searchFacets';
import {createContext,useContext,useState,type ReactNode,type Dispatch,type SetStateAction} from 'react';
import {BottomSheet,Carousel,MobileScroll,useFlow,type FlowScreen} from '../mobile';
import {Button,Icon,IconButton,StatusBadge} from '../ui';
import {catalog,type Commerce,cancellationLabel,cancellationDeadline,formatMoney} from './model';
import {groupedRoomOffers,roomQuote,rateTitle,rateMealLabel,includedRateServices,roomBeds,bedOptions} from './roomOffers';
import {travelPlanRate,type CatalogRate} from './travelPlanCatalog';
import {roomVisual,type RoomPhoto} from './roomVisuals';
import {HotelCardPhotos} from './HotelCardPhotos';
import './rooms.css';
const GalleryContext=createContext<{category:string;setCategory:(v:string)=>void}|null>(null);
export function RoomGalleryProvider({children}:{children:ReactNode}){const [category,setCategory]=useState('Все фото');return <GalleryContext.Provider value={{category,setCategory}}>{children}</GalleryContext.Provider>;}
export function roomGalleryScreen(roomId:string):FlowScreen{
 return {id:'room-gallery-'+roomId,headerHeight:0,footerHeight:getPrototypeVariant()==='november'?0:80,footer:()=> <RoomGalleryFooter roomId={roomId}/>,render:()=> <RoomGallery roomId={roomId}/>};
}
function RoomGalleryFooter({roomId}:{roomId:string}){const november=useNovember();const categories=['Все фото',...new Set(roomVisual(roomId).photos.map(p=>p.category).filter(c=>c!=='Все фото'))];const {category,setCategory}=useContext(GalleryContext)!;if(november)return null;return <div className="gallery-footer"><Carousel ariaLabel="Категории фото номера" contentClassName="gallery-categories">{categories.map(c=><button key={c} className={category===c?'active':''} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</Carousel></div>;}
function RoomGallery({roomId}:{roomId:string}){const november=useNovember();const flow=useFlow(),room=catalog.rooms.find(r=>r.id===roomId)!,{category}=useContext(GalleryContext)!,photos:RoomPhoto[]=roomVisual(roomId).photos,[selected,setSelected]=useState<number|null>(null);const filtered=photos.filter(p=>november||category==='Все фото'||p.category===category);return <><MobileScroll className="detail-scroll gallery page-scroll"><div className="scroll-gallery-header"><header className="detail-header gallery-header"><IconButton name="back" label="Назад к номерам" onClick={()=>flow.pop()}/><span>{room.title}</span></header></div><main className="detail-content detail-gallery room-gallery">{!november&&<h1>{category}</h1>}{filtered.length?<div className="room-photo-grid">{filtered.map((p,i)=><button className={'gallery-tile '+(i===0?'room-photo-wide':'')} key={p.src} onClick={()=>setSelected(photos.indexOf(p))}><img src={p.src} alt={p.label}/>{!november&&<span>{p.label}</span>}</button>)}</div>:<p className="room-empty">Фото этой категории пока не добавлены</p>}</main></MobileScroll><BottomSheet open={selected!==null} onOpenChange={o=>{if(!o)setSelected(null);}} title={november?'Фото номера':selected!==null?photos[selected].label:'Фото номера'} snap={.92}><div className="photo-viewer">{selected!==null&&<><img src={photos[selected].src} alt={photos[selected].label}/><div><IconButton name="chevron-right" mirrored label="Предыдущее фото" onClick={()=>setSelected((selected-1+photos.length)%photos.length)}/><span>{selected+1} / {photos.length}{photos[selected].illustrative&&' · Иллюстрация'}</span><IconButton name="chevron-right" label="Следующее фото" onClick={()=>setSelected((selected+1)%photos.length)}/></div></>}</div></BottomSheet></>;}
function Feature({icon,title,detail}:{icon:string;title:string;detail?:string}){return <div className="room-feature"><span className="icon-tile"><Icon name={icon} size={20} inheritColor/></span><span><strong>{title}</strong>{detail&&<small>{detail}</small>}</span></div>;}
const roomPlural=new Intl.PluralRules('ru');

function RoomCapacityTag({capacity}:{capacity:number}){
 const guests=roomPlural.select(capacity)==='one'?'гостя':'гостей';
 return <StatusBadge className="room-capacity-tag" tone="info" icon="guests">До {capacity} {guests}</StatusBadge>;
}

function RoomBedTag({roomId}:{roomId:string}){
 const beds=roomBeds(roomId).filter(bed=>bed==='single'||bed==='double'||bed==='twin'||bed==='queen');
 const first=beds[0];
 if(!first)return null;
 const labels=beds.map((bed,index)=>{
  const label=bed==='double'?'Двуспальная':bedOptions[bed].label;
  return index===0?label:label[0].toLocaleLowerCase('ru')+label.slice(1);
 });
 return <StatusBadge className="room-bed-tag" tone="info" icon={beds.length===1?bedOptions[first].icon:'bed'}>{labels.join(' / ')}</StatusBadge>;
}

const roomEquipmentPriority=['balcony','climate','wifi','tv','terrace','coffee-machine','kitchen','refrigerator','desk','safe'];

function roomEquipment(visual:ReturnType<typeof roomVisual>){
 const amenities=new Map(visual.amenities.map(([icon,label])=>[amenityIcon(label,icon),label]));
 if(visual.balcony)amenities.set('balcony','Балкон');
 return amenities;
}

function roomEquipmentSummary(visual:ReturnType<typeof roomVisual>){
 const items=roomEquipment(visual);
 return roomEquipmentPriority.flatMap(kind=>items.get(kind)||[]).slice(0,4).join(' · ');
}

function ResortRoomAmenities({roomId,visual}:{roomId:string;visual:ReturnType<typeof roomVisual>}){
 const items=roomEquipment(visual);
 for(const [,label] of visual.amenities){
  if(label==='Фанкойл')items.set('climate',label);
  if(label==='Рабочий стол')items.set('desk',label);
 }
 if(roomBeds(roomId).includes('sofa'))items.set('sofa-bed',bedOptions.sofa.label);
 if(visual.view)items.set('view',visual.view);
 if(items.has('bathroom'))items.set('bathroom','Ванная комната');
 const priority=['view','sofa-bed',...roomEquipmentPriority,'bathroom'];
 const highlights=priority.filter(key=>items.has(key)).slice(0,4);
 if(!highlights.length)return null;
 return <ul className="resort-room-amenities">
  {highlights.map(key=><li key={key}>
   <Icon name={key==='view'?amenityIcon(visual.view,'pin'):key} size={20} inheritColor/>
   {items.get(key)}
  </li>)}
 </ul>;
}

function RateInclusionsTag({rate}:{rate:CatalogRate}){
 const count=includedRateServices(rate).length;
 if(!count)return null;
 const form=roomPlural.select(count);
 const noun=form==='one'?'услуга':form==='few'?'услуги':'услуг';
 return <StatusBadge className="room-rate-inclusions-tag" tone="info" icon="gift">
  {form==='one'?'Включена':'Включено'} {count} {noun}
 </StatusBadge>;
}

export function RoomsSelection({commerce,setCommerce,owner,onChoose,onEdit,active=true,error,header,embedded=false}:{setCommerce:Dispatch<SetStateAction<Commerce>>;embedded?:boolean;header:ReactNode;error?:string;active?:boolean;commerce:Commerce;owner:string|null;onChoose:(id:string)=>void;onEdit:(kind:'dates'|'guests')=>void}){
 const november=useNovember();
 const tariffDetailsTitle=usePrototypeCopy('Условия тарифа','Что входит в тариф');
 const flow=useFlow(),gallery=useContext(GalleryContext)!,d=commerce.draft!;
 const [equipment,setEquipment]=useState<string|null>(null),[details,setDetails]=useState<string|null>(null);
 const hasFilters=Object.values(activeRoomFilters(commerce)).some(values=>values.length>0);
 const {matching,other}=groupedRoomOffers(commerce,owner);
 const rate=details?catalog.rates.find(r=>r.id===details):undefined,detailRoom=rate?catalog.rooms.find(r=>r.id===rate.roomId):undefined,detailQuote=rate?roomQuote(commerce,owner,rate.id):undefined;
 const visualForRoom=(id:string)=>{
  const visual=roomVisual(id);
  return id==='istochnik-double'&&sourceSample(d.search)==='january'?{...visual,view:'Вид на гору Железная'}:visual;
 };
 const equipRoom=equipment?catalog.rooms.find(r=>r.id===equipment):undefined,v=equipment?visualForRoom(equipment):null;
 const free=Date.now()<=Date.parse(cancellationDeadline(d.search));
 const ruleRows=(r:typeof catalog.rates[number])=>[
  ...(!travelPlanRate(r.id)||r.mealPlan!=='none'||travelPlanRate(r.id)?.includedServiceIds.includes('dinner-two')?[{icon:'cafe',text:rateMealLabel(r)}]:[]),
  {icon:'return',text:free?'Бесплатная отмена':'Отмена со штрафом'},
  {icon:'card',text:'Оплата онлайн или в отеле'},
 ];
 const showGallery=(id:string)=>{gallery.setCategory('Все фото');flow.push(roomGalleryScreen(id));};
 const Container=embedded?'div':MobileScroll,Content=embedded?'div':'main';
 const desktopResort=isDesktop&&!!d.spa;
 const renderOffer=({room,rates}:ReturnType<typeof groupedRoomOffers>['matching'][number])=>{
  const visual=visualForRoom(room.id);
  const equipmentSummary=desktopResort?'':roomEquipmentSummary(visual);
  return <article className={desktopResort?'room-offer resort-room-offer':'room-offer'} key={room.id}><div className="room-offer-photo">{!visual.photos.length?<div className="gallery-empty"><Icon outline name="camera" size={32}/><p>Фото номера пока нет</p></div>:isDesktop?<RoomPhotoGallery title={room.title} photos={visual.photos}/>:<HotelCardPhotos name={room.title} photos={visual.photos.map(p=>p.src)} onOpen={()=>showGallery(room.id)}/>}</div><div className="room-offer-heading">
   <h2>{room.title}</h2>
   <Carousel className="room-offer-facts" contentClassName="room-offer-facts-track" ariaLabel={'Характеристики: '+room.title} showScrollbar>
    <RoomCapacityTag capacity={room.maxGuests}/>
    {visual.area>0&&<StatusBadge tone="info" icon="room-area">{visual.area} м²</StatusBadge>}
    <RoomBedTag roomId={room.id}/>
   </Carousel>
   {desktopResort?<ResortRoomAmenities roomId={room.id} visual={visual}/>:equipmentSummary&&<p className="room-equipment-summary">{equipmentSummary}</p>}
   {visual.amenities.length>0&&<button className="room-link" onClick={()=>setEquipment(room.id)}>Оснащение номера<Icon name="chevron-right" size={14} inheritColor/></button>}
  </div>
  {d.spa?<div className="room-rate-price resort-room-price">
   <strong>от {formatMoney(spaBasket({...d,roomId:room.id}).minimum)}</strong>
   {desktopResort&&<small>за {nightText(duration(d.search))} · {guestCountLabel(d.search)}</small>}
   <button type="button" aria-label={'Выбрать номер · '+room.title} onClick={()=>onChoose(rates[0].rate.id)}>Выбрать</button>
  </div>:<Carousel ariaLabel={'Тарифы: '+room.title} contentClassName="room-offer-rates">
   {rates.map(({rate:r,quote:q})=>{
    const appearance=rateAppearance(r);
    const price=ratePrice(q);
    return <section className={'room-tariff '+appearance} key={r.id}>
     {appearance==='friendly'&&<FriendlyRateBadge role/>}
     {r.kind==='hotel_loyalty'&&<span className="room-loyalty-label"><Icon name="review" size={14} inheritColor/>{hotelProgramProgress(commerce,owner,d.hotelId).current?.name}</span>}
     <h3>{rateTitle(r)}</h3>
     <div className="room-rate-conditions">
      <ul className="room-rate-rules">{ruleRows(r).map(({icon,text})=><li key={icon}><Icon name={icon} size={18} inheritColor/><span>{text}</span></li>)}</ul>
      <RateInclusionsTag rate={r}/>
      <button type="button" className="room-link" data-rate-details={r.id} onClick={()=>setDetails(r.id)}>{tariffDetailsTitle}<Icon name="chevron-right" size={14} inheritColor/></button>
     </div>
     <div className="room-rate-price">
      <div>
       {price.discountMinor>0&&<small><s>{formatMoney(price.baseMinor)}</s></small>}
       <span className="room-current-price">
        <strong>{formatMoney(q.lodgingMinor)}</strong>
        {price.discountMinor>0&&<b className={price.friendly&&appearance!=='friendly'?'friendly-discount':undefined}>−{price.percent}%</b>}
       </span>
       <small>за {q.nights} {november?(q.nights%10===1&&q.nights%100!==11?'ночь':q.nights%10>=2&&q.nights%10<=4&&(q.nights%100<12||q.nights%100>14)?'ночи':'ночей'):'ноч.'}</small>
      </div>
      <button aria-label={'Выбрать '+rateTitle(r)+' · '+room.title} onClick={()=>onChoose(r.id)}>Выбрать</button>
     </div>
    </section>;
   })}
  </Carousel>}</article>;};
 return <><Container className={"booking-scroll "+(isDesktop?"page-scroll":"rooms-filtered-scroll")}>{header}{isDesktop&&<RoomFilterBar commerce={commerce} setCommerce={setCommerce} owner={owner} disabled={!active}/>}<Content className="booking-content rooms-page" inert={!active} aria-hidden={!active}><div className="rooms-selection">

  {!matching.length&&!other.length&&<section className="room-empty"><h2>Нет подходящих предложений</h2><p>{hasFilters?(d.spa?'Измените или сбросьте фильтры, чтобы увидеть другие номера и путёвки.':'Измените или сбросьте фильтры, чтобы увидеть другие номера и тарифы.'):'Измените даты или состав гостей.'}</p>{hasFilters&&<Button variant="secondary" onClick={()=>setCommerce(state=>updateRoomFilters(state,emptyRoomSelectionFilters()))}>Сбросить фильтры</Button>}<Button variant="ghost" onClick={()=>onEdit('dates')}>Изменить даты</Button></section>}
  {matching.map(renderOffer)}
  {other.length>0&&<details className="room-other-offers" key={d.id}>
   <summary>
    <span className="room-other-show">Показать остальные номера и тарифы</span>
    <span className="room-other-hide">Скрыть остальные номера и тарифы</span>
    <Icon name="chevron-down" size={18} inheritColor/>
   </summary>
   <div className="rooms-selection room-other-list">{other.map(renderOffer)}</div>
  </details>}
  {error&&active&&<p className="field-error" role="alert">{error}</p>}</div></Content></Container>
  <BottomSheet open={!!equipment} onOpenChange={o=>{if(!o)setEquipment(null);}} title="Оснащение номера" snap={.86}><div className="room-equipment room-detail-panel">{equipRoom&&v&&<><p className="room-detail-caption">{equipRoom.title}</p><div className="room-specs">{[['room-area',v.area+' м²'],['guests','До '+equipRoom.maxGuests+' гостей'],[amenityIcon(v.view,'pin'),v.view],['floor',v.floor]].filter(([,label])=>!!label).map(([icon,label])=><span key={label}><span className="room-equipment-icon"><Icon name={icon} size={17} inheritColor/></span>{label}</span>)}</div><section><h3>Кровати</h3><div className="room-bed-options">{roomBeds(equipRoom.id).map(b=><span key={b}><span className="room-equipment-icon"><Icon name={bedOptions[b].icon} size={20} inheritColor/></span>{bedOptions[b].label}</span>)}</div></section><section><h3>В номере</h3><div className="room-equipment-grid">{v.amenities.map(([icon,title])=><Feature key={title} icon={amenityIcon(title,icon)} title={title}/>)}</div></section>{v.description&&<p>{v.description}</p>}<Button dismissOnly variant="secondary" onClick={()=>setEquipment(null)}>Понятно</Button></>}</div></BottomSheet>
  <BottomSheet open={!!details} onOpenChange={o=>{if(!o)setDetails(null);}} title={tariffDetailsTitle} snap={.87}><div className="room-rate-detail room-detail-panel">{rate&&detailRoom&&detailQuote&&<><p className="room-detail-caption">{detailRoom.title} · {rateTitle(rate)}</p>{rate.kind==='friendly_rate'&&<FriendlyRateBadge role/>}<section><h3>Основное</h3>{!travelPlanRate(rate.id)&&!mealIncludesBreakfast(rate.mealPlan)&&<Feature icon="cafe" title={mealLabel(rate.mealPlan)} detail="Питание можно добавить отдельно"/>}<Feature icon="check" title={free?'Бесплатная отмена':'Отмена со штрафом'} detail={'До '+cancellationLabel(d.search)+'. Позже — стоимость одной ночи.'}/><Feature icon="card" title="Оплата онлайн или в отеле" detail="Способ оплаты выбирается при оформлении"/></section><section aria-label="Включено в тариф"><h3>Включено в тариф</h3>{includedRateServices(rate).map(({id,...service})=><Feature key={id} {...service}/>)}</section>{rate.kind==='friendly_rate'&&<p className="room-rate-policy">Программа отеля не совмещается с Friendly Rate. Баллы «Ключей» доступны.</p>}<div className="room-detail-price"><span><small>За {detailQuote.nights} ноч.</small><strong>{formatMoney(detailQuote.lodgingMinor)}</strong></span><Button onClick={()=>{setDetails(null);onChoose(rate.id);}}>Выбрать</Button></div></>}</div></BottomSheet>

 </>;
}
