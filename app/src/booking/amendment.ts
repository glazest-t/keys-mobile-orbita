import {spaSeats,spaGuestError} from './sanatorium.ts';
import {bookingDay} from './bookingDay.ts';
import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import {amendmentTotals,bookedTime,resolveAmendmentTimes,applyTimeOrders,type AmendmentTimes} from './amendmentTimes.ts';
import {isBookingTimeService} from './bookingTimes.ts';
import {bookingPayment} from './bookingPayment.ts';
import {calculateBookingQuote} from '../../../prototype/domain/booking.mjs';
import {calculatePayment,readWallets,walletIds} from '../../../prototype/domain/payment.mjs';
import {available,catalog,nights,searchError,contactErrors,additionalGuestError,type Booking,type Commerce,type Search,type Contact} from './model.ts';
import {canBookRate} from './rateAccess.ts';
import {hotelProgramDiscount} from '../rewards/loyalty.ts';
import {promotionBasisPoints} from './promotions.ts';
import {bookingGuests,guestPatch,WISH_LIMIT,type GuestName} from './bookingParty.ts';
import {trimGuests} from './bookingParty.ts';
import {availableBookingAddOns,bookingAddOnDetails,bookingServiceItems,isBookingBreakfast,type BookingService} from './bookingAddOns.ts';

export type AmendmentInput={search:Search;services:string[];serviceQuantities?:Booking['draft']['serviceQuantities'];stayTimes?:AmendmentTimes;roomId?:string;rateId?:string;contact?:Contact;guests?:GuestName[];wishes?:string};
type LockedAddOn={id:string;title:string;unavailableReason:string};
export function setAmendmentServiceCount(form:AmendmentInput,id:string,count:number):AmendmentInput{
 const services=new Set(form.services);
 const serviceQuantities={...form.serviceQuantities};
 if(count===0){
  services.delete(id);
  delete serviceQuantities[id];
 }else{
  services.add(id);
  // One unit is already represented by the service ID, including on legacy bookings.
  if(count===1)delete serviceQuantities[id];
  else serviceQuantities[id]=count;
 }
 return {...form,services:[...services],serviceQuantities};
}

