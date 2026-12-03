import type {LodgingDiscountKind} from '../../../prototype/domain/booking.mjs';
import type {HotelLoyaltySnapshot} from '../rewards/loyalty';
import {usePrototypeCopy,usePrototypeText} from '../usePrototypeText';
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
 loyalty?:HotelLoyaltySnapshot;
 onClose:()=>void;
};

export function HotelPrice({offer,loyalty,onClose}:Props){
 const {quote,rate,room,withPoints}=offer;
 const {friendly,discountMinor}=ratePrice(quote);
 const hasPoints=withPoints.applied.pointsMinor>0;
 const heading=usePrototypeCopy('Цена на выбранные даты','Самая низкая цена на ваши даты');
 const finalLabel=usePrototypeCopy('Стоимость проживания',discountMinor?'Проживание со скидками':'Стоимость проживания');
 const edited=usePrototypeText()==='edited';
 const level=loyalty?.levelName
  ?loyalty.levelId==='guest'?'1-й уровень':`Уровень «${loyalty.levelName}»`
  :undefined;
 const discounts=friendly
  ?[{label:'Friendly Rate',amountMinor:discountMinor,detail:undefined}]
  :(quote.discountSteps??[]).map(({kind,amountMinor})=>{
   const showLoyalty=edited&&kind==='hotel-loyalty';
   return {label:showLoyalty?'Скидка по программе лояльности':discountLabels[kind],amountMinor,detail:showLoyalty?level:undefined};
  });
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
   <div><dt>Стоимость без скидок</dt><dd>{formatMoney(quote.lodgingMinor+discountMinor)}</dd></div>
   <div><dt>Общая скидка</dt><dd className={discountMinor?'hotel-price-saving':undefined}>{discountMinor?'−':''}{formatMoney(discountMinor)}</dd></div>
   <div className={hasPoints?undefined:'hotel-price-total'}><dt>{finalLabel}</dt><dd>{formatMoney(quote.lodgingMinor)}</dd></div>
  </dl>
  {(hasDiscounts||hasPoints)&&<details className="hotel-price-discounts">
   <summary>{hasDiscounts?'Из чего складывается скидка':'Оплата баллами'}<Icon name="chevron-down" size={16} inheritColor/></summary>
   <dl>
    {hasDiscounts&&discounts.map(({label,amountMinor,detail})=><div key={label}>
     <dt>{label}{detail&&<span className="hotel-price-discount-level">{detail}</span>}</dt>
     <dd>−{formatMoney(amountMinor)}</dd>
    </div>)}
    {hasPoints&&<div className="hotel-price-points-deduction">
     <dt>Можно списать баллами</dt><dd>−{formatMoney(withPoints.applied.pointsMinor)}</dd>
    </div>}
   </dl>
  </details>}
  {hasPoints&&<dl className="hotel-price-with-points">
   <div className="hotel-price-total"><dt>К оплате с учётом баллов</dt><dd>{formatMoney(withPoints.cashDueMinor)}</dd></div>
  </dl>}
  <Button dismissOnly variant="secondary" onClick={onClose}>Понятно</Button>
 </div>;
}
