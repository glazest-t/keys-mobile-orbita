import {HotelMap} from '../maps/HotelMap';
import {hotelSearchCoordinates} from '../maps/locations';
import {HotelStarsBadge} from './HotelStarsBadge';
import {RatingBadge} from './RatingBadge';
import {HotelCardPrice} from './HotelCardPrice';
import {type Dispatch,type SetStateAction} from 'react';
import {SearchFilterRail} from './SearchFilterRail';
import {useGuestProfile} from '../useGuestProfile';
import {Button,Icon,IconButton} from '../ui';
import {type Commerce,dateLabel,formatMoney,hotelPhoto} from './model';
import {discoveryOffers} from './offers';
import {clearFilters} from './Filters';
import {hotelVisual} from './presentation';
export function ExpandedResultsMap({commerce,setCommerce,owner,selected,onSelect,onOpen,onClose,onEdit,getOffers}:{commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;owner:string|null;selected:string;onSelect:(id:string)=>void;onOpen:(id:string,rateId?:string)=>void;onClose:()=>void;onEdit:()=>void;getOffers?:(s:Commerce)=>ReturnType<typeof discoveryOffers>}){
 const guestProfile=useGuestProfile();
 const hotels=getOffers?getOffers(commerce):discoveryOffers(commerce,owner,{rankByStyle:!!owner||guestProfile});
 const current=hotels.find(o=>o.h.id===selected&&hotelSearchCoordinates(o.h.id))||hotels.find(o=>hotelSearchCoordinates(o.h.id));
 return <div className="expanded-results-map"><HotelMap includeDemoLocations items={hotels.map(({h,q})=>({id:h.id,price:q.lodgingMinor,discountPercent:q.baseLodgingMinor?Math.round(q.hotelDiscountMinor/q.baseLodgingMinor*100):0}))} city={commerce.search.city} selected={current?.h.id} onSelect={onSelect} expanded/><header><IconButton name="back" label="Назад к списку отелей" onClick={onClose}/><button className="map-query" onClick={onEdit}>{commerce.search.city} · {dateLabel(commerce.search)} · {commerce.search.adults+commerce.search.childrenAges.length}</button></header><SearchFilterRail commerce={commerce} setCommerce={setCommerce} owner={owner} map getResultCount={getOffers?s=>getOffers(s).length:undefined}/><div className="map-selection"><button className="map-list-button" onClick={onClose}><Icon name="menu" size={16} inheritColor/>Списком</button>{current?<button className="map-hotel-card" onClick={()=>onOpen(current.h.id,current.q.rateId)}><img src={hotelPhoto(current.h.id)} alt={current.h.name}/><span><strong>{current.h.name}</strong><span className="hotel-card-meta"><HotelStarsBadge stars={hotelVisual(current.h.id).stars}/><small>{current.h.city} · {hotelVisual(current.h.id).distance}</small></span><span className="map-card-rating"><RatingBadge value={hotelVisual(current.h.id).rating}/><small>{hotelVisual(current.h.id).reviews} отзывов</small></span>{current.q.rateKind==='friendly_rate'?<HotelCardPrice quote={current.q}/>:<strong className="map-card-price">{formatMoney(current.q.lodgingMinor)}</strong>}</span></button>:<section className="map-empty"><h2>{hotels.length?"Координаты отелей уточняются":"Нет отелей по выбранным условиям"}</h2><Button variant="secondary" onClick={hotels.length?onClose:()=>setCommerce(clearFilters)}>{hotels.length?"К списку отелей":"Сбросить фильтры"}</Button></section>}</div></div>;}
