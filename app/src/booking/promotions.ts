import data from '../../../spec/hotel-promotions.json' with {type:'json'};
import {tripIdeaHotel} from './tripIdeaCatalog.ts';
export const promotionBasisPoints=(hotelId:string)=>(data.basisPoints as Record<string,number>)[hotelId]??tripIdeaHotel(hotelId)?.hotel.hotelDiscountBasisPoints??0;
export const discountPercent=(quote:{baseLodgingMinor:number;hotelDiscountMinor:number})=>quote.baseLodgingMinor?Math.round(quote.hotelDiscountMinor/quote.baseLodgingMinor*100):0;
