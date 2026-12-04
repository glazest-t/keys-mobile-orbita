import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import type {BookingQuote} from '../../../prototype/domain/booking.mjs';
import {useState,type Dispatch,type SetStateAction} from 'react';
import {Button,Field} from '../ui';
import type {Commerce} from '../booking/model';
import {promotionBasisPoints} from '../booking/promotions';
import {hotelProgramDiscount,hotelProgramProgress,connectHotelProgram,hasHotelProgram,supportsHotelPoints,hotelRewardPoints,type HotelLoyaltySnapshot} from './loyalty';
import {pointsLabel} from './points';
import {usePrototypeCopy} from '../usePrototypeText';
import './rewards.css';

type Props={commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;owner:string;hotelId:string;onConnected:()=>void};
export function HotelCardConnection(p:Props){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[reset,setReset]=useState(false);
 return <form className="benefit-connect" onSubmit={e=>{e.preventDefault();try{const next=connectHotelProgram(p.commerce,p.owner,p.hotelId,email,password);p.setCommerce(next);setPassword('');p.onConnected();}catch(err){setError((err as Error).message);}}}>
 <Field label="Email" type="email" autoComplete="off" value={email} onChange={e=>{setEmail(e.target.value);setError('');}}/>
 <Field label="Пароль" type="password" autoComplete="off" value={password} onChange={e=>{setPassword(e.target.value);setError('');}}/>
 {error&&<p className="field-error" role="alert">{error}</p>}
 <button type="button" className="benefit-text-link" aria-expanded={reset} onClick={()=>setReset(!reset)}>Не помню пароль</button>
 {reset&&<p className="benefit-muted">{novemberEditorialText("Т-3442", "Пароль восстанавливается в личном кабинете программы отеля.", "Восстановить пароль можно в личном кабинете программы лояльности")}</p>}
 <Button type="submit">Войти и подключить карту</Button></form>;
}
export function HotelLoyaltyCheckout({commerce,owner,hotelId,friendly,quote,hotelLoyalty}:{commerce:Commerce;owner:string;hotelId:string;friendly:boolean;quote?:BookingQuote;hotelLoyalty?:HotelLoyaltySnapshot}){
 const pointsAfterStay=usePrototypeCopy('Баллы отеля начисляются после проживания','Баллы начислим после проживания');
 if(friendly||!hasHotelProgram(commerce,owner,hotelId))return null;

 const hasPointsProgram=supportsHotelPoints(hotelId);
 const discount=hotelProgramDiscount(commerce,owner,hotelId);
 const {current:level,levels}=hotelProgramProgress(commerce,owner,hotelId);
 const hasAppliedDiscount=discount>0&&discount>=promotionBasisPoints(hotelId);
 const points=quote?hotelRewardPoints(quote,hotelLoyalty):0;
 const ordinalLevel=level?`${levels.indexOf(level)+1}-й уровень`:'';
 const showsPoints=hasPointsProgram&&!hasAppliedDiscount;
 const discountLevelText=hasPointsProgram&&level
  ?level===levels[0]?' и 1-й уровень':` и уровень «${level.name}»`
  :'';
 const discountPercent=(discount/100).toLocaleString('ru-RU',{maximumFractionDigits:2});
 const pointsText=points>0
  ?<>Вам — <b>{points.toLocaleString('ru-RU')} {pointsLabel(points)}</b>{ordinalLevel?` и ${ordinalLevel} на эту и следующие брони`:' за эту бронь'}</>
  :pointsAfterStay;
 const noteText=hasAppliedDiscount
  ?<>Вам — <b>скидка {discountPercent}%</b>{discountLevelText} на эту и следующие брони</>
  :showsPoints?pointsText:'На эту бронь действует более выгодная акция';
 const illustration=showsPoints?'/brand/illustrations/loyalty-points-card.png':'/brand/illustrations/loyalty-discount-tag.png';

 return <div className="hotel-loyalty-note hotel-loyalty-note--accent">
  <span className="hotel-loyalty-note-copy"><strong>Подключили программу лояльности</strong><small>{noteText}</small></span>
  <img className="hotel-loyalty-note-art" src={illustration} alt="" width={384} height={384} draggable={false}/>
 </div>;
}
