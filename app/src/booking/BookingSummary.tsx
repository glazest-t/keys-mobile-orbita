import {SpaSummary} from './ResortBooking';
import {Icon} from '../ui';
import {catalog,dateLabel,guestLabel,hotelPhoto,nights,type Draft} from './model';
import {includedRateDescriptions,rateTitle} from './roomOffers';
import './booking-summary.css';

const servicePlural = new Intl.PluralRules('ru');

export type BookingSummaryExample={rateTitle:string;includedServices:readonly string[]};

export function BookingInclusions({draft,example}:{draft:Draft;example?:BookingSummaryExample}){
 const rate=catalog.rates.find(r=>r.id===draft.rateId)!;
 const services=example?.includedServices??includedRateDescriptions(rate);
 const count=services.length;
 const form=servicePlural.select(count);
 const serviceCount=`${count} ${form==='one'?'услуга':form==='few'?'услуги':'услуг'}`;

 return (
  <details className="booking-summary-inclusions" key={rate.id}>
    <summary>
     <Icon name="gift" size={18} inheritColor/>
     <span>Включено в тариф</span>
     <span className="booking-summary-inclusions-count">{serviceCount}</span>
     <span className="booking-summary-inclusions-chevron"><Icon name="chevron-down" size={16} inheritColor/></span>
    </summary>
    <ul role="list">
     {services.map(title=><li key={title}>{title}</li>)}
    </ul>
  </details>
 );
}

export function BookingSummary({draft,example,onPick}:{draft:Draft;example?:BookingSummaryExample;onPick?:(key:string)=>void}){
 const hotel=catalog.hotels.find(h=>h.id===draft.hotelId)!;
 const room=catalog.rooms.find(r=>r.id===draft.roomId)!;
 const rate=catalog.rates.find(r=>r.id===draft.rateId)!;
 return (
  <div className="booking-summary">
   <img src={hotelPhoto(hotel.id)} alt=""/>
   <div className="booking-summary-copy">
    <strong>{hotel.name}</strong>
    <p>{dateLabel(draft.search)} · {nights(draft.search)} ноч. · {guestLabel(draft.search)}</p>
    <small>{room.title} · {draft.spa?'Путёвки по гостям':example?.rateTitle??rateTitle(rate)}</small>
   </div>
   {draft.spa?<SpaSummary draft={draft} onPick={onPick}/>:<BookingInclusions draft={draft} example={example}/>}
  </div>
 );
}
