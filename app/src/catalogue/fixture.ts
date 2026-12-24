import {cityHotelProfile} from '../booking/cityHotelProfiles.ts';
import {bookingDay} from '../booking/bookingDay.ts';
import {agentExamples} from '../booking/hotelAgent';
import {sendTripMessage} from '../booking/trip';
import type {BookingSummaryExample} from '../booking/BookingSummary';
import {getPrototypeText,selectPrototypeText} from '../prototypeText';
import {isDesktop} from '../desktop/surface';
import {createFinderChat,sendFinderMessage,completeFinderReply} from '../assistant/model';
import {replyToSupportMessage,sendSupportMessage,submitSupport} from '../profile/support';
import {confirmPin} from '../profile/settings';
import {historyFixture} from '../profile/historyDemo';
import {addNotificationExamples} from '../booking/notifications';
import {requestBreakfast,availableBreakfastDates} from '../booking/serviceRequests';
import {confirmPricedServices} from '../booking/servicePayment';
import {payService,serviceQuote} from '../booking/serviceSettlement';
/** Isolated publication fixtures. Never read or write a visitor's saved prototype. */
import scenes from './scenes.json';
import {collectionSearch} from '../booking/search';
import {initialState,blankTraveler,requestCode,codeRetryDelayMs,startDemoLoginCall,type State} from '../state';
import {initialCommerce,ensureAccount,catalog,startDraft,quoteDraft,commitBooking,pricedBookingRates,type Commerce} from '../booking/model';
import {activateTripScenario,type TripScenario} from '../booking/demoTripScenarios';
import {prepareDeviceEntry} from '../demoEntry';
import {ensureDemoHotelPoints,setHotelProgram} from '../rewards/loyalty';
import {ensureWelcomePoints,ensureDemoPointsHistory} from '../rewards/points';
import {registerHotelierInterest,submitVerification,resolveVerification,verificationClaim} from '../hotelier/verification';
import {saveSwipeLike,favoriteNavigation,saveFavoriteList} from '../booking/favorites';
import {savePriceWatch,watchKey} from '../booking/priceWatch';
import {roomOffers,selectRoomRate} from '../booking/roomOffers';
import {saveSwipePreferences} from '../booking/swipePreferences';
import {freeTextDraft,saveFreeText} from '../booking/preferences';
export type CatalogueScene={id:string;title:string;group:string;route:string;fullOnly?:boolean;trip?:string;pastStays?:{hotelId:string;dates?:{checkIn:string;checkOut:string}}[];rateId?:string;loyalty?:boolean;lodgingPriceMinor?:number;bookingSummary?:BookingSummaryExample;step?:string;role?:string;sheet?:string;launch?:boolean;device?:string;biometric?:string;onboarding?:number;styleStudy?:{city:string;themes:string[]};actions?:{text?:string;selector?:string;contains?:string}[];[key:string]:unknown};
export const catalogueScene:CatalogueScene|null=typeof location==='undefined'?null:(scenes as CatalogueScene[]).find(s=>s.id===new URLSearchParams(location.search).get('catalogue'))||null;
export type CatalogueFixture={state:State;commerce:Commerce};
export async function createCatalogueFixture(scene:CatalogueScene):Promise<CatalogueFixture>{
 const owner='+79990000001';
 let state:State={...initialState(),onboarded:true,activePhone:owner,users:{[owner]:{phone:owner,name:'Татьяна',travelers:[{...blankTraveler('primary'),primary:true,name:'Татьяна',surname:'Соколова',phone:owner,email:'tatyana@example.test',birthDate:'1992-04-18',citizenship:'Россия'},{...blankTraveler('companion'),name:'Иван',surname:'Соколов',phone:'+79990000002',email:'ivan@example.test'}]}}};
 const initial=initialCommerce();
 const now=Date.now();
 const agent=scene.id==='trip-chat'&&typeof location!=='undefined'&&agentExamples.find(example=>example.id===new URLSearchParams(location.search).get('agent'));
 const futureDates=['record-cancel','hotel-route'].includes(scene.id)?{checkIn:bookingDay(now+7*86400000),checkOut:bookingDay(now+9*86400000)}:undefined;
 let commerce=scene.loyalty===false
  ?ensureAccount(initial,owner,{hotelLoyalty:false})
  :activateTripScenario(initial,owner,agent?'upcoming':(scene.trip||'empty') as TripScenario,'catalogue-booking',now,futureDates);
 if(agent)commerce=sendTripMessage(commerce,owner,'catalogue-booking',agent.question,'agent-'+agent.id);
 if(scene.pastStays?.length){
  const pastStays=scene.pastStays.map(({hotelId,dates},index)=>historyFixture(owner,hotelId,`KEYS-${102+index}`,'past',now,dates));
  commerce={...commerce,bookings:[...commerce.bookings,...pastStays],payment:{
   ...commerce.payment,operations:{...commerce.payment.operations,...Object.fromEntries(pastStays.map(stay=>[stay.operation.id,stay.operation]))},
  }};
 }
 if(isDesktop&&(scene.nearbyDates||['booking-hotel','results'].includes(scene.id))){
  // Leave two earlier dates in the catalogue carousel so both arrows can be used.
  const search=commerce.search;
  const today=bookingDay(now);
  const offset=Math.max(0,Date.parse(today)+2*86400000-Date.parse(search.checkIn));
  const shift=(date:string)=>new Date(Date.parse(date)+offset).toISOString().slice(0,10);
  commerce={...commerce,search:{...search,checkIn:shift(search.checkIn),checkOut:shift(search.checkOut)}};
 }
 commerce=ensureDemoHotelPoints(ensureDemoPointsHistory(ensureWelcomePoints(commerce,owner),owner),owner);
 if(scene.trip==='cancelled')commerce={...commerce,historyReturnTo:'trips',historyBrowse:{[owner]:{query:'',filter:'Отменённые'}}};
 if(scene.pendingBooking)commerce={...commerce,draft:{...commerce.bookings[0].draft,step:'confirmation'}};
 if(scene.route==='traveler'||scene.route==='edit')state.selectedTravelerId='companion';
 if(scene.firstFind)state.users[owner].travelStyleIntro='pending';
 const rate=catalog.rates.find(rate=>rate.id===scene.rateId);
 const hotelId=rate?.hotelId||'orbit-sea';
 if(scene.loyalty)commerce=setHotelProgram(commerce,owner,hotelId,true);
 if(scene.role&&scene.role!=='guest'){
  commerce=registerHotelierInterest(commerce,owner,{name:'Юра Костин',hotel:'Travelline'});
  if(scene.role!=='interested'){
   commerce=submitVerification(commerce,owner,'tatyana@hotel.example','catalogue-verification');
   if(scene.role==='approved'||scene.role==='rejected')commerce=resolveVerification(commerce,owner,verificationClaim(commerce.hotelierVerifications![owner]),scene.role);
  }
 }
 // The guest saved two hotels before their rates fell. Leave today's catalogue and watches untouched.
 const earlierPrices={...commerce.demoOfferPrices};
 for(const [hotel,change] of [['orbit-sea',550000],['orbit-forest',380000]] as const){
  for(const {draft,q} of pricedBookingRates(commerce,hotel,owner)){
   earlierPrices[watchKey(owner,draft)]=q.baseLodgingMinor+change;
  }
 }
 const atSave=['orbit-sea','orbit-forest','pine-sochi'].reduce(
  (s:Commerce,hotel)=>saveSwipeLike(s,owner,hotel),{...commerce,demoOfferPrices:earlierPrices});
 commerce={...commerce,savedHotels:atSave.savedHotels,favoriteLibraries:atSave.favoriteLibraries};
 if(scene.id==='favorite-list')commerce=saveFavoriteList(commerce,owner,'swipe-picks',selectPrototypeText(getPrototypeText(),'Подбор по свайпу','Планы на выходные'));
 commerce=favoriteNavigation(commerce,owner,{selectedId:'swipe-picks'});
 const watch=startDraft(commerce,'orbit-sea','catalogue-watch',owner);
 commerce=savePriceWatch(commerce,owner,watch.draft!,{mode:'any',targetMinor:null,push:true,active:true,priceMinor:quoteDraft(watch,owner).lodgingMinor+550000});
 if(scene.swipe)commerce=saveSwipePreferences(commerce,owner,['nature','spa'],true);
 if(scene.styleStudy){
  const {city,themes}=scene.styleStudy;
  const today=Date.parse(bookingDay(now));
  const dateAfter=(days:number)=>new Date(today+days*86400000).toISOString().slice(0,10);
  commerce=saveSwipePreferences({...commerce,search:{...commerce.search,city,checkIn:dateAfter(7),checkOut:dateAfter(10),adults:2,childrenAges:[]}},owner,themes,true);
 }
 if(scene.collection)commerce={...commerce,collection:String(scene.collection),search:collectionSearch(commerce.search,String(scene.collection))};
 if(scene.wish){const d=freeTextDraft(commerce,owner);commerce=saveFreeText(commerce,owner,{...d,stage:'results',wishText:'Отель у моря со спа',wishAppliedText:'Отель у моря со спа',wishInterests:['sea','spa'],mode:'city',city:'Сочи'});}
 if(scene.adults)commerce={...commerce,search:{...commerce.search,adults:Number(scene.adults)}};
 if(['sanatorium-find','sanatorium-results','sanatorium-compare-family','sanatorium-family-four'].includes(scene.id)){
  const family=scene.id==='sanatorium-compare-family';
  const checkIn=bookingDay(Math.max(now+7*86400000,Date.parse('2027-02-01T00:00:00Z')));
  const checkOut=new Date(Date.parse(checkIn)+10*86400000).toISOString().slice(0,10);
  const four=scene.id==='sanatorium-family-four';
  const searchFilters=scene.id==='sanatorium-find'?[]:['Тип размещения: Санаторий'];
  if(family)searchFilters.push('Профиль лечения: Иммунитет');
  if(four)searchFilters.push('Профиль лечения: Общее оздоровление');
  commerce={...commerce,search:{city:'Любой город',checkIn,checkOut,adults:2,childrenAges:four?[5,15]:family?[8]:[]},searchFilters};
 }
 if(scene.id.startsWith('sanatorium')){
  state.users[owner].travelers.push({...blankTraveler('spa-companion'),name:'Мария',surname:'Орлова',citizenship:'Россия',phoneOptional:true});
 }
 const cityProfile=cityHotelProfile(hotelId);
 if(cityProfile&&scene.step==='hotel'){
  const city=cityProfile.visual.location;
  commerce={...commerce,search:{...commerce.search,city,adults:2,childrenAges:[]}};
 }
 const kazanResort=hotelId==='kazan-health'&&scene.id.startsWith('sanatorium');
 if(hotelId==='istochnik-23199'||kazanResort){
  const sourceExample=!kazanResort&&bookingDay(now)<='2027-02-01';
  const checkIn=sourceExample?'2027-02-01':bookingDay(now+7*86400000);
  const checkOut=sourceExample?(scene.id==='sanatorium-family'?'2027-02-08':'2027-02-11'):bookingDay(now+14*86400000);
  commerce={...commerce,search:{city:kazanResort?'Казань':'Железноводск',checkIn,checkOut,adults:2,childrenAges:scene.id==='sanatorium-family'?[8]:[]}};
 }
 if(scene.step){
  commerce=startDraft(commerce,hotelId,'catalogue-draft',owner);
  if(rate)commerce=selectRoomRate(commerce,owner,rate.id);
  commerce={...commerce,draft:{...commerce.draft!,step:isDesktop&&commerce.draft?.spa&&scene.step==='rooms'?'hotel':scene.step,contact:{name:'Татьяна',surname:'Соколова',phone:owner,email:'tatyana@example.test'}}};
  if(scene.lodgingPriceMinor!==undefined){
   const key=watchKey(owner,commerce.draft!);
   commerce={...commerce,demoOfferPrices:{...commerce.demoOfferPrices,[key]:scene.lodgingPriceMinor}};
  }
  if(scene.id==='booking-hotel-best-price'){
   const demoLodgingDiscounts:NonNullable<NonNullable<Commerce['draft']>['demoLodgingDiscounts']>=[{kind:'long-stay',basisPoints:1000}];
   if(!isDesktop)demoLodgingDiscounts.push({kind:'mobile',basisPoints:500});
   commerce={...commerce,draft:{...commerce.draft!,demoLodgingDiscounts}};
  }
  if(scene.nearbyDates){
   const d=commerce.draft!,start=Date.parse(d.search.checkIn+'T00:00:00Z'),end=Date.parse(d.search.checkOut+'T00:00:00Z');
   const prices={...commerce.demoOfferPrices};
   for(const [shift,factor] of [[-1,.85],[1,.8]]){
    const search={...d.search,checkIn:new Date(start+shift*86400000).toISOString().slice(0,10),checkOut:new Date(end+shift*86400000).toISOString().slice(0,10)};
    const preview={...commerce,draft:{...d,search}};
    for(const offer of roomOffers(preview,owner))for(const {rate,quote} of offer.rates){
     const key=watchKey(owner,{...d,search,roomId:rate.roomId,rateId:rate.id});
     prices[key]=Math.round(quote.baseLodgingMinor*factor/100)*100;
    }
   }
   commerce={...commerce,demoOfferPrices:prices};
  }
  if(scene.paymentPlan)commerce={...commerce,draft:{...commerce.draft!,method:'online',paymentOption:'card',cardPaymentPlan:scene.paymentPlan as 'night'|'percent30'}};
  if(scene.step==='confirmation')commerce=commitBooking(commerce,owner,quoteDraft(commerce,owner),'success');
 }
 if(scene.route==='notifications')commerce=addNotificationExamples(commerce,owner);
 if(scene.id==='support-unread'){
  const at=new Date(now).toISOString();
  state=sendSupportMessage(state,owner,'catalogue-chat','Подскажите, как изменить даты поездки.',at);
  state=replyToSupportMessage(state,owner,'guest:catalogue-chat',at);
 }
 if(scene.support)state=submitSupport(state,commerce,owner,'catalogue-support',{topic:'Бронирование',text:'Подскажите, как изменить даты поездки.'});
 if(scene.pinConfigured)state=await confirmPin(state,owner,'1234','1234');
 if(scene.breakfast){
  const b=commerce.bookings.find(b=>b.id===commerce.selectedBooking)!;
  const fixtureNow=b.stay?new Date().toISOString():b.draft.search.checkIn+'T12:00:00+03:00';
  const date=availableBreakfastDates(b,{mode:'buffet',time:'09:00',date:b.draft.search.checkOut,persons:1,comment:''},fixtureNow)[0];
  commerce=requestBreakfast(commerce,owner,b.id,{mode:'buffet',date,time:'09:00',persons:1,comment:''},'catalogue-service',fixtureNow);
  commerce=confirmPricedServices(commerce,owner,b.id,['catalogue-service'],fixtureNow);
  if(scene.paid)commerce=payService(commerce,owner,b.id,'catalogue-service',serviceQuote(commerce,owner,b.id,'catalogue-service',false,fixtureNow),'sbp','success',fixtureNow);
 }
 if(scene.hotelNotifications)commerce={...commerce,notificationHotelId:'orbit-sea'};
 if(['welcome','phone','code','name','hotelier-invite','hotelier-pilot'].includes(scene.route)){
  state={...state,activePhone:null,users:{},onboarded:scene.route!=='welcome'};
  if(scene.route==='code'){
   const waiting=scene.id==='call-waiting'||scene.id==='call-timeout';
   state=requestCode(state,owner,scene.id==='code-no-sms'||waiting?now-codeRetryDelayMs:now);
   if(waiting){
    state=startDemoLoginCall(state,now);
    if(scene.id==='call-timeout'&&state.pendingLoginCall)state.pendingLoginCall.expiresAt=now;
   }
  }
  if(scene.route==='name')state={...state,verifiedPhone:owner};
 }
 if(scene.device==='pin'||scene.device==='biometric'){
  const configured=await prepareDeviceEntry(state,scene.device,commerce);state=configured.state;commerce=configured.commerce;
 }
 if(scene.route==='ai-assistant'){commerce=createFinderChat(commerce,owner,'catalogue-assistant');if(scene.assistantResults){commerce=sendFinderMessage(commerce,owner,'catalogue-assistant',`Хочу в Сочи у моря, с бассейном, для двоих. ${commerce.search.checkIn} — ${commerce.search.checkOut}`,'catalogue-assistant-reply');commerce=completeFinderReply(commerce,owner,'catalogue-assistant','catalogue-assistant-reply');}}
 return {state,commerce};
}
