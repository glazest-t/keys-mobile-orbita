import {hotelLocation} from '../maps/locations.ts';
import {findHotelVisual} from './presentation.ts';
import {extraResort} from './resortCatalog.ts';
// Проверено 28.10.2026: официальный сайт https://manteracongress.ru/booking
const hotelPhones:Record<string,string>={'istochnik-23199':'+78003009900','orbit-sea':'+78001013333'};
// Вымышленный демонстрационный контакт для отелей без опубликованного номера.
// Не является реальным телефоном отеля; заменить при подключении каталога.
const demoHotelPhone='+70000000000';
const listedPhone=(id:string)=>hotelPhones[id]||extraResort(id)?.phone;
export const hotelPhone=(hotelId:string)=>listedPhone(hotelId)||demoHotelPhone;

export function bookingHotelContacts(id:string){
 const visual=findHotelVisual(id),place=hotelLocation(id);
 const area=visual?.location.split(' · ')??[];
 const street=place?.address||visual?.address;
 const address=[...area.filter(part=>!street?.startsWith(part)),street].filter(Boolean).join(', ');
 const phone=listedPhone(id);
 const phoneLabel=phone?.replace(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/, '+7 ($1) $2-$3-$4');
 return {address,phone,phoneLabel,coordinates:place?.coordinates};
}
