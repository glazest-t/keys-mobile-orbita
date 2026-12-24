import {formatVoucherPrice,sharedServices} from './voucherOptions';
import {roomVisual} from './roomVisuals';
import {RoomPrograms,ProgramSeats,ProgramTotal,ResortContactPicker} from './ResortBooking';
import {spaBasket,spaGuestError,spaPartyError,updateSpaSearch} from './sanatorium';
import {BookingSummary,type BookingSummaryExample} from './BookingSummary';
import {BookingLegal} from './BookingLegal';
import {CheckoutReview} from './CheckoutReview';
import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import {RoomFilterBar} from './RoomFilterBar';
import {usePrototypeCopy,usePrototypeText} from '../usePrototypeText';
import {selectPrototypeText} from '../prototypeText';
import {beginBookingPayment} from './pendingPayment';
import {cancellationTerms,cancellationPolicyFor,policyPenalty} from './bookingCancellation';
import {bookingCostLines} from './bookingPaymentView';
import type {ReactNode} from 'react';
import {DraftPaymentSummary} from './BookingPaymentSummary';
import {BookingSteps} from './BookingSteps';
import {useNovember} from '../usePrototypeVariant';
import {ServiceSheet} from './ServiceSheet';
import {BookingReward} from './BookingReward';
import {DesktopNearbyDates} from './DesktopNearbyDates';
import {DesktopBookingServices} from './DesktopBookingServices';
import {availableBookingAddOns,bookingAddOnDetails,bookingServiceItems,isBookingBreakfast} from './bookingAddOns';
import {DesktopRoomSearch} from './DesktopRoomSearch';
import {DesktopBookingSearchEditor} from './DesktopBookingSearchEditor';
import {visibleBooking} from './bookingShare';
import {BookingRecord} from './BookingRecord';
import {isDesktop} from '../desktop/surface';
import {BookingGuestContact} from './BookingGuestContact';
import type {BookingCompanion} from './bookingGuestSelection';
import {interactionMotion} from '../interactions';
import {HotelLoyaltyCheckout} from '../rewards/HotelCardConnection';
import {FriendlyRateBadge} from '../hotelier/FriendlyRateBadge';
import {ratePrice} from './friendlyRate';
import {SwipePreferences} from './SwipeWelcome';
import {applySwipePreferences} from './swipePreferences';
import {BookingTimes,BookingTimeEditor} from './StayTimeFields';
import {selectBookingTime,selectedBookingTime} from './bookingTimes';
import {ResultsSearch,searchDatesAndGuestsTitle} from './ResultsSearch';
import {compactDates} from './FindPage';
import {guestCountLabel} from './search';
import './results-header.css';
import {GuestActions,StayWishesButton,GuestEditor,BookingGuestDetails} from './GuestDetails';
import {trimGuests,prefillAdditionalGuest,resortGuestPatch} from './bookingParty';
import {createContext,useContext,useEffect,useLayoutEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import {FlowStack,MobileScroll,BottomSheet,useFlow,useKeyboard, type FlowScreen} from '../mobile';
import {Button,Field,Icon,IconButton} from '../ui';
import {type User} from '../state';
import {enrollHotelProgramAtCheckout,hotelLoyaltySnapshot} from '../rewards/loyalty';
import {catalog,type Commerce,type Draft,previewBookingQuote,quoteDraft,formatMoney,dateLabel,guestLabel,nights,contactErrors,additionalGuestError,commitBooking,available,cancellationLabel} from './model';
import {DatePicker,GuestPicker} from './SearchControls';
import {HotelOverview} from './HotelOverview';
import './booking.css';
import {PaymentChoices} from './PaymentChoices';
import {BookingPoints} from './BookingPoints';
import {RoomsSelection,RoomGalleryProvider} from './Rooms';
import {selectRoomRate,updateRoomSearch} from './roomOffers';
import {HotelDetailProvider,hotelDetailScreen} from './HotelDetails';

type Props={onToast:(message:string)=>void;summaryExample?:BookingSummaryExample;onPushWatchSaved:(key:string)=>void;commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;user:User|null;onSaveCompanion:(guest:BookingCompanion)=>void;onClose:()=>void;onLogin:()=>void;onTrip:(id:string)=>void;failNext:boolean;onPaymentAttempt:()=>void;onNavigate:(route:string)=>void};
const Context=createContext<(Props&{active:string;activate:(key:string)=>void;applyDates:(s:Draft['search'],pick?:{key:string;id:string})=>string|undefined;busy:boolean;pay:()=>void;error:string;setError:(s:string)=>void;saveContact:boolean;setSaveContact:(checked:boolean)=>void;saveBookingContact:()=>void;editGuest:(index:number)=>void;edit:(s:'search'|'dates'|'guests'|'services'|'room'|'secondGuest'|'wishes'|'arrival'|'departure')=>void})|null>(null);
const useBooking=()=>useContext(Context)!;
const names:Record<string,string>={hotel:'Об отеле',rooms:'Выбор номера',vouchers:'Выбор путёвок',guest:'Данные гостя',checkout:'Оплата',confirmation:'Ваша бронь',services:'Добавить к поездке'};
const desktopBookingTitle=()=>novemberEditorialText("Т-0313", "Оформление бронирования", "Данные брони");
function ResortHeader({step,back,disabled}:{step:1|2|3;back?:()=>void;disabled?:boolean}){
 const backLabel=step===2?'К выбору номера':'К выбору путёвок';
 return <header className="desktop-resort-header desktop-booking-title">
  {back&&<button type="button" className="desktop-hotel-back" aria-label={backLabel} title={backLabel} onClick={back} disabled={disabled}>
   <span className="desktop-hotel-back-icon"><Icon name="back" size={20} inheritColor/></span>
  </button>}
  {step===1?<h2>{names.rooms}</h2>:<h1>{step===2?names.vouchers:desktopBookingTitle()}</h1>}
  <span className="desktop-resort-step" aria-current="step">Шаг {step} из 3</span>
 </header>;
}
function useBackToRooms(){
 const flow=useFlow();
 return ()=>{
  if(flow.canGoBack)flow.pop();else flow.replace(screen('hotel'));
  requestAnimationFrame(()=>document.getElementById('hotel-rooms')?.scrollIntoView({block:'start'}));
 };
}
function VoucherHeader(){
 const ctx=useBooking(),draft=ctx.commerce.draft!;
 const back=useBackToRooms();
 if(isDesktop)return <ResortHeader step={2} back={back}/>;
 const room=catalog.rooms.find(r=>r.id===draft.roomId)!;
 const photo=roomVisual(room.id).photos[0];
 return <div className="spa-program-header"><FlowHeader page="vouchers"/>
  <div className="spa-selected-room">
   {photo&&<img src={photo.src} alt=""/>}
   <span>{room.title}</span>
  </div>
  <ProgramSeats draft={draft} active={ctx.active} activate={ctx.activate}/>
 </div>;
}
function DesktopCartDates(){
 const {commerce,edit,busy}=useBooking(),d=commerce.draft!;
 return (
  <div className="desktop-cart-dates"><div><strong>{dateLabel(d.search)}</strong><p>{nights(d.search)} ноч. · {guestLabel(d.search)}</p></div><button className="text-action" disabled={busy} aria-label="Изменить даты и гостей" onClick={()=>edit('search')}><Icon name="edit" size={16} inheritColor/>Изменить</button></div>
 );
}
function CartRoom({draft,back}:{draft:Draft;back?:()=>void}){
 const room=catalog.rooms.find(r=>r.id===draft.roomId)!;
 const hotel=catalog.hotels.find(h=>h.id===draft.hotelId)!;
 const photo=roomVisual(room.id).photos[0];
 const details=<>
  {photo&&<img src={photo.src} alt=""/>}
  <span><strong>{hotel.name}</strong><small>{room.title}</small></span>
 </>;
 return back?<button type="button" className="desktop-voucher-room" onClick={back} aria-label={'Изменить номер · '+room.title}>
  {details}<Icon name="edit" size={18} inheritColor/>
 </button>:<div className="desktop-voucher-room">{details}</div>;
}
function VoucherTrip(){
 const {commerce,active,activate}=useBooking(),draft=commerce.draft!;
 const back=useBackToRooms();
 const {count,rows}=spaBasket(draft);
 return <section className="desktop-booking-rail desktop-payment-summary desktop-resort-cart desktop-voucher-cart">
  <h2>Ваша поездка</h2>
  <CartRoom draft={draft} back={back}/>
  <DesktopCartDates/>
  <div className="desktop-cart-price-groups">
   <section className="desktop-cart-cost-group">
    {rows.length===1?<><h3>Путёвка</h3><p className="desktop-cart-included" aria-live="polite">{rows[0].program?.name??'Не выбрана'}</p></>:<>
     <header className="desktop-voucher-count"><h3>Путёвки</h3><span aria-live="polite">Выбрано {count} из {rows.length}</span></header>
     <ProgramSeats draft={draft} active={active} activate={activate}/>
    </>}
   </section>
  </div>
 </section>;
}
function VoucherFooter(){
 const ctx=useBooking(),flow=useFlow(),draft=ctx.commerce.draft!;
 const proceed=()=>{
  if(!spaBasket(draft).complete)return;
  ctx.setError('');
  ctx.setCommerce(s=>({...s,draft:s.draft?{...s.draft,...resortGuestPatch(s.draft,null),step:'guest'}:null}));
  if(!ctx.user)ctx.onLogin();else flow.push(screen('guest'));
 };
 const total=<ProgramTotal draft={draft} active={ctx.active} activate={ctx.activate} onNext={proceed}/>;
 return isDesktop?<><VoucherTrip/>{total}</>:total;
}
function screen(id:string):FlowScreen{
 if(id==='vouchers')return {id,headerHeight:120,header:isDesktop?undefined:()=> <VoucherHeader/>,footerHeight:isDesktop?112:128,footer:()=> <VoucherFooter/>,render:()=> <BookingPage page={id}/>};
 if(isDesktop&&id==='guest')id='checkout';return {id,headerHeight:id==='rooms'&&!isDesktop?112:0,header:id==='rooms'&&!isDesktop?()=> <RoomsHeader/>:undefined,footerHeight:id==='rooms'||(id==='checkout'&&!isDesktop)?0:['hotel','confirmation'].includes(id)?76:id==='checkout'?160:['guest','services'].includes(id)?128:112,footer:id==='rooms'||(isDesktop&&id==='hotel')||(!isDesktop&&id==='checkout')?undefined:()=> <FlowFooter/>,render:()=> <BookingPage page={id}/>};}
function RoomsHeader(){const ctx=useBooking();return <div className="rooms-fixed-header"><FlowHeader page="rooms"/><RoomFilterBar commerce={ctx.commerce} setCommerce={ctx.setCommerce} owner={ctx.user?.phone||null} disabled={ctx.busy}/></div>;}
function HotelPreferencesEditor(){
 const {commerce,setCommerce,user}=useBooking(),flow=useFlow(),actor=user?.phone||'guest';
 const november=useNovember();
 const [selected,setSelected]=useState(()=>[...(commerce.swipePreferences?.[actor]?.themes||[])]);
 useEffect(()=>{if(november)flow.pop();},[november]);
 if(november)return null;
 return <SwipePreferences selected={selected} onChange={setSelected} saveMode backLabel="Назад к отелю" onClose={()=>flow.pop()} onContinue={()=>{setCommerce(s=>applySwipePreferences(s,actor,selected));flow.pop();}}/>;
}
function FlowHeader({page}:{page:string}){const {busy,onClose,edit,commerce}=useBooking(),flow=useFlow();
 if(['rooms','vouchers','guest','checkout','services'].includes(page)&&!isDesktop){
  const search=commerce.draft!.search;
  const previous=page==='rooms'?'hotel':page==='vouchers'?'rooms':page==='guest'?(commerce.draft!.spa?'vouchers':'rooms'):'guest';
  const title=['guest','checkout'].includes(page)?'Оформление брони':names[page];
  const summary=<span><strong>{title}</strong><small>{compactDates(search)} · {guestCountLabel(search)}</small></span>;
  return <div className="booking-header booking-search-header">
   <IconButton name="back" label={page==='rooms'?'Назад к отелю':'Назад'} disabled={busy} onClick={()=>{if(flow.canGoBack)flow.pop();else flow.replace(screen(previous));}}/>
   {page==='services'?<div className="results-search-summary">{summary}</div>:
   <button className="results-search-edit" disabled={busy} aria-label={`Изменить даты и гостей: ${dateLabel(search)}, ${guestLabel(search)}`} onClick={()=>edit('search')}>
    {summary}<span className="results-edit-hint" aria-hidden="true"><Icon name="edit" size={18} inheritColor/></span>
   </button>}
  </div>;
 }
 if(isDesktop&&commerce.draft?.spa&&['guest','checkout'].includes(page)){
  return <ResortHeader step={3} disabled={busy}
   back={()=>flow.previous?.id==='vouchers'?flow.pop():flow.replace(screen('vouchers'))}/>;
 }
 const parent:Record<string,string>={rooms:'hotel',vouchers:'rooms',guest:'rooms',checkout:isDesktop?'rooms':'guest',services:'guest'};if(isDesktop&&['guest','checkout'].includes(page))return <div className="booking-header"><button className="desktop-hotel-back" disabled={busy} onClick={()=>{if(flow.canGoBack)flow.pop();else flow.replace(screen('rooms'));}}><span className="desktop-hotel-back-icon"><Icon name="back" size={20} inheritColor/></span><span>К выбору номера</span></button></div>;return <div className="booking-header"><button className="k-icon-button" disabled={busy} aria-label="Назад" onClick={()=>{if(page==='confirmation')onClose();else if(flow.canGoBack)flow.pop();else if(parent[page])flow.replace(screen(parent[page]));else onClose();}}><Icon name="back" size={20}/></button><span>{['guest','checkout'].includes(page)?(isDesktop?'К выбору номера':'Оформление брони'):names[page]}</span>{page==='rooms'?<button className="k-icon-button room-search-edit" disabled={busy} aria-label="Изменить даты и гостей" title="Изменить даты и гостей" onClick={()=>edit('search')}><Icon name="edit" size={18} inheritColor/></button>:<span aria-hidden="true"/>}</div>;}
function BookingProgress({step}:{step:1|2}){
 const {commerce}=useBooking();
 if(isDesktop)return commerce.draft?.spa?null:<div className="desktop-booking-title"><h1>{desktopBookingTitle()}</h1></div>;
 return <BookingSteps step={step} title={step===1?novemberEditorialText("Т-0313", 'Данные бронирования', "Данные брони"):'Подтверждение и оплата'}/>;
}
function ServiceOptions({catalogue=!isDesktop}:{catalogue?:boolean}){const {commerce,setCommerce,busy}=useBooking();return <DesktopBookingServices commerce={commerce} setCommerce={setCommerce} disabled={busy} catalogue={catalogue}/>;}

function Price({children,settlement=true}:{children?:ReactNode;settlement?:boolean}){const {commerce,user}=useBooking();let q;try{q=previewBookingQuote(commerce,user?.phone||null);}catch(e){return <p role="alert" className="field-error">{(e as Error).message}</p>;}return <DraftPaymentSummary draft={commerce.draft!} quote={q} pointsControl={children} showSettlement={settlement}/>;}
function DesktopCartCost(){
 const {commerce,user}=useBooking(),d=commerce.draft!;
 let q;try{q=previewBookingQuote(commerce,user?.phone||null);}catch{return null;}
 const {price,services}=bookingCostLines(d,q);
 const rows=d.spa?spaBasket(d).rows:undefined;
 const included=rows?sharedServices(d.hotelId,rows.map(row=>row.program)):[];
 return <div className="desktop-cart-price-groups">
  <section aria-label={rows?'Путёвки':'Проживание и скидки'} className="desktop-cart-cost-group">
   {rows?<>
    <h3>Путёвки</h3>
    {rows.map(({seat,program,price:amount},index)=>{
     const person=index?d.spa?.people[seat.key]:d.contact;
     return <div key={seat.key} className="desktop-cart-voucher">
      <span>{seat.label}{person?.name&&' · '+person.name}</span>
      <span>{formatVoucherPrice(amount)}</span>
      <small>{program?.name}</small>
     </div>;
    })}
   </>:<div><span>Проживание за {q.nights} ноч.</span><span>{formatMoney(price.baseMinor)}</span></div>}
   {price.discountMinor>0&&<div><span>{price.friendly?<FriendlyRateBadge percent={price.percent}/>:<>Скидка на проживание −{price.percent}%</>}</span><span>−{formatMoney(price.discountMinor)}</span></div>}
  </section>
  {(services.length>0||included.length>0)&&<section className="desktop-cart-cost-group">
   <h3>Услуги</h3>
   {included.length>0&&<p className="desktop-cart-included">Включено для каждого · {included.join(', ')}</p>}
   {services.map(service=><div key={service.id}><span>{service.title}</span><span>{formatMoney(service.amount)}</span></div>)}
  </section>}
 </div>;
}
function DesktopPaymentSummary(){
 const {commerce,busy,user,setCommerce,setError}=useBooking(),d=commerce.draft!;
 let q;try{q=previewBookingQuote(commerce,user?.phone||null);}catch{}
 return <>
 <section className={'desktop-booking-rail desktop-payment-summary'+(d.spa?' desktop-resort-cart':'')}>
  <h2>Ваша поездка</h2>
  {d.spa&&<CartRoom draft={d}/>}
  <DesktopCartDates/>
  <DesktopCartCost/>
 </section>
 <BookingPoints quote={q} busy={busy} onChange={patch=>{
  setError('');
  setCommerce(c=>c.draft?{...c,draft:{...c.draft,...patch}}:c);
 }}/>
 </>;
}
function DesktopCheckoutSubmit(){
 const ctx=useBooking(),d=ctx.commerce.draft!;
 let q;try{q=previewBookingQuote(ctx.commerce,ctx.user?.phone||null);}catch{}
 return <div className="desktop-checkout-submit">{ctx.error&&<p className="booking-error" role="alert">{ctx.error}</p>}<Button className="checkout-pay-button" busy={ctx.busy} disabled={!q} onClick={ctx.pay}>{d.method==='at_hotel'||(q?.paymentSchedule?.nowMinor??q?.cashDueMinor)===0?'Подтвердить бронь':'Оплатить'}</Button></div>;
}
function FlowFooter(){const [priceOpen,setPriceOpen]=useState(false),keyboard=useKeyboard();const ctx=useBooking(),flow=useFlow(),d=ctx.commerce.draft;
 useEffect(()=>{ctx.setError('');},[flow.current.id]);let q;try{q=previewBookingQuote(ctx.commerce,ctx.user?.phone||null);}catch{}if(!d)return null;
 const serviceItems=bookingServiceItems(d,nights(d.search));
 const servicesPage=flow.current.id==='services';
 const action=()=>{ctx.setError('');if(flow.current.id==='services'){if(flow.canGoBack)flow.pop();else flow.replace(screen('guest'));return;}if(flow.current.id==='hotel')flow.push(screen('rooms'));else if(flow.current.id==='rooms'){ctx.setCommerce(s=>({...s,draft:s.draft?{...s.draft,step:'guest',contact:{...s.draft.contact,name:s.draft.contact.name||ctx.user?.name||'',phone:s.draft.contact.phone||ctx.user?.phone||''}}:null}));if(!ctx.user)ctx.onLogin();else flow.push(screen('guest'));}else if(flow.current.id==='guest'){if(Object.keys(contactErrors(d.contact)).length){ctx.setError('Проверьте обязательные поля');return;}if(d.spa&&spaGuestError(d)){ctx.setError(spaGuestError(d));return;}if(additionalGuestError(d)){ctx.setError(additionalGuestError(d));return;}ctx.saveBookingContact();flow.push(screen('checkout'));}else if(flow.current.id==='checkout')ctx.pay();else ctx.onTrip(d.id);};
 const label=flow.current.id==='services'?'Готово':flow.current.id==='hotel'?'Выбрать номер':flow.current.id==='rooms'?'Продолжить':flow.current.id==='guest'?'Продолжить':flow.current.id==='checkout'?(d.method==='at_hotel'||(q?.paymentSchedule?.nowMinor??q?.cashDueMinor)===0?'Подтвердить бронь':'Оплатить'):'К поездке';
 return <><div className={'booking-footer '+(flow.current.id==='guest'?'guest-cta':servicesPage?'services-cta':flow.current.id==='hotel'?'hotel-cta':flow.current.id==='checkout'?'checkout-cta':flow.current.id==='confirmation'?'confirmation-cta':'')}>{isDesktop&&flow.current.id!=='confirmation'&&(flow.current.id==='checkout'?<DesktopPaymentSummary/>:<section className="desktop-booking-rail"><h2>{flow.current.id==='hotel'?'Ваше бронирование':'Ваша поездка'}</h2><strong>{catalog.hotels.find(h=>h.id===d.hotelId)?.name}</strong><p>{dateLabel(d.search)}</p><p>{guestLabel(d.search)}</p><button className="text-action" onClick={()=>ctx.edit('search')}><Icon name="edit" size={16} inheritColor/>Изменить даты и гостей</button>{flow.current.id!=='hotel'&&<Price/>}</section>)}{ctx.error&&!(isDesktop&&flow.current.id==='checkout')&&<p className="booking-error" role="alert">{ctx.error}</p>}{!['hotel','confirmation'].includes(flow.current.id)&&!(isDesktop&&flow.current.id==='checkout')&&q&&<>{flow.current.id==='checkout'&&(!isDesktop||d.method==='at_hotel'||!!q.paymentSchedule?.laterMinor)&&<div><span>В отеле</span><span>{formatMoney(q.paymentSchedule?.laterMinor??(d.method==='at_hotel'?q.cashDueMinor:0))}</span></div>}{flow.current.id==='services'?<button className="footer-total booking-total-details booking-services-total" disabled={ctx.busy} aria-label={`Посмотреть добавленные услуги: ${serviceItems.length}`} aria-haspopup="dialog" aria-expanded={priceOpen} onClick={()=>{keyboard.hide();setPriceOpen(true);}}><span className="booking-services-total-label">Добавлено <span className="booking-services-count">{serviceItems.length}</span></span><strong>{formatMoney(q.serviceTotalMinor)}</strong><span className="booking-total-arrow"><Icon name="chevron-down" size={18} inheritColor/></span></button>:d.spa&&flow.current.id==='guest'?(
 <div className="resort-guest-total"><span>Итого</span><strong>{formatVoucherPrice(q.orderTotalMinor)}</strong></div>
 ):<button className="footer-total booking-total-details" onFocus={event=>{const screen=event.currentTarget.closest<HTMLElement>('[data-phone-screen]');if(screen)screen.scrollTop=0;}} disabled={ctx.busy} aria-label="Посмотреть расчёт стоимости бронирования" aria-haspopup="dialog" aria-expanded={priceOpen} onClick={()=>{keyboard.hide();setPriceOpen(true);}}><span className="booking-total-label"><span>{flow.current.id==='checkout'?(isDesktop&&d.method!=='at_hotel'&&!q.paymentSchedule?.laterMinor?'К оплате':'Сейчас к оплате'):'Итого'}</span><small>Расчёт стоимости</small></span><strong>{formatMoney(flow.current.id==='checkout'?(q.paymentSchedule?.nowMinor??q.cashDueMinor):q.orderTotalMinor)}</strong><span className="booking-total-arrow"><Icon name="chevron-down" size={18} inheritColor/></span></button>}</>}{isDesktop&&flow.current.id==='checkout'&&q&&<section className="desktop-cart-settlement" aria-label="Оплата">
 {d.spa?<div className="resort-payment-total">
  <span>Сейчас к оплате</span><strong>{formatVoucherPrice(q.paymentSchedule?.nowMinor??q.cashDueMinor)}</strong>
 </div>:<button className="footer-total booking-total-details" disabled={ctx.busy} aria-label="Посмотреть расчёт стоимости бронирования" aria-haspopup="dialog" aria-expanded={priceOpen} onClick={()=>setPriceOpen(true)}><span className="booking-total-label">Сейчас к оплате</span><strong>{formatMoney(q.paymentSchedule?.nowMinor??(d.method==='at_hotel'?0:q.cashDueMinor))}</strong></button>}
 {(q.paymentSchedule?.laterMinor??(d.method==='at_hotel'?q.cashDueMinor:0))>0&&<div className="desktop-cart-pay-later"><span>{d.spa?'До заезда':'В отеле при заселении'}</span><strong>{(d.spa?formatVoucherPrice:formatMoney)(q.paymentSchedule?.laterMinor??q.cashDueMinor)}</strong></div>}</section>}{isDesktop&&flow.current.id==='checkout'&&q&&<BookingReward quote={q} hotelLoyalty={ctx.user?hotelLoyaltySnapshot(ctx.commerce,ctx.user.phone,d.hotelId,d.rateId):undefined}/>}{!(isDesktop&&flow.current.id==='checkout')&&<Button busy={ctx.busy} disabled={flow.current.id!=='confirmation'&&!q} onClick={action}>{label}</Button>}</div>{isDesktop&&flow.current.id==='checkout'&&<DesktopCheckoutSubmit/>}<BottomSheet open={priceOpen} onOpenChange={setPriceOpen} title={servicesPage?'Добавленные услуги':'Расчёт стоимости'} snap={.8}><div className="sheet-body booking-price-details" onFocusCapture={event=>{const screen=event.currentTarget.closest<HTMLElement>('[data-phone-screen]');if(screen)screen.scrollTop=0;}}><div className="booking-price-content">{servicesPage?<div className="booking-services-basket">{serviceItems.length?<div className="booking-services-basket-list">{serviceItems.map(item=><div className="booking-services-basket-row" key={item.id}><span><strong>{bookingAddOnDetails(item.id)?.title||item.title}</strong>{isBookingBreakfast(item.id)?<small>{d.search.adults+d.search.childrenAges.length} гост. × {nights(d.search)} дн. × {formatMoney(item.unitPriceMinor)}</small>:item.stayTime?<small>{item.stayTime.kind==='arrival'?'Заезд с':'Выезд до'} {selectedBookingTime(d,item.stayTime.kind as 'arrival'|'departure').time}</small>:null}</span><b>{formatMoney(item.unitPriceMinor*item.quantity)}</b><button type="button" className="booking-service-remove" aria-label={`Удалить услугу: ${item.title}`} title="Удалить услугу" disabled={ctx.busy} onClick={()=>{ctx.setError('');ctx.setCommerce(current=>current.draft?.id===d.id?{...current,draft:{...current.draft,services:current.draft.services.filter(id=>id!==item.id)}}:current);}}><Icon name="trash" size={20} inheritColor/></button></div>)}</div>:<p className="booking-services-basket-empty">Пока ничего не добавлено. Выберите услуги для вашей поездки.</p>}<div className={d.spa&&!isDesktop?'booking-services-basket-total resort-services-total':'booking-services-basket-total'}><span>Итого за услуги</span><strong>{formatMoney(q?.serviceTotalMinor||0)}</strong></div></div>:<Price/>}</div><Button dismissOnly onClick={event=>{const screen=event.currentTarget.closest<HTMLElement>('[data-phone-screen]');if(screen)screen.scrollTop=0;setPriceOpen(false);}}>Понятно</Button></div></BottomSheet></>;

}
function BookingPage({page}:{page:string}){
 const november=useNovember();
 const addServicesLabel=usePrototypeCopy('Добавить к поездке','Добавить услуги к поездке');
 const ctx=useBooking(),flow=useFlow(),d=ctx.commerce.draft!;
 let rewardQuote;try{if(page==='checkout')rewardQuote=previewBookingQuote(ctx.commerce,ctx.user?.phone||null);}catch{}
 const desktopPolicy=page==='checkout'&&isDesktop?cancellationPolicyFor(d):undefined;
 const desktopPenalty=november&&rewardQuote&&desktopPolicy&&!desktopPolicy.guests?policyPenalty(rewardQuote.lodgingMinor,rewardQuote.nights,desktopPolicy):0;
 const hotelLoyalty=page==='checkout'&&ctx.user?hotelLoyaltySnapshot(ctx.commerce,ctx.user.phone,d.hotelId,d.rateId):undefined;
 const current=flow.current.id===page,mainRef=useRef<HTMLElement>(null);
 useEffect(()=>{if(isDesktop&&current&&ctx.error)mainRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();},[ctx.error,current]);
 useEffect(()=>{if(current&&page!=='confirmation')ctx.setCommerce(s=>s.draft&&s.draft.step!==page?{...s,draft:{...s.draft,step:page}}:s);},[current,page]);
 const hotel=catalog.hotels.find(h=>h.id===d.hotelId)!;
 const owner=ctx.user?.phone;
 const account=owner?ctx.commerce.accounts[owner]:undefined;
 const activeCheckout=current&&page==='checkout';
 const {setCommerce}=ctx;
 useLayoutEffect(()=>{
  if(!activeCheckout||!owner||!account)return;
  setCommerce(s=>s.draft?.id===d.id?enrollHotelProgramAtCheckout(s,owner):s);
 },[activeCheckout,owner,account,d.id,d.hotelId,d.rateId,d.bookingFor,setCommerce]);
 const change=(patch:Partial<Draft>)=>{ctx.setError('');ctx.setCommerce(s=>({...s,draft:s.draft?{...s.draft,...patch}:null}));};
 const errors=ctx.error?contactErrors(d.contact):{};
 const addOns=availableBookingAddOns(d);
 const addedCount=addOns.filter(service=>d.services.includes(service.id)).length;
 const contact=<BookingGuestContact draft={d} errors={errors} onChange={change} saveContact={ctx.saveContact} onSaveContactChange={ctx.setSaveContact}/>;
 const guestFields=<><BookingTimes draft={d} onEdit={ctx.edit}/><section className="hotel-section">
  {d.spa?<div className="section-label primary-guest-heading">
    <h2>Основной гость</h2>
    {ctx.user&&<ResortContactPicker draft={d} user={ctx.user} change={patch=>{ctx.setSaveContact(false);change(patch);}}/>}
  </div>:<h2>Гость</h2>}
  {contact}<GuestActions draft={d} onEdit={ctx.editGuest}/>
 </section>{addOns.length>0&&(isDesktop?<section className="hotel-section desktop-checkout-services"><h2>{addServicesLabel}</h2><ServiceOptions/></section>:<button className="booking-extras" onClick={()=>flow.push(screen('services'))}><span className="icon-tile"><Icon name="plus" size={22} inheritColor/></span><span><strong>{addServicesLabel}</strong><small>{addOns.slice(0,2).map(service=>bookingAddOnDetails(service.id)!.title).join(' · ')}</small></span>{addedCount>0?<b>{addedCount} добавлено</b>:<Icon name="chevron-right" size={18} inheritColor/>}</button>)}<StayWishesButton draft={d} onClick={()=>ctx.edit('wishes')}/></>;
 const editVoucher=(key:string)=>{
  ctx.activate(key);
  if(flow.previous?.id==='vouchers')flow.pop();else flow.replace(screen('vouchers'));
 };
 const chooseRate=(rateId:string)=>{
  try{
   const next=selectRoomRate(ctx.commerce,owner||null,rateId);
   const draft=next.draft!;
   ctx.setError('');
   if(draft.spa){
    ctx.activate(spaBasket(draft).rows.find(row=>!row.program)?.seat.key??'adult-0');
    ctx.setCommerce(next);
    flow.push(screen('vouchers'));
    return;
   }
   next.draft={...draft,step:'guest'};
   ctx.setCommerce(next);
   if(!ctx.user)ctx.onLogin();else flow.push(screen('guest'));
  }catch(e){ctx.setError((e as Error).message);}
 };
 if(page==='vouchers'&&d.spa)return <>{isDesktop&&<VoucherHeader/>}<RoomPrograms draft={d} active={ctx.active} activate={ctx.activate}
  change={change} applyDates={ctx.applyDates} disabled={!current||ctx.busy}/></>;
 if(page==='rooms')return <RoomsSelection setCommerce={ctx.setCommerce} header={isDesktop?<div inert={!current} aria-hidden={!current}><FlowHeader page={page}/></div>:null} error={ctx.error} active={current&&!ctx.busy} commerce={ctx.commerce} owner={ctx.user?.phone||null} onEdit={ctx.edit} onChoose={chooseRate}/>;
 return <MobileScroll className={"booking-scroll "+(page!=="hotel"?"page-scroll":"")+(page==='services'?' booking-services-scroll':'')}>{!["hotel","confirmation"].includes(page)&&<div inert={!current} aria-hidden={!current}><FlowHeader page={page}/></div>}<main ref={mainRef} className={"booking-content "+(page==='hotel'?'hotel-page':page==='confirmation'?'confirmation-page':page==='rooms'?'rooms-page':page==='checkout'?'checkout-page':'')} inert={!current||ctx.busy} aria-hidden={!current}>
 {page==='hotel'?<HotelOverview onPushWatchSaved={ctx.onPushWatchSaved} onResults={()=>d.returnTo?.startsWith('favorite')?ctx.onClose():ctx.onNavigate('results')} rooms={isDesktop?<section id="hotel-rooms" className="desktop-hotel-rooms">{d.spa&&<ResortHeader step={1}/>}<DesktopRoomSearch key={JSON.stringify(d.search)} value={d.search} onApply={search=>{if(d.spa)return ctx.applyDates(search);try{ctx.setCommerce(updateRoomSearch(ctx.commerce,ctx.user?.phone||null,search));ctx.setError('');}catch(e){return (e as Error).message;}}}/><DesktopNearbyDates commerce={ctx.commerce} owner={ctx.user?.phone||null} onApply={(search,pricedCommerce)=>{if(d.spa)return ctx.applyDates(search);try{ctx.setCommerce(updateRoomSearch(pricedCommerce,ctx.user?.phone||null,search));ctx.setError('');}catch(e){return (e as Error).message;}}}/><RoomsSelection embedded setCommerce={ctx.setCommerce} header={null} error={ctx.error} active={current&&!ctx.busy} commerce={ctx.commerce} owner={ctx.user?.phone||null} onEdit={ctx.edit} onChoose={chooseRate}/></section>:undefined} commerce={ctx.commerce} setCommerce={ctx.setCommerce} owner={ctx.user?.phone||null} onBack={ctx.onClose} onPreferences={()=>flow.push({id:"hotel-preferences",headerHeight:0,footerHeight:0,render:()=> <HotelPreferencesEditor/>})} onDetail={(kind,nearby)=>flow.push(hotelDetailScreen(kind,nearby))}/>:
 page==='services'?<ServiceOptions catalogue/>:
 page==='guest'?<><BookingProgress step={1}/><BookingSummary draft={d} example={ctx.summaryExample} onPick={editVoucher}/>{guestFields}</>:
 page==='checkout'?<><BookingProgress step={2}/><BookingSummary draft={d} example={ctx.summaryExample} onPick={isDesktop&&d.spa&&!ctx.busy?editVoucher:undefined}/>{isDesktop&&guestFields}{owner&&d.hotelLoyaltyEnrolledFor===owner&&d.bookingFor!=='other'&&<HotelLoyaltyCheckout commerce={ctx.commerce} owner={owner} hotelId={hotel.id} friendly={d.rateId.includes('friendly')} quote={rewardQuote} hotelLoyalty={hotelLoyalty}/>}<PaymentChoices draft={d} onChange={change}/>{!isDesktop?<CheckoutReview hotelLoyalty={hotelLoyalty} draft={d} quote={rewardQuote} price={<Price settlement={!d.spa}>
  <BookingPoints quote={rewardQuote} busy={ctx.busy} onChange={change}/>
 </Price>} busy={ctx.busy} error={ctx.error} onPay={ctx.pay}/>:<><div className="cancellation-note"><Icon name="info" size={18}/><span>{desktopPolicy&&cancellationTerms(d.search.checkIn,desktopPolicy).map(text=><span className="cancellation-sentence" key={text}>{text}</span>)}{desktopPenalty>0?<span className="cancellation-sentence">{`Сумма удержания — ${formatMoney(desktopPenalty)}.`}</span>:null}</span></div><BookingLegal actionLabel={d.method==='at_hotel'||(rewardQuote?.paymentSchedule?.nowMinor??rewardQuote?.cashDueMinor)===0?'Подтвердить бронь':'Оплатить'}/></>}</>:
 null}


 </main></MobileScroll>;
}
export function BookingFlow(props:Props){
 const november=useNovember();
 const edition=usePrototypeText();
 const searchEditorTitle=usePrototypeCopy('Даты и гости',november?searchDatesAndGuestsTitle:'Даты и гости');
 const [active,setActive]=useState('adult-0'),[revision,setRevision]=useState(0);
 const [guestIndex,setGuestIndex]=useState(0);
 const [saveContactFor,setSaveContactFor]=useState<string|null>(null);
 const [paymentOpened,setPaymentOpened]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[edit,setEdit]=useState<'search'|'dates'|'guests'|'services'|'room'|'secondGuest'|'wishes'|'arrival'|'departure'|null>(null),[completed,setCompleted]=useState<string|null>(null);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null),lock=useRef(false),latest=useRef(props);latest.current=props;
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 useEffect(()=>{if(props.user)props.setCommerce(s=>{const d=s.draft;if(!d||d.bookingFor==='other')return s;const person=props.user!.travelers.find(t=>t.primary);return {...s,draft:{...d,contact:{...d.contact,name:d.contact.name||props.user!.name,surname:d.contact.surname||person?.surname||'Примерова',phone:d.contact.phone||props.user!.phone,email:d.contact.email||person?.email||'guest@example.test'}}};});},[props.user?.phone]);
 const keyboard=useKeyboard();
 const currentDraft=props.commerce.draft;
 if(!currentDraft)return null;
 const contactKey=props.user?props.user.phone+':'+currentDraft.id:null;
 const saveContact=!!contactKey&&saveContactFor===contactKey;
 const saveBookingContact=()=>{if(saveContact)props.onSaveCompanion(currentDraft.contact);};
 const pay=()=>{if(lock.current)return;if(!props.user){props.onLogin();return;}const draft=currentDraft;if(Object.keys(contactErrors(draft.contact)).length){setError('Проверьте обязательные поля гостя');return;}const guestError=(draft.spa&&spaGuestError(draft))||additionalGuestError(draft);if(guestError){setError(guestError);return;}let expected;try{expected=quoteDraft(props.commerce,props.user.phone);}catch(e){setError((e as Error).message);return;}const quote=expected,owner=props.user.phone,draftId=draft.id;if(isDesktop)saveBookingContact();keyboard.hide();if(draft.method==='online'&&(quote.paymentSchedule?.nowMinor??quote.cashDueMinor)>0){try{props.setCommerce(beginBookingPayment(props.commerce,owner,quote));setPaymentOpened(true);setCompleted(draftId);setError('');}catch(e){setError((e as Error).message);}return;}lock.current=true;setBusy(true);setError('');const fail=props.failNext;props.onPaymentAttempt();timer.current=setTimeout(()=>{try{const next=latest.current;if(next.user?.phone!==owner||next.commerce.draft?.id!==draftId)throw Error('Условия изменились. Повторите подтверждение');const paid=commitBooking(next.commerce,owner,quote,fail?'failure':'success');next.setCommerce(paid);setCompleted(draftId);}catch(e){setError((e as Error).message);}finally{lock.current=false;setBusy(false);}},interactionMotion.paymentWaitMs);};
 const ctx={...props,active,activate:setActive,applyDates:saveSearch,busy,pay,error,setError,saveContact,setSaveContact:(checked:boolean)=>setSaveContactFor(checked?contactKey:null),saveBookingContact,editGuest:(index:number)=>{keyboard.hide();if(!currentDraft.spa)props.setCommerce(s=>s.draft?{...s,draft:prefillAdditionalGuest(s.draft,props.user,index)}:s);setGuestIndex(index);setEdit('secondGuest');},edit:(s:'search'|'dates'|'guests'|'services'|'room'|'secondGuest'|'wishes'|'arrival'|'departure')=>{keyboard.hide();setEdit(s);}};
 const confirmed=props.commerce.bookings.find(b=>props.user&&visibleBooking(props.commerce,props.user.phone,b)&&b.id===(completed|| (props.commerce.draft?.step==='confirmation'?props.commerce.draft.id:null)));
 if(confirmed)return <BookingRecord onToast={props.onToast} initialPaymentOpen={paymentOpened} confirmation booking={confirmed} commerce={props.commerce} setCommerce={props.setCommerce} onBack={()=>props.onTrip(confirmed.id)} onSearch={()=>props.onNavigate('find')} failNext={props.failNext} onPaymentAttempt={props.onPaymentAttempt}/>;
 const guestRow=edit==='secondGuest'&&currentDraft.spa?spaBasket(currentDraft).rows[guestIndex+1]:undefined;
 const guestProgram=guestRow?.program;
 const defaultGuestTitle=guestIndex===0?'Второй гость':`Гость ${guestIndex+2}`;
 const guestTitle=guestRow?selectPrototypeText(edition,defaultGuestTitle+' · '+guestRow.seat.label,guestRow.seat.guestTitle):defaultGuestTitle;
 const EditSheet=edit==='arrival'||edit==='departure'?ServiceSheet:BottomSheet;
 const starting=currentDraft.step==='spaRooms'?'rooms':currentDraft.step==='vouchers'&&currentDraft.spa?'vouchers':['hotel','rooms','guest','checkout','confirmation','services'].includes(currentDraft.step)?currentDraft.step:'hotel';
 return <Context.Provider value={ctx}><div className={currentDraft.spa&&!isDesktop?'booking-flow-base mobile-resort-booking':'booking-flow-base'} inert={!isDesktop&&edit==='search'} aria-hidden={!isDesktop&&edit==='search'} style={!isDesktop&&edit==='search'?{visibility:'hidden'}:undefined}><HotelDetailProvider commerce={props.commerce} onNavigate={props.onNavigate}><RoomGalleryProvider><FlowStack key={revision} initial={screen(starting)}/></RoomGalleryProvider></HotelDetailProvider></div>{isDesktop&&<BottomSheet open={edit==='search'} onOpenChange={open=>{if(!open){setEdit(null);setError('');}}} title={searchEditorTitle}>{edit==='search'&&<DesktopBookingSearchEditor value={currentDraft.search} onApply={search=>saveSearch(search)}/>}</BottomSheet>}{!isDesktop&&edit==='search'&&<div className="booking-date-editor"><ResultsSearch sourceAges={!!currentDraft.spa} value={currentDraft.search} showTripFeatures={false} onClose={()=>{setEdit(null);setError('');}} onApply={search=>saveSearch(search)}/></div>}<EditSheet description={guestProgram?'Путёвка · '+guestProgram.name:undefined} open={!!edit&&edit!=='search'} onOpenChange={v=>{if(!v){setEdit(null);setError('');}}} title={edit==='arrival'?'Время заезда':edit==='departure'?'Время выезда':edit==='wishes'?'Пожелания к проживанию':edit==='secondGuest'?guestTitle:edit==='dates'?'Даты поездки':edit==='guests'?'Гости':edit==='services'?'Добавить к поездке':'Оснащение номера'} snap={edit==='dates'?.9:edit==='guests'?.65:.75}><div className={'sheet-body '+(edit==='secondGuest'?'room-detail-panel additional-guest-form':'')}>{edit==='arrival'||edit==='departure'?<BookingTimeEditor key={currentDraft.id+edit} commerce={props.commerce} owner={props.user?.phone||null} kind={edit} onApply={id=>{const kind=edit;props.setCommerce(s=>s.draft?{...s,draft:selectBookingTime(s.draft,kind,id)}:s);setEdit(null);setError('');}}/>:edit==='secondGuest'||edit==='wishes'?<GuestEditor key={edit+guestIndex} mode={edit} user={props.user} onSaveCompanion={props.onSaveCompanion} index={guestIndex} draft={currentDraft} onChange={patch=>{setError('');props.setCommerce(s=>({...s,draft:s.draft?{...s.draft,...patch}:null}));}} onClose={()=>setEdit(null)}/>:edit==='services'?<><ServiceOptions/><Button onClick={()=>setEdit(null)}>Готово</Button></>:edit==='room'?<div className="hotel-amenities">{['Wi-Fi','Телевизор','Кондиционер','Ванная комната','Сейф','Фен'].map(t=><span key={t}><Icon name="check" size={16}/>{t}</span>)}</div>:edit&&(edit==='dates'?<DatePicker value={currentDraft.search} onSave={saveSearch}/>:<GuestPicker value={currentDraft.search} onSave={saveSearch}/>)}{error&&<p role="alert" className="field-error">{error}</p>}</div></EditSheet></Context.Provider>;
 function saveSearch(search:Draft['search'],pick?:{key:string;id:string}){
  const d=props.commerce.draft!;
  if(d.spa){
   const problem=spaPartyError(search,d.hotelId);
   if(problem){setError(problem);return problem;}
   const next=updateSpaSearch(d,search,pick);
   if(!available(props.commerce,d.roomId,search)){
    const alternative=!pick&&catalog.rates.find(rate=>rate.hotelId===d.hotelId&&available(props.commerce,rate.roomId,search));
    if(!alternative){const message='Нет мест на выбранные даты';setError(message);return message;}
    next.roomId=alternative.roomId;
    next.rateId=alternative.id;
    if(d.step!=='hotel'){
     next.step=isDesktop?'hotel':'rooms';
     setRevision(r=>r+1);
    }
    if(isDesktop)requestAnimationFrame(()=>document.getElementById('hotel-rooms')?.scrollIntoView({block:'start'}));
    props.onToast('Выберите другой номер для этой поездки');
   }
   const basket=spaBasket(next);
   const first=basket.rows.find(r=>!r.program);
   const lost=spaBasket(d).rows.some(({seat,program})=>program&&!next.spa?.choices[seat.key]);
   if(lost)props.onToast('Проверьте путёвки на новые даты и состав гостей');
   setActive(pick?.key??first?.seat.key??'adult-0');
   if(['guest','checkout'].includes(next.step)){next.step='vouchers';setRevision(r=>r+1);}
   props.setCommerce(s=>({...s,search,draft:next}));setEdit(null);setError('');return;
  }
  if(props.commerce.draft!.step==='rooms'||(isDesktop&&props.commerce.draft!.step==='hotel')){try{props.setCommerce(updateRoomSearch(props.commerce,props.user?.phone||null,search));setError('');setEdit(null);}catch(e){const message=(e as Error).message;setError(message);return message;}return;}if(!available(props.commerce,props.commerce.draft!.roomId,search)){const message='Для этого номера нет мест на выбранные даты или состав гостей';setError(message);return message;}props.setCommerce(s=>({...s,draft:s.draft?{...s.draft,search,...trimGuests(s.draft,search)}:null}));setError('');setEdit(null);}
}
