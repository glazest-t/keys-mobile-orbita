import {useId,type Dispatch,type SetStateAction,type ReactNode} from 'react';
import type {BookingQuote} from '../../../prototype/domain/booking.mjs';
import {catalog,formatMoney,type Commerce} from './model';
import {hotelCenterDistance,hotelStickerText,hotelVisual} from './presentation';
import {hotelFacets} from './searchFacets';
import {HotelCardPhotos} from './HotelCardPhotos';
import {SavedButton} from './SavedHotelButton';
import {toggleFavorite} from './FavoriteSaving';
import {RatingBadge} from './RatingBadge';
import {formatReviewCount} from './rating';
import {HotelCardPrice} from './HotelCardPrice';
import {HotelStarsBadge} from './HotelStarsBadge';
import {Icon} from '../ui';
import {usePrototypeCopy} from '../usePrototypeText';
import {HotelSpecialOfferMarker} from './HotelSpecialOfferMarker';
import type {SpecialOffer} from './specialOffers';

/** Shared search-result card: assistant results use the same photos, favorite action, rating and price. */
export function HotelResultCard({hotelId,quote:q,commerce,owner,setCommerce,onOpen,startingNightlyMinor,details,specialOffers,photoNavigation=false,allowPhotoDrag=!photoNavigation,location='details',highlight,stayedHere=false,reason,price,footer}:{
 hotelId:string;quote?:BookingQuote;commerce:Commerce;owner:string|null;setCommerce:Dispatch<SetStateAction<Commerce>>;
 onOpen:()=>void;startingNightlyMinor?:number;details?:ReactNode;specialOffers?:readonly SpecialOffer[];photoNavigation?:boolean;allowPhotoDrag?:boolean;location?:'details'|'photo'|'city-center';highlight?:string;stayedHere?:boolean;reason?:ReactNode;price?:ReactNode;footer?:ReactNode;
}){
 const stayedLabel=usePrototypeCopy('Вы тут проживали','Вы уже здесь жили');
 const highlightId=useId();
 const sticker=highlight&&hotelStickerText(highlight);
 const h=catalog.hotels.find(h=>h.id===hotelId);if(!h)return null;const v=hotelVisual(h.id);
 const cityOnly=hotelFacets(h.id)?.type==='Санаторий';
 const distance=cityOnly?'':location==='city-center'?hotelCenterDistance(h.id,h.city):v.distance===highlight?'':v.distance;
 const address=<><Icon name="pin" size={14}/>{h.city}{distance&&` · ${distance}`}</>;
 const stars=<HotelStarsBadge stars={v.stars}/>;
 const stayBadge=stayedHere&&<span className="hotel-card-stayed"><Icon name="bed" size={14} inheritColor/>{stayedLabel}</span>;
 const heading=location==='photo'?<div className="hotel-rail-card-heading"><h2>{h.name}</h2>{stars}{reason}</div>:<h2>{h.name}</h2>;
 const info=<>
   {heading}
   {location!=='photo'&&<p className="hotel-card-meta">
    {stars}
    <span className="hotel-card-address">{address}</span>
   </p>}
   {price??(q&&<HotelCardPrice quote={q}/>)}
   {!q&&startingNightlyMinor!==undefined&&<div className="discovery-price"><strong>от {formatMoney(startingNightlyMinor)}</strong><small className="hotel-starting-price-note">за ночь · ориентир</small></div>}
   {v.reviews>0&&<div className="discovery-rating"><RatingBadge value={v.rating}/><span>{formatReviewCount(v.reviews)}</span></div>}
 </>;
 return <article className="hotel-list-card" data-hotel-id={h.id}>
  {stayBadge}
  <div className="discovery-photo">
   <HotelCardPhotos name={h.name} photos={v.photos} onOpen={onOpen} showArrows={photoNavigation} allowPhotoDrag={allowPhotoDrag}
    sticker={sticker&&<span className="hotel-card-highlight" id={highlightId} data-extended={sticker.length>23||undefined}>{sticker}</span>}/>
   {location==='photo'&&<span className="hotel-photo-city"><Icon name="pin" size={16} inheritColor/><span>{h.city}</span></span>}
   {!!specialOffers?.length&&<HotelSpecialOfferMarker offers={specialOffers}/>}
   <SavedButton hotelId={h.id} saved={!!commerce.savedHotels?.[owner||'guest']?.includes(h.id)} onClick={()=>setCommerce(s=>toggleFavorite(s,owner,h.id))}/>
  </div>
  <button className={footer?'hotel-list-card-with-footer':'hotel-list-card-info'} onClick={onOpen} aria-describedby={highlight?highlightId:undefined}>
   {footer?<><div className="hotel-list-card-info">{info}</div>{footer}</>:info}
  </button>
  {details}
 </article>;
}