export function amendmentServiceOptions(b:Booking,rateId=b.draft.rateId,search=b.draft.search){
 const orders=b.serviceRequests?.filter(r=>r.status!=='cancelled'&&r.status!=='declined')||[];
 const breakfastOrdered=orders.some(r=>r.kind==='breakfast'&&r.mode!=='room');
 const spaOrdered=orders.some(r=>r.kind==='catalog'&&r.serviceId==='spa');
 const services=availableBookingAddOns({hotelId:b.draft.hotelId,rateId},'amendment').filter(service=>
  !b.draft.services.includes(service.id)&&!(breakfastOrdered&&isBookingBreakfast(service.id))&&!(spaOrdered&&service.id==='sea-spa')
 );
 const available:BookingService[]=[],locked:LockedAddOn[]=[];
 const atBookingOnly='Можно заказать только при оформлении брони';
 for(const service of services){
  const kind=bookingAddOnDetails(service.id)?.kind;
  if(kind==='transfer')locked.push({...service,unavailableReason:atBookingOnly});
  else if(kind==='dinner'&&search.adults+search.childrenAges.length===1){
   locked.push({...service,unavailableReason:'Сет рассчитан на двоих, а в брони один гость'});
  }else available.push(service);
 }
 // Keep two examples visible even when the hotel has a small catalogue or the guest already booked extras.
 if(locked.length<2)locked.push({id:'bike-rental',title:'Прокат велосипедов',unavailableReason:'На ваши даты все велосипеды заняты'});
 if(locked.length<2)locked.push({id:'room-decoration',title:'Украшение номера',unavailableReason:atBookingOnly});
 return {available,locked};
}
export function amendmentAddOns(b:Booking,rateId=b.draft.rateId,search=b.draft.search){
 return amendmentServiceOptions(b,rateId,search).available;
}
export function amendmentInput(b:Booking):AmendmentInput{return {search:structuredClone(b.draft.search),services:[...b.draft.services],serviceQuantities:{...b.draft.serviceQuantities},stayTimes:{arrival:bookedTime(b,'arrival'),departure:bookedTime(b,'departure')},roomId:b.draft.roomId,rateId:b.draft.rateId,contact:{...b.draft.contact},guests:bookingGuests(b.draft).map(g=>({...g})),wishes:b.draft.stayWishes?.note||''};}
export type BookingChange={id:string;at:string;fromRevision:number;previousSearch:Search;previousDraft?:Booking['draft'];paidMinor:number;refundMinor:number;returnedHotelPoints:number;returnedKeysPoints:number};
function findBooking(state:Commerce,owner:string,id:string,now:string){
 const b=state.bookings.find(v=>v.id===id&&v.owner===owner);
 if(!b)throw Error(novemberEditorialText("Т-0153", 'Бронь не найдена', "Не нашли бронь"));
 if(b.stay)throw Error(novemberEditorialText("Т-0154", 'Для изменения проживания обратитесь в отель', "Чтобы изменить условия проживания, свяжитесь с администратором"));
 if(b.operation.status!=='confirmed')throw Error(novemberEditorialText("Т-0155", 'Отменённую бронь нельзя изменить', "Нельзя изменить отменённую бронь"));
 if(!Number.isFinite(Date.parse(now))||Date.parse(now)>=Date.parse(b.draft.search.checkIn+'T15:00:00+03:00'))throw Error(novemberEditorialText("Т-0156", 'Для изменения после начала заезда свяжитесь с отелем', "Проживание уже началось. Чтобы изменить бронь, свяжитесь с администратором"));
 return b;
}
export class AmendmentRoomUnavailableError extends Error {}
export function previewAmendment(state:Commerce,owner:string,id:string,input:AmendmentInput,now=new Date().toISOString()){
 const b=findBooking(state,owner,id,now),search={...input.search,city:b.draft.search.city};
 if(b.serviceRequests?.some(r=>(r.operation?.status==='confirmed'||r.settlement==='at_hotel'&&['confirmed','completed'].includes(r.status)))&&(search.checkIn!==b.draft.search.checkIn||search.checkOut!==b.draft.search.checkOut||search.adults!==b.draft.search.adults||JSON.stringify(search.childrenAges)!==JSON.stringify(b.draft.search.childrenAges)))throw Error(novemberEditorialText("Т-0157", 'Перед изменением дат или гостей отмените добавленные услуги в разделе «Все услуги отеля». Условия возврата указаны в каждом заказе', "Перед изменением дат или гостей отмените добавленные услуги в разделе Все услуги. Условия возврата указаны в каждом заказе"));
 const today=bookingDay(Date.parse(now));
 const error=searchError(search,today);if(error)throw Error(error);
 const roomId=input.roomId||b.draft.roomId,rateId=input.rateId||b.draft.rateId;
 if(!catalog.rooms.some(r=>r.id===roomId&&r.hotelId===b.draft.hotelId))throw Error(novemberEditorialText("Т-0158", 'Выберите номер этого отеля', "Выберите вариант размещения"));
 if(!available({...state,bookings:state.bookings.filter(v=>v!==b)},roomId,search,today))throw new AmendmentRoomUnavailableError(novemberEditorialText("Т-0159", 'Этот номер недоступен на выбранные даты или для такого числа гостей', "Этот вариант недоступен на выбранные даты или состав гостей"));
 const rate=catalog.rates.find(r=>r.id===rateId&&r.roomId===roomId&&r.hotelId===b.draft.hotelId)!;
 if(!rate)throw Error('Тариф недоступен');
 const sameRate=rateId===b.draft.rateId;
 if(b.draft.spa){
  const before=b.draft.search;
  if(before.adults!==search.adults||JSON.stringify(before.childrenAges)!==JSON.stringify(search.childrenAges)||nights(search)!==nights(before))
   throw Error('Для смены состава гостей или срока путёвок свяжитесь с санаторием');
 }
 if(!sameRate&&!canBookRate(state,owner,rate))throw Error(novemberEditorialText("Т-0161", 'Этот тариф недоступен для вашего профиля', "Тариф недоступен"));
 const contact={...(input.contact||b.draft.contact)},guests=input.guests?input.guests.map(g=>({...g})):bookingGuests({...b.draft,...trimGuests(b.draft,search)}),wishes=input.wishes??b.draft.stayWishes?.note??'';
 if(input.contact&&JSON.stringify(contact)!==JSON.stringify(b.draft.contact)&&Object.keys(contactErrors(contact)).length)throw Error(novemberEditorialText("Т-0162", 'Проверьте имя, фамилию, телефон и почту основного гостя', "Проверьте данные основного гостя"));
 const guestError=additionalGuestError({...b.draft,search,...guestPatch(guests)});if(guestError)throw Error(guestError);
 if(wishes.length>WISH_LIMIT)throw Error(`Пожелание — не более ${WISH_LIMIT} символов`);
 const timing=resolveAmendmentTimes(b,search,[...new Set(input.services)],input.stayTimes,Date.parse(now));
 const {services}=timing;
 if(services.includes('sea-early')&&b.serviceRequests?.some(r=>r.kind==='early'&&(r.operation?.status==='confirmed'||r.settlement==='at_hotel'&&r.status==='confirmed')))throw Error('Ранний заезд уже оплачен отдельным заказом');
 const added=services.filter(id=>!b.draft.services.includes(id)&&id!=='sea-early');
 if(added.length){
  const options=amendmentAddOns(b,rateId,search);
  if(added.some(id=>!options.some(service=>service.id===id)))throw Error('Услуга недоступна для этой брони');
 }
 if(b.draft.services.some(id=>!(input.stayTimes?isBookingTimeService(id):id==='sea-early')&&!services.includes(id)))throw Error(novemberEditorialText("Т-0165", 'Эти услуги нельзя изменить здесь', "Нельзя изменить эти услуги здесь"));
 const serviceQuantities={...(input.serviceQuantities??b.draft.serviceQuantities)};
 for(const id of b.draft.services){
  if((serviceQuantities[id]??1)<(b.draft.serviceQuantities?.[id]??1))throw Error('Нельзя уменьшить количество уже заказанных услуг');
 }
 const items=bookingServiceItems({...b.draft,rateId,search,services,serviceQuantities},nights(search),true);
 // Keep the booked price snapshot unless a different tariff is explicitly selected. Reuse only previously spent points.
 const payment={hotelId:b.draft.hotelId,services:items,wallets:{hotelId:b.draft.hotelId,hotelPoints:b.quote.applied.hotelPoints,keysPoints:b.quote.applied.keysPoints},usePoints:b.draft.usePoints};
 const quote=(sameRate||b.draft.spa)&&nights(search)===b.quote.nights
  ? {...b.quote,...calculatePayment({...payment,lodgingMinor:b.quote.lodgingMinor,hotelBenefitsAllowed:b.quote.hotelBenefitsAllowed,pointsLimit:b.quote.pointsLimit})}
  : calculateBookingQuote({...payment,baseLodgingOverrideMinor:sameRate?Math.round(b.quote.baseLodgingMinor*nights(search)/b.quote.nights):undefined,nights:nights(search),rate:{...rate,nightlyMinor:sameRate?Math.round(b.quote.baseLodgingMinor/b.quote.nights):rate.nightlyMinor},hotelierStatus:'approved',hotelDiscountBasisPoints:sameRate?(b.quote.baseLodgingMinor?Math.round(b.quote.hotelDiscountMinor/b.quote.baseLodgingMinor*10000):0):Math.max(promotionBasisPoints(b.draft.hotelId),hotelProgramDiscount(state,owner,b.draft.hotelId))});
 const hotelReturn=b.quote.applied.hotelPoints-quote.applied.hotelPoints,keysReturn=b.quote.applied.keysPoints-quote.applied.keysPoints;
 const wallets=readWallets(state.payment,owner,b.draft.hotelId);
 quote.remaining={hotelPoints:wallets.hotelPoints+hotelReturn,keysPoints:wallets.keysPoints+keysReturn};
 const schedule=bookingPayment(quote,b.balancePayments?.length?{...b.draft,cardPaymentPlan:'full'}:b.draft);quote.paymentSchedule=schedule;const nextPaid=schedule.nowMinor;
 return {bookingId:id,revision:b.revision||0,input:{search,services,serviceQuantities,stayTimes:input.stayTimes&&{...input.stayTimes},roomId,rateId,contact,guests,wishes},draftTimes:timing.stayTimes,timeOrders:timing.orders,...amendmentTotals(b,quote.orderTotalMinor,timing.orders),quote,extraPaid:Math.max(0,nextPaid-b.operation.paidCashMinor),refund:Math.max(0,b.operation.paidCashMinor-nextPaid),dueAtHotel:schedule.laterMinor,hotelReturn,keysReturn};
}
export type AmendmentPreview=ReturnType<typeof previewAmendment>;
export function commitAmendment(state:Commerce,owner:string,expected:AmendmentPreview,requestId:string,outcome:'success'|'failure'='success',now=new Date().toISOString()):Commerce{
 if(!requestId)throw Error(novemberEditorialText("Т-0167", 'Не удалось подтвердить изменение', "Не удалось изменить. Попробуйте ещё раз"));
 const previous=state.bookings.find(b=>b.id===expected.bookingId&&b.owner===owner);
 if(previous?.changes?.some(c=>c.id===requestId))return state;
 const b=findBooking(state,owner,expected.bookingId,now);
 if((b.revision||0)!==expected.revision)throw Error(novemberEditorialText("Т-0168", 'Бронь уже изменилась. Откройте её заново', "Бронь уже изменена — откройте её снова"));
 const fresh=previewAmendment(state,owner,b.id,expected.input,now);
 if(JSON.stringify(fresh)!==JSON.stringify(expected))throw Error(novemberEditorialText("Т-0169", 'Условия изменились. Проверьте расчёт ещё раз', "Условия изменены. Проверьте расчёт"));
 if(fresh.extraPaid>0&&outcome==='failure')throw Error('Доплата не прошла. Исходная бронь сохранена');
 const ids=walletIds(owner,b.draft.hotelId),balances={...state.payment.balances,[ids.hotel]:fresh.quote.remaining.hotelPoints,[ids.keys]:fresh.quote.remaining.keysPoints};
 const operation={...b.operation,orderTotalMinor:fresh.quote.orderTotalMinor,pointsMinor:fresh.quote.applied.pointsMinor,debits:{[ids.hotel]:fresh.quote.applied.hotelPoints,[ids.keys]:fresh.quote.applied.keysPoints},paidCashMinor:fresh.quote.cashDueMinor-fresh.dueAtHotel,dueAtHotelMinor:fresh.dueAtHotel};
 const draft={...b.draft,stayTimes:fresh.draftTimes,search:structuredClone(fresh.input.search),services:[...fresh.input.services],serviceQuantities:{...fresh.input.serviceQuantities},roomId:fresh.input.roomId,rateId:fresh.input.rateId,contact:{...fresh.input.contact},...guestPatch(fresh.input.guests),stayWishes:{options:b.draft.stayWishes?.options||[],note:fresh.input.wishes}};
 if(draft.spa){
  draft.spa=structuredClone(draft.spa);
  spaSeats(draft.search).slice(1).forEach(({key},i)=>{
   draft.spa!.people[key]={...draft.spa!.people[key],name:fresh.input.guests[i]?.name,surname:fresh.input.guests[i]?.surname};
  });
  const problem=spaGuestError(draft);
  if(problem)throw Error(problem);
 }
 const changed:Booking={...b,draft,quote:fresh.quote,operation,revision:(b.revision||0)+1,changes:[...(b.changes||[]),{id:requestId,at:now,fromRevision:b.revision||0,previousSearch:structuredClone(b.draft.search),previousDraft:structuredClone(b.draft),paidMinor:fresh.extraPaid,refundMinor:fresh.refund,returnedHotelPoints:fresh.hotelReturn,returnedKeysPoints:fresh.keysReturn}]};
 const updated:Commerce={...state,bookings:state.bookings.map(v=>v===b?changed:v),payment:{balances,operations:{...state.payment.operations,[operation.id]:operation}},draft:state.draft?.id===b.id&&state.draft.step==='confirmation'?{...draft,step:'confirmation'}:state.draft};
 return applyTimeOrders(updated,b,fresh.timeOrders,requestId,now);
}
