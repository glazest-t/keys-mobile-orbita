import type {Quote,Service,Wallets} from './payment.mjs';
export type LodgingDiscountKind='promotion'|'long-stay'|'early-booking'|'mobile'|'hotel-loyalty';
export type LodgingDiscount={kind:LodgingDiscountKind;basisPoints:number};
export type LodgingDiscountStep={kind:LodgingDiscountKind;amountMinor:number};
export type BookingQuote=Quote&{paymentSchedule?:{nowMinor:number;laterMinor:number;plan:string};rateId:string;rateKind:string;nights:number;baseLodgingMinor:number;hotelDiscountMinor:number;discountSteps?:LodgingDiscountStep[]};
export function calculateBookingQuote(input:{hotelId:string;nights:number;rate:{id:string;hotelId:string;kind:string;nightlyMinor:number};hotelierStatus:string;hotelDiscountBasisPoints?:number;lodgingDiscounts?:readonly LodgingDiscount[];baseLodgingOverrideMinor?:number;services?:Service[];wallets:Wallets;usePoints:boolean;pointsLimit?:number}):BookingQuote;
export function getKeyAvailability(input:{bookingStatus:string;stayStatus:string;roomNumber:string|null;checkedInAt:string|null;keyValidUntil:string|null;now:string}):{visible:boolean;enabled:boolean;reason:string};
