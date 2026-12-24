import {isDesktop} from '../desktop/surface';
import {bookingHotelContacts} from './hotelContacts';
import './booking-hotel-contacts.css';

export function BookingHotelContacts({hotelId}:{hotelId:string}){
 const {address,phone,phoneLabel}=bookingHotelContacts(hotelId);
 return <div className="booking-hotel-contacts"><div><span>{address}</span></div>{phone&&!isDesktop?<a href={'tel:'+phone} aria-label={'Позвонить в отель: '+phoneLabel}><span>{phoneLabel}</span></a>:<div><span>{phoneLabel||'Телефон не указан'}</span></div>}</div>;
}
