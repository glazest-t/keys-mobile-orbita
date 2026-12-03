import type {LodgingDiscountKind} from '../../../prototype/domain/booking.mjs';
import {usePrototypeCopy} from '../usePrototypeText';
import {Button,Icon} from '../ui';
import {ratePrice} from './friendlyRate';
import {formatMoney} from './model';
import {rateTitle,type lowestHotelOffer} from './roomOffers';
import './hotel-price.css';

const discountLabels:Record<LodgingDiscountKind,string>={
 promotion:'Скидка на проживание',
 'long-stay':'Скидка за длительное проживание',
 'early-booking':'Скидка за раннее бронирование',
 mobile:'Мобильная скидка',
 'hotel-loyalty':'Скидка по программе отеля',
};

type Props={
 offer:NonNullable<ReturnType<typeof lowestHotelOffer>>;
 onClose:()=>void;
};

export function HotelPrice({offer,onClose}:Props){
 const {quote,rate,room,withPoints}=offer;
 const {friendly,discountMinor}=ratePrice(quote);
 const hasPoints=withPoints.applied.pointsMinor>0;
 const heading=usePrototypeCopy('Цена на выбранные даты','Самая низкая цена на ваши даты');
 const finalLabel=usePrototypeCopy('Стоимость проживания',discountMinor?'Проживание со скидками':'Стоимость проживания');
 const discounts=friendly
  ?[{label:'Friendly Rate',amountMinor:discountMinor}]
  :(quote.discountSteps??[]).map(({kind,amountMinor})=>({label:discountLabels[kind],amountMinor}));
 const hasDiscounts=discounts.length>0&&discountMinor>0;
 return <div className="hotel-price-breakdown">
  <div className="hotel-price-context">
   <span className="hotel-price-context-icon"><Icon name="best-price" size={20} inheritColor/></span>
   <div className="hotel-price-context-copy">
    <strong>{heading}</strong>
    <span>{room.title} · {rateTitle(rate)}</span>
   </div>
  </div>
  <dl className="hotel-price-totals">
   <div><dt>Стоимость без скидок</dt><dd>{formatMoney(quote.lodgingMinor+discountMinor,2)}</dd></div>
   <div><dt>Общая скидка</dt><dd className={discountMinor?'hotel-price-saving':undefined}>{discountMinor?'−':''}{formatMoney(discountMinor,2)}</dd></div>
   <div className={hasPoints?undefined:'hotel-price-total'}><dt>{finalLabel}</dt><dd>{formatMoney(quote.lodgingMinor,2)}</dd></div>
  </dl>
  {(hasDiscounts||hasPoints)&&<details className="hotel-price-discounts">
   <summary>{hasDiscounts?'Из чего складывается скидка':'Оплата баллами'}<Icon name="chevron-down" size={16} inheritColor/></summary>
   <dl>
    {hasDiscounts&&discounts.map(({label,amountMinor})=><div key={label}><dt>{label}</dt><dd>−{formatMoney(amountMinor,2)}</dd></div>)}
    {hasPoints&&<div className="hotel-price-points-deduction">
     <dt>Можно списать баллами</dt><dd>−{formatMoney(withPoints.applied.pointsMinor,2)}</dd>
    </div>}
   </dl>
  </details>}
  {hasPoints&&<dl className="hotel-price-with-points">
   <div className="hotel-price-total"><dt>К оплате с учётом баллов</dt><dd>{formatMoney(withPoints.cashDueMinor,2)}</dd></div>
  </dl>}
  <Button dismissOnly variant="secondary" onClick={onClose}>Понятно</Button>
 </div>;
}
