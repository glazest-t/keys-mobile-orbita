import {formatMoney,nights,type Booking} from './model';
import {bookingServiceBreakdown,bookingServiceItems,isBookingBreakfast} from './bookingAddOns';

export function ConfirmationServices({booking}:{booking:Booking}){
 const d=booking.draft,days=nights(d.search),guests=d.search.adults+d.search.childrenAges.length;
 const services=bookingServiceItems(d,days);
 if(!services.length)return null;
 return <section className="hotel-section"><h2>Добавленные услуги</h2><div className="k-card booking-panel confirmation-services">{services.map(service=>{
  const detail=service.stayTime?`${service.stayTime.kind==='arrival'?'С':'До'} ${service.stayTime.time}`:isBookingBreakfast(service.id)?`${days} дн. · ${guests} гост.`:bookingServiceBreakdown(service);
  return <div key={service.id}><span><strong>{service.title}</strong>{detail&&<small>{detail}</small>}</span><span className="confirmation-service-price">{formatMoney(service.unitPriceMinor*service.quantity)}</span></div>;
 })}</div></section>;
}
