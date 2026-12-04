import type {Dispatch,SetStateAction,ReactNode} from 'react';
import type {BookingQuote} from '../../../prototype/domain/booking.mjs';
import {catalog,formatMoney,type Commerce} from './model';
import {hotelVisual} from './presentation';
import {HotelCardPhotos} from './HotelCardPhotos';
import {SavedButton} from './SavedHotelButton';
import {toggleFavorite} from './FavoriteSaving';
import {RatingBadge} from './RatingBadge';
import {HotelCardPrice} from './HotelCardPrice';
import {Icon} from '../ui';
import {HotelSpecialOfferMarker} from './HotelSpecialOfferMarker';
import type {SpecialOffer} from './specialOffers';

/** Shared search-result card: assistant results use the same photos, favorite action, rating and price. */
export function HotelResultCard({hotelId,quote:q,commerce,owner,setCommerce,onOpen,startingNightlyMinor,details,specialOffers,photoNavigation=false,cityOnPhoto=false}:{
 hotelId:string;quote?:BookingQuote;commerce:Commerce;owner:string|null;setCommerce:Dispatch<SetStateAction<Commerce>>;
 onOpen:()=>void;startingNightlyMinor?:number;details?:ReactNode;specialOffers?:readonly SpecialOffer[];photoNavigation?:boolean;cityOnPhoto?:boolean;
}){
 const h=catalog.hotels.find(h=>h.id===hotelId);if(!h)return null;const v=hotelVisual(h.id);
 return <article className="hotel-list-card" data-hotel-id={h.id}>
  <div className="discovery-photo">
   <HotelCardPhotos name={h.name} photos={v.photos} onOpen={onOpen} showArrows={photoNavigation} allowPhotoDrag={!photoNavigation}/>
   {cityOnPhoto&&<span className="hotel-photo-city"><Icon name="pin" size={16} inheritColor/><span>{h.city}</span></span>}
   {!!specialOffers?.length&&<HotelSpecialOfferMarker offers={specialOffers}/>}
   <SavedButton hotelId={h.id} saved={!!commerce.savedHotels?.[owner||'guest']?.includes(h.id)} onClick={()=>setCommerce(s=>toggleFavorite(s,owner,h.id))}/>
  </div>
  <button className="hotel-list-card-info" onClick={onOpen}>
   <h2>{h.name}</h2>
   {q&&<HotelCardPrice quote={q}/>}
   {!q&&startingNightlyMinor!==undefined&&<div className="discovery-price"><strong>от {formatMoney(startingNightlyMinor)}</strong><small className="hotel-starting-price-note">за ночь · ориентир</small></div>}
   {!cityOnPhoto&&<p><Icon name="pin" size={14}/>{h.city}{v.distance&&` · ${v.distance}`}</p>}
   <div className="discovery-rating"><RatingBadge value={v.rating}/><span>{v.reviews} отзывов</span></div>
  </button>
  {details}
 </article>;
}
