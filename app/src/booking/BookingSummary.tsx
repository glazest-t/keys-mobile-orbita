import {spaBasket} from './sanatorium';
import {SpaSummary} from './ResortBooking';
import {IncludedServices} from './IncludedServices';
import {catalog,dateLabel,guestLabel,hotelPhoto,nights,type Draft} from './model';
import {includedRateDescriptions,rateTitle} from './roomOffers';

export type BookingSummaryExample={rateTitle:string;includedServices:readonly string[]};

export function BookingInclusions({draft,example}:{draft:Draft;example?:BookingSummaryExample}){
 const rate=catalog.rates.find(r=>r.id===draft.rateId)!;
 const services=example?.includedServices??includedRateDescriptions(rate);
 return <IncludedServices key={rate.id} label="Включено в тариф" services={services}/>;
}

const voucherPlural=new Intl.PluralRules('ru');

function voucherCount(count:number){
 if(!count)return '';
 const form=voucherPlural.select(count);
 return `${count} ${form==='one'?'путёвка':form==='few'?'путёвки':'путёвок'}`;
}

export function BookingSummary({draft,example,onPick}:{draft:Draft;example?:BookingSummaryExample;onPick?:(key:string)=>void}){
 const hotel=catalog.hotels.find(h=>h.id===draft.hotelId)!;
 const room=catalog.rooms.find(r=>r.id===draft.roomId)!;
 const basket=draft.spa?spaBasket(draft):null;
 const first=basket?.rows[0]?.program;
 const sharedProgram=first&&basket?.rows.every(row=>row.program?.id===first.id)?first:undefined;
 const title=basket
  ?sharedProgram?.name??voucherCount(basket.count)
  :example?.rateTitle??rateTitle(catalog.rates.find(r=>r.id===draft.rateId)!);
 return (
  <div className="booking-summary">
   <img src={hotelPhoto(hotel.id)} alt=""/>
   <div className="booking-summary-copy">
    <strong>{hotel.name}</strong>
    <p>{dateLabel(draft.search)} · {nights(draft.search)} ноч. · {guestLabel(draft.search)}</p>
    <small>{room.title}{title&&' · '+title}</small>
   </div>
   {basket?<SpaSummary draft={draft} rows={basket.rows} programInTitle={!!sharedProgram} onPick={onPick}/>:<BookingInclusions draft={draft} example={example}/>}
  </div>
 );
}
