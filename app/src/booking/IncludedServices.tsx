import {Icon} from '../ui';
import './booking-summary.css';

const servicePlural = new Intl.PluralRules('ru');

export function IncludedServices({label,services}:{label:string;services:readonly string[]}){
 const count=services.length;
 const form=servicePlural.select(count);
 const serviceCount=`${count} ${form==='one'?'услуга':form==='few'?'услуги':'услуг'}`;

 return (
  <details className="booking-summary-inclusions">
    <summary>
     <Icon name="gift" size={18} inheritColor/>
     <span>{label}</span>
     <span className="booking-summary-inclusions-count">{serviceCount}</span>
     <span className="booking-summary-inclusions-chevron"><Icon name="chevron-down" size={16} inheritColor/></span>
    </summary>
    <ul role="list">
     {services.map(title=><li key={title}>{title}</li>)}
    </ul>
  </details>
 );
}
