import {useState} from 'react';
import type {BookingQuote} from '../../../prototype/domain/booking.mjs';
import {Icon,Switch} from '../ui';
import {PartialPoints} from './PartialPoints';
import './booking-points.css';
import {useNovember} from '../usePrototypeVariant';
import {pointsLabel} from '../rewards/points';
import {formatMoney,type Draft} from './model';

const pointsText=(n:number)=>n.toLocaleString('ru-RU')+' '+pointsLabel(n);

type Props={
 quote?:BookingQuote;
 busy:boolean;
 onChange:(patch:Pick<Draft,'usePoints'|'pointsToUse'>)=>void;
};

export function BookingPoints({quote,busy,onChange}:Props){
 const editable=useNovember();
 const [value,setValue]=useState<string|null>(null);
 const keys=quote?quote.applied.keysPoints+quote.remaining.keysPoints:0;
 const hotel=quote?.hotelBenefitsAllowed?quote.applied.hotelPoints+quote.remaining.hotelPoints:0;
 const max=Math.min(keys+hotel,Math.floor((quote?.orderTotalMinor??0)/100));
 const applied=quote?.applied.pointsMinor??0;
 const enabled=!!quote?.usePoints&&max>0;
 const text=pointsText(applied/100)+(keys&&hotel?'':hotel?' отеля':' «Ключей»');
 return <section className="booking-points" aria-label="Баллы">
  <Switch checked={enabled} disabled={busy||!max} onChange={usePoints=>onChange({usePoints})}>
   <strong>Списать баллы</strong>
  </Switch>
  {enabled?<div className="cart-points-value">
   {editable?<button type="button" className="text-action" aria-label={'Изменить списание · '+text}
    aria-haspopup="dialog" disabled={busy} onClick={()=>setValue(String(applied/100))}>
    {text}<Icon name="edit" size={16} inheritColor/>
   </button>:<span>{text}</span>}
   <strong role="status">{applied?'−'+formatMoney(applied):formatMoney(0)}</strong>
  </div>:<p>{max?'Доступно '+pointsText(max):'Нет доступных баллов'}</p>}
  <PartialPoints value={value} onInput={setValue} keys={keys} hotel={hotel} max={max} busy={busy}
   onApply={pointsToUse=>onChange({usePoints:true,pointsToUse})}/>
 </section>;
}
