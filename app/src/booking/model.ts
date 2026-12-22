import {matchesResortSearch,resortSuggestions,resortMode} from './sanatoriumSearch.ts';
import {isResort,spaPartyError,spaBasket,spaGuestError,emptySpa,type SpaState} from './sanatorium.ts';
import {bookingDay} from './bookingDay.ts';
import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import {roomFiltersFromSearch,type RoomSelectionFilters} from './roomFilters.ts';
import {editorialText} from '../../../prototype/domain/editorialText.mjs';
import {cancellationPolicyFor,bookingCancellationPolicy,policyDeadline,policyPenalty} from './bookingCancellation.ts';
import {getPrototypeSelection,getPrototypeVariant} from '../prototypeVariant.ts';
import {canBookRate} from './rateAccess.ts';
import {bookingPayment} from './bookingPayment.ts';
import {normalizeContactPhone} from '../travelers/contactPhone.ts';
import {enrollHotelProgramAtCheckout,hotelProgramDiscount,hotelLoyaltySnapshot,programWallets} from '../rewards/loyalty.ts';
import {promotionBasisPoints} from './promotions.ts';
import {matchesRoom,matchesRate,matchesDestination,hotelFacets} from './searchFacets.ts';
import {normalizeQuery,normalizeSpecialOfferCollection} from './filterSchema.ts';
import {watchKey} from './priceWatch.ts';
import {validateBookingTimes,validatePaidArrival} from './bookingTimes.ts';
import {serviceCancellation} from './serviceSettlement.ts';
import {bookingGuests,guestCapacity,WISH_LIMIT} from './bookingParty.ts';
import {hotelVisual} from './presentation.ts';
import {bookingCatalog as data,catalogRoomsByHotel,catalogRatesByRoom,catalogRateById,prioritizeFamilyPlan,travelPlanFitsRoom,travelPlanRate,type CatalogRate} from './travelPlanCatalog.ts';
import {calculateBookingQuote,type BookingQuote,type LodgingDiscount} from '../../../prototype/domain/booking.mjs';
import {isEarlyOfferCheckIn,minimumLongStayNights} from './specialOffers.ts';
import {createPaymentState,readWallets,confirmPayment,type PaymentState,type Operation} from '../../../prototype/domain/payment.mjs';
import {bookingServices,bookingServiceItems} from './bookingAddOns.ts';
import {tripIdeaHotel} from './tripIdeaCatalog.ts';
import {tripIdeaCollection} from './tripIdeas.ts';

