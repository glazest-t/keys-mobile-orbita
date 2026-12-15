import {hotelStarLabel} from './presentation';

export function HotelStarsBadge({stars}:{stars?:number}){
 const label=hotelStarLabel(stars);
 return label?<b className="hotel-star-badge">{label}</b>:null;
}