export const catalog={...data,services:bookingServices};
const roomsById=new Map(data.rooms.map(room=>[room.id,room]));
const availabilityByRoom=new Map(data.availability.map(slot=>[slot.roomId,slot]));
export const COMMERCE_KEY='keys-orbita-booking-v1';
export type Search={city:string;checkIn:string;checkOut:string;adults:number;childrenAges:number[];withPet?:boolean;businessTrip?:boolean;byCar?:boolean};
export type Contact={citizenship?:string;name:string;surname:string;phone:string;email:string};
export type Draft={spa?:SpaState;owner?:string|null;hotelLoyaltyEnrolledFor?:string;demoLodgingDiscounts?:LodgingDiscount[];travelPlanThemes?:string[];marketingConsent?:boolean;roomFilters?:RoomSelectionFilters;pointsToUse?:number;stayTimes?:Partial<Record<'arrival'|'departure',string>>;cardPaymentPlan?:import('./bookingPayment.ts').CardPaymentPlan;returnTo?:'find'|'ai-assistant'|`hotel-chat/${string}`|'profile-history'|`profile-trip/${string}`|`loyalty-program/${string}`|'swipe'|'notifications'|'price-watches'|'wish-search'|'preferences'|'favorites'|'favorite-list'|'favorite-map';favoriteListId?:string;preferenceMatches?:string[];id:string;hotelId:string;roomId:string;rateId:string;search:Search;services:string[];serviceQuantities?:Record<string,number>;usePoints:boolean;method:'online'|'at_hotel';paymentOption?:import('./paymentOptions').OnlinePaymentOption;bookingFor?:'self'|'other';guestTravelerId?:string;contact:Contact;additionalGuest?:{name:string;surname:string};otherGuests?:{name:string;surname:string}[];stayWishes?:{options:string[];note:string};step:string};
export type Booking={cancellationPolicy?:import('./bookingCancellation.ts').CancellationPolicy;balancePayments?:import('./bookingBalance.ts').BalancePayment[];hotelLoyalty?:import('../rewards/loyalty.ts').HotelLoyaltySnapshot;number?:string;timeServiceAvailability?:Partial<Record<'arrival'|'departure',boolean>>;review?:import('./stayReview.ts').StayReview;deposit?:import('./deposit.ts').Deposit;problems?:import('./stayProblems.ts').StayProblem[];stay?:import('./stay.ts').Stay;serviceRequests?:import('./serviceRequests.ts').ServiceRequest[];id:string;owner:string;draft:Draft;quote:BookingQuote;operation:Operation;createdAt:string;revision?:number;changes?:import('./amendment.ts').BookingChange[]};
export type Commerce={finderLibraries?:Record<string,import('../assistant/model.ts').FinderLibrary>;hotelLoyaltySeeds?:Record<string,Record<string,{year:string;amountMinor:number}>>;hotelLoyaltyAwards?:Record<string,import('../rewards/loyalty.ts').HotelLoyaltyAward[]>;demoPointsHistory?:Record<string,import('../rewards/points.ts').PointEntry[]>;wishSearchReturnTo?:'find'|'chats';hiddenTrips?:Record<string,string[]>;historyReturnTo?:string;historyDemo?:boolean;welcomePoints?:Record<string,{amount:number;at:string}>;hotelConversations?:Record<string,Record<string,import('./chatThreads.ts').HotelConversation>>;chatReads?:Record<string,Record<string,string>>;chatReturnTo?:string;helpReturnTo?:'profile'|'chats';chatBrowse?:Record<string,{list?:string;new?:string}>;historyBrowse?:Record<string,{query:string;filter:string}>;rewardsBrowse?:Record<string,{query:string;filter:string}>;hotelMemberships?:Record<string,Record<string,boolean>>;rewardsReturnTo?:string;hotelierInviters?:Record<string,import('../hotelier/verification.ts').HotelierInvitationData>;hotelierParticipants?:Record<string,boolean>;hotelierBannerDismissed?:Record<string,string>;hotelierEmailDrafts?:Record<string,string>;hotelierVerifications?:Record<string,import('../hotelier/verification.ts').Verification>;appNotices?:import('./notifications.ts').AppNotice[];swipePreferences?:Record<string,import('./swipePreferences.ts').SwipePreferences>;demoTripSession?:import('./demoTripScenarios.ts').DemoTripSession;swipeHistories?:Record<string,import('./swipeDiscovery.ts').SwipeHistory>;notificationsReturnTo?:string;notificationHotelId?:string;notificationChatBookingId?:string;priceEvents?:import('./priceEvents.ts').PriceEvent[];priceNotices?:import('./priceEvents.ts').PriceNotice[];demoOfferPrices?:Record<string,number>;freeTextDrafts?:Record<string,import('./preferences.ts').PreferenceDraft>;favoriteLibraries?:Record<string,import('./favorites.ts').FavoriteLibrary>;preferenceDrafts?:Record<string,import('./preferences.ts').PreferenceDraft>;version:1;chatDrafts?:Record<string,string>;bookingShares?:import('./bookingShare.ts').BookingShare[];bookingManagers?:Record<string,string[]>;tripMessages?:Record<string,import('./trip.ts').TripMessage[]>;priceWatches?:Record<string,import('./priceWatch').PriceWatch>;recentSearches?:import('./filterSchema.ts').RecentSearch[];priceMode?:'stay'|'night';searchDistrict?:{city:string;name:string};viewedHotels?:string[];collection?:string;maxNightly?:number|null;priceRangeMinor?:{min:number|null;max:number|null};minRating?:number;searchFilters?:string[];searchSort?:string;savedHotels?:Record<string,string[]>;search:Search;draft:Draft|null;bookings:Booking[];payment:PaymentState;accounts:Record<string,{hotelierStatus:import('../hotelier/verification.ts').HotelierStatus;loyalty:boolean}>;selectedBooking:string|null};
function currentSearchDates(search:Search,today=bookingDay()):Search{
 if(search.checkIn>=today)return search;
 const duration=nights(search);
 if(!Number.isInteger(duration)||duration<1||duration>30)return search;
 const checkOut=new Date(Date.parse(today)+duration*86400000).toISOString().slice(0,10);
 return {...search,checkIn:today,checkOut};
}
export const initialCommerce=():Commerce=>({version:1,search:currentSearchDates({...data.search,childrenAges:[]}),draft:null,bookings:[],payment:createPaymentState(),accounts:{},selectedBooking:null});
export function decodeCommerce(raw:string|null):Commerce{
 if(!raw)return initialCommerce();const value=JSON.parse(raw) as Commerce;
 if(value.version!==1||!value.search||!Array.isArray(value.bookings)||!value.payment?.balances||!value.payment.operations||!value.accounts)throw Error('Не удалось прочитать сохранённые брони');
 return normalizeSpecialOfferCollection({...value,search:currentSearchDates(value.search)});
}
export function ensureAccount(state:Commerce,owner:string,{hotelLoyalty=true}:{hotelLoyalty?:boolean}={}):Commerce{
 if(state.accounts[owner])return state;
 const balances={...state.payment.balances,[`keys:${owner}`]:4860};
 if(hotelLoyalty)balances[`hotel:orbit-sea:${owner}`]=1240;
 return {...state,accounts:{...state.accounts,[owner]:{hotelierStatus:'none',loyalty:hotelLoyalty}},payment:{...state.payment,balances}};
}
export const nights=(s:Search)=>Math.round((Date.parse(s.checkOut)-Date.parse(s.checkIn))/86400000);
export function searchError(s:Search,today=bookingDay()){
 const valid=(v:string)=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 if(!s.city.trim())return 'Выберите город';
 if(!valid(s.checkIn)||!valid(s.checkOut)||s.checkIn<today||nights(s)<1)return 'Выберите будущий заезд и выезд позже заезда';
 if(nights(s)>30)return 'Можно выбрать до 30 ночей';
 if(!Number.isInteger(s.adults)||s.adults<1||s.adults>6||s.childrenAges.length>4||s.childrenAges.some(a=>!Number.isInteger(a)||a<0||a>17))return 'Проверьте состав и возраст гостей';
 return '';
}
export function available(state:Commerce,roomId:string,s:Search,today?:string){
 if(searchError(s,today))return false;
 const room=roomsById.get(roomId),slot=availabilityByRoom.get(roomId);
 if(!room||!slot||room.maxGuests<s.adults+s.childrenAges.length)return false;
 if(isResort(room.hotelId)&&spaPartyError(s,room.hotelId))return false;
 if(!travelPlanFitsRoom(roomId,s.adults,s.childrenAges.length))return false;
 // Snapshot offers extend the demo catalogue from the date the source was captured.
 if(slot.availableFrom&&s.checkIn<slot.availableFrom)return false;
 const soldOut=state.demoTripSession?.soldOutNight;
 if(soldOut?.roomId===roomId&&s.checkIn<=soldOut.date&&soldOut.date<s.checkOut)return false;
 // Availability is a local demo allotment; each confirmed overlapping booking occupies a room.
 const used=state.bookings.filter(b=>b.operation.status==='confirmed'&&b.stay?.status!=='checked_out'&&b.draft.roomId===roomId&&b.draft.search.checkIn<s.checkOut&&b.draft.search.checkOut>s.checkIn).length;
 return slot.remaining>used;
}
type DraftRateOptions={themes?:readonly string[];rateId?:string;fromSearch?:boolean};
export function bookingRateChoices(state:Commerce,hotelId:string,owner:string|null,{themes:selectedThemes=[],fromSearch=false}:DraftRateOptions={},today?:string){
 const choices:CatalogRate[]=[];
 const themes=prioritizeFamilyPlan(selectedThemes,state.search.childrenAges.length);
 const allowsChildren=!fromSearch||!state.search.childrenAges.length||hotelFacets(hotelId)?.booking.includes('Можно с детьми');
 for(const {id:roomId} of catalogRoomsByHotel.get(hotelId)||[]){
  const rates=catalogRatesByRoom.get(roomId)||[];
  const plan=travelPlanRate(rates[0]?.id);
  if(plan?!themes.includes(plan.categoryId):!allowsChildren)continue;
  if(!matchesRoom(state,roomId)||!available(state,roomId,state.search,today))continue;
  for(const rate of rates){
   // Compare regular and preferential rates independently. Hotel points
   // cannot be used with Friendly Rate, so its lower list price can lose.
   if(rate.kind!=='standard'&&!canBookRate(state,owner,rate))continue;
   if(!matchesRate(state,rate))continue;
   choices.push(rate);
  }
 }
 return choices;
}
export function searchHotels(state:Commerce,{includeStyleExamples=false,themes=[]}:{includeStyleExamples?:boolean;themes?:readonly string[]}={}){
 const ideaId=tripIdeaCollection(state.collection)?.id;
 const resorts=resortMode(state.searchFilters);
 return data.hotels.filter(h=>(!resorts||hotelFacets(h.id)?.type==='Санаторий')&&matchesResortSearch(state.searchFilters,state.search,h.id)&&tripIdeaHotel(h.id)?.ideaId===ideaId&&(!h.styleExample||includeStyleExamples||normalizeQuery(state.search.city)===normalizeQuery(h.name))&&matchesDestination(state.search.city,h)&&(!state.search.withPet||hotelFacets(h.id)?.booking.includes('Можно с питомцем'))&&bookingRateChoices(state,h.id,null,{fromSearch:true,themes}).length>0);
}
function newDraft(state:Commerce,hotelId:string,id:string,owner:string|null,rate:CatalogRate,themes:readonly string[]):Draft{
 return {id,owner,hotelId,...(isResort(hotelId)?{spa:{...emptySpa(),suggestions:resortSuggestions(state.searchFilters,state.search,hotelId)},cardPaymentPlan:'night' as const}:{}),roomFilters:roomFiltersFromSearch(state.searchFilters),roomId:rate.roomId,rateId:rate.id,search:{...state.search,childrenAges:[...state.search.childrenAges]},travelPlanThemes:[...themes],services:[],usePoints:!!owner&&!isResort(hotelId),method:'online',paymentOption:'sbp',contact:{name:'',surname:'',phone:'',email:''},step:'hotel'};
}
// Keep the selected collection and travel requirements consistent from search to rooms.
export function bookingPriceOrder(themes:readonly string[],children:number,collection?:string){
 const priority=(q:BookingQuote)=>{
  if(collection==='friendly')return q.rateKind==='friendly_rate'?0:1;
  const plan=travelPlanRate(q.rateId);
  if(!plan)return 2;
  if(children&&plan.categoryId==='family')return 0;
  return themes.includes(plan.categoryId)?1:3;
 };
 return (a:BookingQuote,b:BookingQuote)=>priority(a)-priority(b)||a.cashDueMinor-b.cashDueMinor||a.lodgingMinor-b.lodgingMinor;
}
export function pricedBookingRates(state:Commerce,hotelId:string,owner:string|null,options:DraftRateOptions={},today?:string){
 const themes=options.themes??[];
 const choices=bookingRateChoices(state,hotelId,owner,options,today);
 const requested=options.rateId&&choices.find(rate=>rate.id===options.rateId);
 const compare=bookingPriceOrder(themes,state.search.childrenAges.length,state.collection);
 return (requested?[requested]:choices).map(rate=>{
  const draft=newDraft(state,hotelId,'preview',owner,rate,themes);
  return {rate,draft,q:previewBookingQuote({...state,draft},owner)};
 }).sort((a,b)=>compare(a.q,b.q));
}
export function startDraft(state:Commerce,hotelId:string,id:string,owner:string|null=null,today?:string,options:DraftRateOptions={}):Commerce{
 const first=pricedBookingRates(state,hotelId,owner,options,today)[0];
 if(!first)throw Error('На эти даты нет доступных номеров');
 return {...state,viewedHotels:[hotelId,...(state.viewedHotels||[]).filter(v=>v!==hotelId)].slice(0,8),draft:{...first.draft,id}};
}
export function additionalGuestError(d:Draft){
 const guests=bookingGuests(d);
 if(guests.length>guestCapacity(d.search))return 'Проверьте состав гостей';
 for(const [index,guest] of guests.entries()){
  if(!guest.name.trim()&&!guest.surname.trim())continue;
  if(!guest.name.trim()||!guest.surname.trim())return index===0?'Укажите имя и фамилию второго гостя':`Укажите имя и фамилию гостя ${index+2}`;
  if(!/^[\p{L}][\p{L} '\-’]{1,39}$/u.test(guest.name.trim())||!/^[\p{L}][\p{L} '\-’]{1,39}$/u.test(guest.surname.trim()))return `Проверьте имя и фамилию гостя ${index+2}`;
 }
 return '';
}
export function contactErrors(c:Contact){
 const errors:Partial<Record<keyof Contact,string>>={};
 if(!/^[\p{L}][\p{L} '\-’]{1,39}$/u.test(c.name.trim()))errors.name='Введите имя';
 if(!/^[\p{L}][\p{L} '\-’]{1,39}$/u.test(c.surname.trim()))errors.surname='Введите фамилию';
 if(!normalizeContactPhone(c.phone))errors.phone='Проверьте номер телефона';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))errors.email='Проверьте почту';
 return errors;
}
// Preview the same benefits that checkout will activate, without changing membership or balances.
export function previewBookingQuote(state:Commerce,owner:string|null){
 const preview=owner&&state.draft?.owner===owner?enrollHotelProgramAtCheckout(state,owner):state;
 return quoteDraft(preview,owner);
}
export function quoteDraft(state:Commerce,owner:string|null):BookingQuote{
 const d=state.draft;if(!d)throw Error('Выберите номер');
 const hotel=data.hotels.find(h=>h.id===d.hotelId),rate=catalogRateById.get(d.rateId);
 if(!hotel||!rate||rate.roomId!==d.roomId||rate.hotelId!==d.hotelId)throw Error('Тариф недоступен');
 if(!canBookRate(state,owner,rate))throw Error(rate.kind==='friendly_rate'?'Friendly Rate доступен подтверждённым отельерам':'Закрытый тариф недоступен для вашего уровня');
 validateBookingTimes(d);
 const account=owner?state.accounts[owner]:undefined;
 const services=bookingServiceItems(d,nights(d.search),true);
 const stayNights=nights(d.search);
 const promotion=promotionBasisPoints(hotel.id),loyalty=hotelProgramDiscount(state,owner,hotel.id);
 const regularDiscount:LodgingDiscount=promotion>=loyalty
  ?{kind:'promotion',basisPoints:promotion}
  :{kind:'hotel-loyalty',basisPoints:loyalty};
 const demoDiscounts=d.demoLodgingDiscounts?.filter(({kind})=>
  (kind!=='long-stay'||stayNights>=minimumLongStayNights)&&(kind!=='early-booking'||isEarlyOfferCheckIn(d.search.checkIn)));
 const lodgingDiscounts=demoDiscounts?[...demoDiscounts,regularDiscount]:[regularDiscount];
 const spa=d.spa?spaBasket(d):null;
 const favorite=state.favoriteLibraries?.[owner||'guest']?.savedPrices?.[d.hotelId];
 const key=state.demoOfferPrices||favorite?.demoBaseMinor?watchKey(owner,d):'';
 const favoriteBase=favorite?.demoBaseMinor&&favorite.key===key&&getPrototypeSelection()==='research'
  ?favorite.demoBaseMinor:undefined;
 const quote=calculateBookingQuote({
  baseLodgingOverrideMinor:spa?.complete?spa.total:state.demoOfferPrices?.[key]??favoriteBase??spa?.minimum,hotelId:d.hotelId,
  nights:stayNights,rate,hotelierStatus:account?.hotelierStatus||'none',lodgingDiscounts:spa?[]:lodgingDiscounts,
  services,wallets:programWallets(state,owner,d.hotelId),usePoints:d.usePoints,
  pointsLimit:getPrototypeVariant()==='november'?d.pointsToUse:undefined,
 });
 return {...quote,paymentSchedule:bookingPayment(quote,d)};
}
export function commitBooking(state:Commerce,owner:string,expected:BookingQuote,outcome:'success'|'failure',now=new Date().toISOString()):Commerce{
 const d=state.draft;if(!d||!state.accounts[owner]||(d.owner&&d.owner!==owner))throw Error('Войдите в профиль');
 const duplicate=state.bookings.find(b=>b.owner===owner&&b.id===d.id);
 if(duplicate){if(duplicate.operation.status==='cancelled')throw Error('Бронь уже отменена');return {...state,selectedBooking:d.id};}
 if(Object.keys(contactErrors(d.contact)).length)throw Error('Проверьте данные гостя');
 if(isResort(d.hotelId)){
  const error=spaPartyError(d.search,d.hotelId)||spaGuestError(d);
  if(error)throw Error(error);
 }
 if(additionalGuestError(d))throw Error(additionalGuestError(d));
 if((d.stayWishes?.note.length||0)>WISH_LIMIT)throw Error('Сократите пожелание до 500 символов');
 if(!available(state,d.roomId,d.search,bookingDay(Date.parse(now))))throw Error('Условия изменились. Проверьте даты и наличие');
 validatePaidArrival(d,Date.parse(now));
 const fresh=quoteDraft(state,owner);
 if(JSON.stringify(fresh)!==JSON.stringify(expected))throw Error('Цена или баланс изменились. Проверьте итог ещё раз');
 const paid=confirmPayment(state.payment,{userId:owner,bookingId:d.id,quote:fresh,method:d.method,cashNowMinor:fresh.paymentSchedule?.nowMinor,outcome});
 if(!paid.operation)throw Error('Оплата не прошла. Баллы не списаны. Попробуйте ещё раз');
 const savedDraft={...d,owner,...(getPrototypeVariant()==='november'&&d.stayWishes?{stayWishes:{...d.stayWishes,options:[]}}:{})};
 return {...state,draft:{...savedDraft,step:'confirmation'},payment:paid.state,selectedBooking:d.id,bookings:[...state.bookings,{id:d.id,owner,cancellationPolicy:cancellationPolicyFor(savedDraft),draft:structuredClone(savedDraft),quote:fresh,operation:paid.operation,createdAt:now,hotelLoyalty:hotelLoyaltySnapshot(state,owner,d.hotelId,d.rateId)}]};
}
export function cancelBooking(state:Commerce,owner:string,id:string,now=new Date().toISOString()):Commerce{
 const booking=state.bookings.find(b=>b.id===id&&b.owner===owner);if(!booking)throw Error(novemberEditorialText("Т-1253", 'Бронь не найдена', "Не нашли бронь"));
 if(booking.operation.status==='cancelled')return state;
 const result=cancellationPreview(booking,now),balances={...state.payment.balances};
 for(const [id,amount] of Object.entries(result.pointReturns))balances[id]=(balances[id]||0)+amount;
 const serviceRequests=booking.serviceRequests?.map(r=>{if(!r.operation||r.operation.status==='cancelled')return {...r,status:'cancelled' as const};const refund=serviceCancellation(r,now);return {...r,cancelledWithBooking:true,status:'cancelled' as const,operation:{...r.operation,status:'cancelled' as const,refundCashMinor:refund.cashReturn,returnedPointsMinor:refund.pointsReturn*100,penaltyMinor:refund.penalty}};});
 const serviceOperations=Object.fromEntries((serviceRequests||[]).filter(r=>r.operation).map(r=>[r.operation!.id,r.operation!]));
 const operation:Operation={...booking.operation,status:'cancelled',refundCashMinor:result.cashReturn,returnedPointsMinor:result.pointsReturn*100,penaltyMinor:result.penalty,penaltyDueMinor:result.due,dueAtHotelMinor:0};
 return {...state,draft:state.draft?.id===id?null:state.draft,payment:{balances,operations:{...state.payment.operations,[operation.id]:operation,...serviceOperations}},bookings:state.bookings.map(b=>b.id===id&&b.owner===owner?{...b,operation,serviceRequests}:b)};
}
export function cancellationDeadline(s:Search){return new Date(Date.parse(s.checkIn+'T15:00:00+03:00')-3*86400000).toISOString();}
export function cancellationLabel(s:Search){return new Date(cancellationDeadline(s)).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+' мск';}
export function cancellationPreview(b:Booking,now=new Date().toISOString()){
 if(b.stay)throw Error(editorialText("РШ-231", "Проживание уже началось. Обратитесь в отель", "Проживание уже началось. Для отмены свяжитесь с отелем"));
 if(!Number.isFinite(Date.parse(now)))throw Error('Не удалось определить срок отмены');
 if(Date.parse(now)>=Date.parse(b.draft.search.checkIn+'T15:00:00+03:00'))throw Error(editorialText("РШ-233", "Срок заезда наступил. Для отмены свяжитесь с отелем", "Время заезда наступило. Для отмены свяжитесь с отелем"));
 const policy=bookingCancellationPolicy(b);
 const free=policy.afterPayment?b.operation.status==='awaiting_payment':Date.parse(now)<=Date.parse(policyDeadline(b.draft.search.checkIn,policy));
 const penalty=free?0:policyPenalty(b.quote.lodgingMinor,b.quote.nights,policy);
 const cashKept=Math.min(penalty,b.operation.paidCashMinor);
 let pointsKept=Math.min(Math.floor((penalty-cashKept)/100),b.operation.pointsMinor/100);
 const due=penalty-cashKept-pointsKept*100,pointReturns:Record<string,number>={};
 // Demonstration settlement: paid money first, then whole points in original debit order.
 for(const [id,amount] of Object.entries(b.operation.debits)){const kept=Math.min(pointsKept,amount);pointsKept-=kept;pointReturns[id]=amount-kept;}
 let serviceCashReturn=0,servicePenalty=0;for(const r of b.serviceRequests||[]){const refund=serviceCancellation(r,now);serviceCashReturn+=refund.cashReturn;servicePenalty+=refund.penalty;for(const [id,n] of Object.entries(refund.pointReturns))pointReturns[id]=(pointReturns[id]||0)+n;}
 return {penalty:penalty+servicePenalty,serviceCashReturn,servicePenalty,cashReturn:b.operation.paidCashMinor-cashKept+serviceCashReturn,pointReturns,pointsReturn:Object.values(pointReturns).reduce((a,b)=>a+b,0),due};
}
export {formatMoney} from './formatMoney.ts';
export function dateLabel(s:Search){const f=(d:string)=>new Date(d+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short'});return `${f(s.checkIn)} — ${f(s.checkOut)}`;}
export function guestLabel(s:Search){return `${s.adults} взр.${s.childrenAges.length?` · ${s.childrenAges.length} дет.`:''}`;}
export const hotelPhoto=(id:string)=>hotelVisual(id).photos[0];
