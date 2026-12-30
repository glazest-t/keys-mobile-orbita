import {novemberEditorialText} from '../../prototype/domain/novemberEditorialText.mjs';
import './appTheme';
import './startupFonts';
import './theme.css';
import './theme-contrast.css';
import {tripEditorialText} from '../../prototype/domain/tripEditorialText.mjs';
import {HotelFinder} from './assistant/HotelFinder';
import {finderLibrary,startFinderBooking} from './assistant/model';
import {entryEditorialText,isEntryEdited} from './entryEditorialText.ts';
import {usePrototypeText} from './usePrototypeText';
import {selectPrototypeText} from './prototypeText';
import {editorialText} from '../../prototype/domain/editorialText.mjs';
import {deferAmendmentNavigation} from './booking/amendmentNavigation';
import {usePrototypeIcons} from './usePrototypeIcons';
import {iconAsset} from './iconAssets';
import {EmptyTrip} from './booking/EmptyTrip';
import {useDemoEmptyTrip} from './demoEmptyTrip';
import {AddBookingSheet} from './profile/AddBookingSheet';
import './november.css';
import {useNovember,usePrototypeSelection} from './usePrototypeVariant';
import {MapAppChooser} from './booking/MapAppChooser';
import {SearchJourney} from './booking/SearchJourney';
import {BookingConfirmationTools} from './booking/BookingConfirmationTools';
import {historyBooking} from './profile/history';
import {BreakfastFlow} from './booking/Breakfast';
import {DialogActions} from './dialogActions';
import {DemoTools} from './DemoTools';
import {GuestStyleEditor} from './booking/GuestStyleEditor';
import {applySwipePreferences} from './booking/swipePreferences';
import type {RecentSearch} from './booking/filterSchema';
import {isDesktop,surfaceRoute} from './desktop/surface';
import {DesktopNavigation} from './desktop/DesktopNavigation';
import {catalogueScene,createCatalogueFixture,type CatalogueFixture} from './catalogue/fixture';
import {useCatalogueReplay} from './catalogue/replay';
import {CurrentComponents} from './kit/CurrentComponents';
import {CurrentFoundations} from './kit/CurrentFoundations';
import {ensureDemoHotelPoints} from './rewards/loyalty';
import {DeviceUnlock,BiometricDemoControls,type BiometricResult} from './profile/DeviceAccess';
import {profileSettings,updateSettings} from './profile/settings';
import {AboutApp} from './profile/AboutApp';
import {TravelerFields} from './travelers/TravelerFields';
import {saveBookingCompanion,type BookingCompanion} from './booking/bookingGuestSelection';
import {travelersTitleCopy} from './travelers/copy';
import {displayBirthDate} from './travelers/birthDate';
import {prepareDemoEntry,prepareDeviceEntry,shouldLockOnStartup,type DeviceEntry,type DemoEntry} from './demoEntry';
import {TermsPage} from './legal/TermsPage';
import {TripHistoryEntry} from './profile/TripHistoryEntry';
import {ensureWelcomePoints,ensureDemoPointsHistory} from './rewards/points';
import {ChatList,ChatReplies,isChatRoute} from './booking/ChatList';
import {openHotelConversation,type ChatTarget} from './booking/chatThreads';
import {TripChat} from './booking/TripChat';
import {ProfileHistory,isHistoryRoute} from './profile/ProfileHistory';
import {SupportPage,isSupportRoute,supportTitle,supportBack} from './profile/SupportPage';
import {SupportChat,SupportReplies} from './profile/SupportChat';
import {ProfileSettingsPage,isSettingsRoute,settingsTitles,settingsBack} from './profile/ProfileSettings';
import {RewardsContent,HotelProgramAction,isRewardsRoute,rewardsTitle,rewardsBack} from './rewards/Rewards';
import {ProfilePage,ProfileStyle} from './hotelier/ProfilePage';
import {HotelierHeader,HotelierProfileBadge,HotelierInfoSheet,HotelierSharePage} from './hotelier/HotelierBenefits';
import {HotelierFlow,HotelierInvitation,HotelierBanner,HotelierDemoControls,HotelierPortal} from './hotelier/HotelierFlow';
import {scopeBookingDraft} from './booking/bookingSession';
import {useCommerceStorage} from './booking/useCommerceStorage';
import {hotelierLabels,bannerStamp,invitationData,registerHotelierInterest} from './hotelier/verification';
import {searchOptions} from './booking/filterSchema';
import {TripScenarioControls} from './booking/TripScenarioControls';
import {activateTripScenario,restoreTripData,type TripScenario} from './booking/demoTripScenarios';
import {PriceEventControls} from './booking/PriceNotifications';
import {openPriceNotice} from './booking/priceEvents';
import {NotificationCenter,NotificationHeader,NotificationDemoControls,NotificationPush} from './booking/NotificationCenter';
import {appNotices,readAppNotices,notificationDestination,type NoticeItem} from './booking/notifications';
import {PriceWatches} from './booking/PriceWatches';
import {startWatchBooking} from './booking/priceWatch';
import {TextSearchContent} from './booking/TextSearchContent';
import {FavoritesScreen} from './booking/FavoritesScreen';
import {FavoriteSavingProvider} from './booking/FavoriteSaving';
import {favoriteLibrary,favoriteNavigation,startFavoriteBooking} from './booking/favorites';
import {PreferenceHeader,PreferenceContent,PreferenceFooter} from './booking/PreferenceJourney';
import {preferenceDraft,savePreferences,startPreferenceBooking,freeTextDraft,saveFreeText,type PreferenceDraft} from './booking/preferences';
import {SmsCodeField} from './SmsCodeField';
import {resetDemoServices} from './booking/demoServices';
import {StayReviewFlow} from './booking/StayReviewFlow';
import {StayProblems,ProblemDemoControls} from './booking/StayProblemFlow';
import {BookingShareSheet,SharedBookingPage} from './booking/ShareBookingPanel';
import {canManageBooking,visibleBooking} from './booking/bookingShare';
import {hotelPhone} from './booking/hotelContacts';
import {useDoorAction} from './booking/useDoorAction';
import {StayBill} from './booking/StayAccount';
import {ResultsSearch} from './booking/ResultsSearch';
import {PhoneField} from './PhoneField';
import {StayDemoControls} from './booking/StayExperience';
import {StayWifiSheet} from './booking/StayWifi';
import {selectedTrip} from './booking/trip';
import {ServiceOrderSheet,ServiceDemoControls} from './booking/ServiceOrders';
import {EarlyArrival} from './booking/EarlyArrival';
import {UpcomingTrip,type TripAction} from './booking/UpcomingTrip';
import {TripPreparation} from './booking/TripPreparation';
import {BookingRecord} from './booking/BookingRecord';
import {useState,useEffect,useRef,type ReactNode,type CSSProperties} from 'react';
import {createPortal,flushSync} from 'react-dom';
import {MobileScroll,BottomSheet,useKeyboard,useKeyboardInsets,KeyboardInput} from './mobile';
import {StatusBadge,Button,Field,Icon,IconButton,Mark,Empty,Row,Switch} from './ui';
import {initialState,decodeState,STORAGE_KEY,loginPhone,normalizePhone,requestCode,verifyCode,pendingDemoLoginCall,startDemoLoginCall,verifyDemoLoginCall,completeName,completeRegistrationTour,registrationContinuation,finishHotelierEntry,displayPhone,blankTraveler,validateTraveler,saveTraveler,deleteTraveler,type State,type Traveler} from './state';
import loginArt from './login-art.html?raw';
import {BookingFlow} from './booking/BookingFlow';
import {ResultsHeader} from './booking/ResultsHeader';
import {DiscoveryResults} from './booking/Discovery';
import {clearFilters,searchPlanThemes} from './booking/offers';
import {useGuestProfile} from './useGuestProfile';
import {ExpandedResultsMap} from './booking/ResultsMap';
import {CancellationPanel} from './booking/Catalog';
import {DatePicker,GuestPicker} from './booking/SearchControls';
import {SwipeHotels} from './booking/Explore';
import {startSwipeBooking} from './booking/swipeDiscovery';
import {FindPage} from './booking/FindPage';
import {BenefitsBanner} from './booking/BenefitsBannerComparison';
import {DestinationSearch,SearchDateFlow} from './booking/SearchScreens';
import {rememberSearch,collectionSearch,homeSearchState} from './booking/search';
import './booking/search.css';
import {COMMERCE_KEY,initialCommerce,decodeCommerce,ensureAccount,startDraft,searchError,dateLabel,guestLabel,cancelBooking,catalog,type Commerce,type Search} from './booking/model';
import {TabContent,Toast,ExpandingMap,interactionMotion,useAppViewportGuard} from './interactions';
import {Onboarding} from './onboarding/Onboarding';
import {HotelierPilot} from './onboarding/HotelierPilot';
import {LaunchSplash} from './onboarding/LaunchSplash';
const demoLoginCallNumber='+7 000 000-00-00';

function LoginCallNumbers({caller}:{caller:string}){
 return <div className="auth-call-numbers">
  <dl className="auth-call-number">
   <dt>Номер для звонка</dt>
   <dd>{demoLoginCallNumber}</dd>
  </dl>
  <p><span>Позвоните с номера</span>{' '}<strong>{displayPhone(caller)}</strong></p>
 </div>;
}

const tabs=[['trips','Поездки','nav-trips'],['find','Найти','nav-search'],['chats','Чаты','nav-chats'],['rewards','Выгоды','nav-rewards']];
const titles:Record<string,string>={terms:'Условия сервиса','hotelier-share':'Пригласить друзей','hotelier-offer':'Для отельеров','hotelier':'Для отельеров','hotelier-invite':'Для отельеров',trips:'Поездки',get find(){return entryEditorialText('ДОП-016','Куда поедем?','Куда едем')},chats:'Чаты',rewards:'Выгоды',profile:'Профиль','price-watches':isDesktop?'Следим за ценами':'',notifications:'',travelers:'Путешественники',traveler:'Данные гостя',edit:'Данные гостя',kit:'UI kit',results:'Отели', 'booking-flow':'Бронирование','booking-record':'Детали поездки'};
const validRoutes=['hotelier-pilot','ai-assistant',...Object.keys(settingsTitles),'profile-style','wish-search','favorites','favorite-list','favorite-map','preferences','trip-nearby','trip-review','trip-problem','shared-booking','trip-bill','search-params','trip-breakfast','trip-guide','trip-services','trip-chat','trip-route','results-map','destination','search-dates','swipe','welcome','phone','code','name',...Object.keys(titles)];
function boot(){if(catalogueScene)return {data:initialState(),memory:false};try{return {data:decodeState(localStorage.getItem(STORAGE_KEY)),memory:false};}catch{return {data:initialState(),memory:true};}}
const initial=boot();
function bootCommerce(){if(catalogueScene)return {data:initialCommerce(),memory:false};try{return {data:decodeCommerce(localStorage.getItem(COMMERCE_KEY)),memory:false};}catch{return {data:initialCommerce(),memory:true};}}
const initialBooking=bootCommerce();
function initialRoute(){if(initial.data.activePhone&&initial.data.hotelierTourTarget)return registrationContinuation(initial.data);const hash=location.hash.slice(1);if(hash==='edit')return 'profile';if(validRoutes.includes(hash)||isRewardsRoute(hash)||isHistoryRoute(hash)||isSupportRoute(hash)||isChatRoute(hash))return hash;if(new URLSearchParams(location.search).get('scenario')==='guest-invite')return 'hotelier-invite';if(initial.data.request||pendingDemoLoginCall(initial.data))return 'code';if(initial.data.verifiedPhone)return 'name';if(isDesktop)return 'find';return initial.data.onboarded?(initial.data.activePhone?'trips':'phone'):'welcome';}
export default function PrototypeEntry(){const [fixture,setFixture]=useState<CatalogueFixture|null>(null);const [failure,setFailure]=useState('');useEffect(()=>{if(catalogueScene)createCatalogueFixture(catalogueScene).then(setFixture).catch(e=>setFailure(String(e)));},[]);if(catalogueScene){if(failure)return <p role="alert">{failure}</p>;if(!fixture)return null;return <Prototype fixture={fixture}/>;}return new URLSearchParams(location.search).has('hotel-verification')?<HotelierPortal/>:<Prototype/>;}
function Prototype({fixture}:{fixture?:CatalogueFixture}){usePrototypeIcons();const copy=usePrototypeText();
 const november=useNovember(),[routeHotelId,setRouteHotelId]=useState<string|null>(null);
 const seed=fixture?{data:fixture.state,memory:false}:initial;const bookingSeed=fixture?{data:fixture.commerce,memory:false}:initialBooking;
 useCatalogueReplay();
 useAppViewportGuard();
 const [launchVisible,setLaunchVisible]=useState(!!catalogueScene?.launch||(!isDesktop&&!catalogueScene));
 const [watchPricePreview,setWatchPricePreview]=useState<'down'|'up'|'compare'|null>(null);
 const [shareOpen,setShareOpen]=useState(!!catalogueScene?.share),[wifiOpen,setWifiOpen]=useState(!!catalogueScene?.wifi),[failKey,setFailKey]=useState(false);
 const [nearbyPlaceId,setNearbyPlaceId]=useState<string|undefined>();
 const [nearbyMapOpen,setNearbyMapOpen]=useState(false);
 const [reviewRating,setReviewRating]=useState<number|undefined>(),[recordDocuments,setRecordDocuments]=useState(!!catalogueScene?.recordDocuments);
 const [editBooking,setEditBooking]=useState(!!catalogueScene?.editBooking),[earlyOpen,setEarlyOpen]=useState(!!catalogueScene?.early),[timeServiceKind,setTimeServiceKind]=useState<'arrival'|'departure'>(catalogueScene?.timeServiceKind==='departure'?'departure':'arrival');
 const termsReturn=useRef('phone');const [termsDocument,setTermsDocument]=useState<'agreement'|'privacy'>('agreement');
 const editorReturn=useRef<string|null>(null),editorBack=useRef('profile'),travelerBack=useRef('profile');
 const tripReturn=useRef<string[]>(['trips']),recordReturn=useRef('trips'),reviewReturn=useRef('trips'),notificationChatReturn=useRef<string[]>(['trips']);
 const [pushPreview,setPushPreview]=useState<NoticeItem|null>(null),[noticeLanding,setNoticeLanding]=useState('');
 const [serviceOrderId,setServiceOrderId]=useState<string|null>(catalogueScene?.order?'catalogue-service':null),[servicePayNow,setServicePayNow]=useState(!!catalogueScene?.pay);
 const [breakfastOpen,setBreakfastOpen]=useState(false);
 const [breakfastMode,setBreakfastMode]=useState<'buffet'|'room'>('buffet');
 const openServiceOrder=(id:string,payNow=false)=>{setBreakfastOpen(false);setServicePayNow(payNow);setServiceOrderId(id);};
 const [storedCommerce,setCommerce]=useState<Commerce>(bookingSeed.data),[bookingMemory,setBookingMemory]=useState(bookingSeed.memory),[failNext,setFailNext]=useState(!!catalogueScene?.failPayment);
 const [state,setState]=useState<State>(seed.data),[memory,setMemory]=useState(seed.memory),[routeState,setRoute]=useState(()=>catalogueScene?.route||initialRoute()),[onboardingRun,replayOnboarding]=useState(0);
 const commerce=scopeBookingDraft(storedCommerce,state.activePhone);
 if(commerce!==storedCommerce)setCommerce(commerce);
 const fixtureDraft=fixture?.commerce.draft;
 const summaryExample=fixtureDraft&&commerce.draft?.id===fixtureDraft.id&&commerce.draft.rateId===fixtureDraft.rateId?catalogueScene?.bookingSummary:undefined;
 // A saved pending flag alone does not make a returning session eligible.
 const firstSearchOwner=useRef(catalogueScene?.firstFind?seed.data.activePhone:null);
 const [styleSearch,setStyleSearch]=useState<{owner:string;value:RecentSearch;hotelId?:string;fromBanner?:boolean}|null>(null);
 const [codeAccepted,setCodeAccepted]=useState(false);
 const [lastResendAt,setLastResendAt]=useState<number|null>(null);
 const chooseLoginMethod=usePrototypeSelection()==='research';
 const [callSheetOpen,setCallSheetOpen]=useState(false);
 const [callConfirmed,setCallConfirmed]=useState(false);
 const codeInput=useRef<HTMLInputElement>(null),resendAction=useRef<HTMLButtonElement>(null);
 const [accessLocked,setAccessLocked]=useState(()=>shouldLockOnStartup(seed.data,isDesktop,!!catalogueScene?.pinConfigured));
 const [biometricOutcome,setBiometricOutcome]=useState<BiometricResult>(catalogueScene?.biometric==='failure'?'failure':'success');
 const entryRun=useRef(0);const [entryBusy,setEntryBusy]=useState(false),[accessRun,setAccessRun]=useState(0);
 const [phone,setPhone]=useState((state.request?.phone||pendingDemoLoginCall(state)?.phone||state.demoRegistrationPhone)?.slice(2)||''),[code,setCode]=useState(''),[name,setName]=useState(''),[error,setError]=useState(''),[now,setNow]=useState(Date.now());
 const [hotelierInfo,setHotelierInfo]=useState(!!catalogueScene?.hotelierInfo),[hotelierShareReturn,setHotelierShareReturn]=useState('profile');
 const [watchEditKey,setWatchEditKey]=useState('');
 const [toastAction,setToastAction]=useState<{message:string;label:string;onClick:()=>void}|null>(null);
 const [sheet,setSheet]=useState<string|null>(catalogueScene?.sheet||null),[toast,setToast]=useState(''),[selected,setSelected]=useState(seed.data.selectedTravelerId||'');
 const [draft,setDraft]=useState<Traveler>(()=>{
  const sample=catalogueScene?.route==='edit'&&fixture?.state.users[fixture.state.activePhone||'']?.travelers.find(t=>t.id===fixture.state.selectedTravelerId&&!t.primary);
  return sample?{...sample}:blankTraveler('new');
 });
 const [dirty,setDirty]=useState(false),[formErrors,setFormErrors]=useState<Record<string,string>>({});
 const [kitText,setKitText]=useState(''),[kitSwitch,setKitSwitch]=useState(false),[offline,setOffline]=useState(false);
 const user=state.activePhone?state.users[state.activePhone]:null;
 const hasTrips=!!user&&commerce.bookings.some(booking=>visibleBooking(commerce,user.phone,booking));
 const missingBooking=useDemoEmptyTrip()==='missing'&&!hasTrips;
 const [addingBooking,setAddingBooking]=useState(false);
 const openAddBooking=()=>user?setAddingBooking(true):login('trips');
 const novemberHidden=['notifications','profile-style','preferences','help-article/notifications'];
 const desktopReviewOpen=isDesktop&&routeState==='trip-review';
 const route=desktopReviewOpen?reviewReturn.current:surfaceRoute(november&&novemberHidden.includes(routeState)?'profile':november&&(routeState.startsWith('loyalty-program/')||routeState.startsWith('loyalty-connect/'))?'loyalty-programs':routeState,!!user);
 const pendingCall=pendingDemoLoginCall(state);
 const callSheetPhone=route==='phone'&&chooseLoginMethod?normalizePhone(phone):route==='code'?state.request?.phone:null;
 useEffect(()=>{setCallSheetOpen(false);},[route,chooseLoginMethod]);
 const callSeconds=pendingCall?Math.max(0,Math.ceil((pendingCall.expiresAt-now)/1000)):0;
 const codeExpired=!!state.request&&now>=state.request.expiresAt;
 useEffect(()=>{
  if(user?.phone!==firstSearchOwner.current)firstSearchOwner.current=null;
  if(styleSearch&&(november||route!=='find'||(user?.phone||'guest')!==styleSearch.owner))setStyleSearch(null);
 },[november,route,user?.phone,styleSearch]);
 useEffect(()=>{if(route!=='price-watches')setWatchEditKey('');},[route]);
 const recoverAccess=()=>{if(!user)return;setAccessLocked(false);setSheet(null);setPhone(user.phone.slice(2));setCode('');setState(s=>({...s,activePhone:null,request:null,pendingLoginCall:undefined,verifiedPhone:null,hotelierOnboarding:false,hotelierTourTarget:undefined,securityRecoveryPhone:user.phone,returnTo:'profile-security'}));go('phone',true);};
 const preference=route==='wish-search'?freeTextDraft(commerce,user?.phone||'guest'):preferenceDraft(commerce,user?.phone||'guest');
 const updatePreference=(draft:PreferenceDraft)=>{if(user)setCommerce(s=>route==='wish-search'?saveFreeText(s,user.phone,draft):savePreferences(s,user.phone,draft));};
 const door=useDoorAction(commerce,setCommerce,user?.phone,route,setToast);
 const [pendingRoute,setPendingRoute]=useState<string|null>(null);const appRef=useRef<HTMLDivElement>(null);const routeRef=useRef(route),dirtyRef=useRef(dirty),focusBeforeSheet=useRef<HTMLElement|null>(null);
 const keyboard=useKeyboard(),insets=useKeyboardInsets();
 useCommerceStorage(bookingSeed.data,commerce,setCommerce,!!catalogueScene||bookingMemory,
  ()=>setBookingMemory(true),()=>setToast(selectPrototypeText(copy,'Бронь изменилась в другой вкладке. Проверьте данные.','Бронь изменена в другой вкладке. Проверьте данные')));
 useEffect(()=>{
  if(catalogueScene||memory)return;
  const syncProfile=(event:StorageEvent)=>{
   if(event.key!==STORAGE_KEY)return;
   try{
    const next=decodeState(localStorage.getItem(STORAGE_KEY));
    if(next.activePhone!==state.activePhone){
     setSheet(null);setAddingBooking(false);setAccessLocked(shouldLockOnStartup(next,isDesktop));
     setState(next);
    }
   }catch{setMemory(true);}
  };
  window.addEventListener('storage',syncProfile);
  return()=>window.removeEventListener('storage',syncProfile);
 },[state.activePhone,memory]);
 useEffect(()=>{if(november&&novemberHidden.includes(routeState)){setRoute('profile');history.replaceState(null,'','#profile');return;}if(november&&(routeState.startsWith('loyalty-program/')||routeState.startsWith('loyalty-connect/'))){setRoute('loyalty-programs');history.replaceState(null,'','#loyalty-programs');return;}if(routeState!==route&&!desktopReviewOpen){setState(s=>({...s,returnTo:routeState}));setSheet(null);setRoute(route);history.replaceState(null,'','#'+route);}},[routeState,route,november,desktopReviewOpen]);
 const searchSequence=useRef(false),searchSequenceHotel=useRef<string|undefined>(undefined);
 const searchReturn=useRef('find'),hotelReturn=useRef('results');const [mapHotel,setMapHotel]=useState('orbit-sea');const [mapOrigin,setMapOrigin]=useState('inset(30% 16px 42% 16px round 24px)');
 useEffect(()=>{setMapHotel('');},[JSON.stringify(commerce.search),JSON.stringify(searchOptions(commerce))]);
 const city=commerce.search.city;
 const currentBooking=commerce.bookings.find(b=>b.id===commerce.selectedBooking&&!!user&&visibleBooking(commerce,user.phone,b));
 useEffect(()=>{if(route==='trip-bill'&&(!currentBooking?.stay||currentBooking.operation.status!=='confirmed'))go('trips',true);},[route,currentBooking?.id,currentBooking?.stay?.status,currentBooking?.operation.status]);
 useEffect(()=>{const d=commerce.draft;if(d&&d.step!=='confirmation'&&catalog.rates.find(r=>r.id===d.rateId)?.kind==='friendly_rate'&&commerce.accounts[user?.phone||'']?.hotelierStatus!=='approved'){const regular=catalog.rates.find(r=>r.roomId===d.roomId&&r.kind==='standard');if(regular){setCommerce(s=>({...s,draft:s.draft?{...s.draft,rateId:regular.id}:null}));setToast('Статус изменился. Выбран обычный тариф');}}},[user?.phone,commerce.accounts,commerce.draft?.rateId]);
 useEffect(()=>{if(user)setCommerce(s=>ensureDemoHotelPoints(ensureDemoPointsHistory(ensureWelcomePoints(ensureAccount(s,user.phone,{hotelLoyalty:false}),user.phone),user.phone),user.phone));},[user?.phone,commerce.welcomePoints?.[user?.phone||'']]);
 useEffect(()=>{
  // Opening the profile form alone should not trigger a reminder in Trips.
  const openedOutsideProfile=route==='hotelier'&&state.hotelierReturnTo!=='profile';
  if(!user||(!state.hotelierOnboarding&&!openedOutsideProfile))return;
  setCommerce(s=>registerHotelierInterest(s,user.phone,state.hotelierOnboarding?state.hotelierInviter:undefined));
  if(route==='trips'&&state.hotelierOnboarding)setState(s=>({...s,hotelierOnboarding:false}));
 },[user?.phone,route,state.hotelierOnboarding,state.hotelierReturnTo,state.hotelierInviter]);
 useEffect(()=>{if(new URLSearchParams(location.search).get('scenario')==='friend-invite')setState(s=>({...s,hotelierOnboarding:false,hotelierInviter:undefined,returnTo:'trips'}));},[]);
 useEffect(()=>{if(route==='booking-flow'&&!commerce.draft)go('find',true);},[route,commerce.draft]);
 const demoBooking=route==='trips'&&user?selectedTrip(commerce,user.phone):currentBooking;
 const previousStay=useRef({id:demoBooking?.id,status:demoBooking?.stay?.status});
 useEffect(()=>{
  const previous=previousStay.current;
  const completed=commerce.bookings.find(b=>b.id===previous.id&&b.stay?.status==='checked_out');
  previousStay.current={id:demoBooking?.id,status:demoBooking?.stay?.status};
  if(previous.status==='in_house'&&completed){
   setCommerce(s=>({...s,selectedBooking:completed.id}));
   setServiceOrderId(null);setEarlyOpen(false);setShareOpen(false);setWifiOpen(false);setSheet(null);
   go('trips',true);
  }
 },[demoBooking?.id,demoBooking?.stay?.status,commerce.bookings]);
 const companions=user?.travelers.filter(t=>!t.primary)||[];
 const currentTraveler=companions.find(t=>t.id===selected);
 const editingCompanion=route==='edit'&&editorReturn.current===null;
 const travelerPageHeading=route==='travelers'||route==='traveler';
 const travelersTitle=selectPrototypeText(copy,...travelersTitleCopy);
 const companionDetailsTitle='Данные гостя';
 const addTravelerLabel=selectPrototypeText(copy,'Добавить путешественника','Добавить');
 const editTravelerLabel=selectPrototypeText(copy,'Редактировать','Изменить');
 const travelerDeleteLink=currentTraveler
  ?<button type="button" className="text-action traveler-delete-link" onClick={()=>openSheet('delete')}>Удалить</button>
  :null;
 useEffect(()=>{document.title=isDesktop?'Ключи — десктопный прототип':'Ключи — мобильный прототип';document.documentElement.lang='ru';const updateTime=()=>setNow(Date.now());const timer=setInterval(updateTime,1000);document.addEventListener('visibilitychange',updateTime);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',updateTime);};},[]);
 useEffect(()=>{setState(s=>({...s,selectedTravelerId:selected}));},[selected]);
 useEffect(()=>{
  if(!keyboard.visible)return;
  let frame=0;
  const reveal=()=>{
   const input=document.activeElement instanceof HTMLElement?document.activeElement:keyboard.focusedElement;
   const scroll=input?.closest<HTMLElement>('.mobile-scroll');
   if(!input||!scroll)return;
   const box=input.getBoundingClientRect(),viewport=scroll.getBoundingClientRect(),scale=viewport.height/scroll.clientHeight||1;
   // Keep focus inside its own scroll viewport; never scroll the phone frame.
   const topInset=Math.max(24,parseFloat(getComputedStyle(scroll).scrollPaddingTop)||0);
   scroll.scrollTo({top:Math.max(0,scroll.scrollTop+(box.top-viewport.top)/scale-topInset),behavior:'instant'});
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(reveal);};
  const observer=new ResizeObserver(schedule);
  document.querySelectorAll('.mobile-scroll').forEach(scroll=>observer.observe(scroll));
  document.addEventListener('focusin',schedule);
  schedule();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('focusin',schedule);};
 },[keyboard.visible,keyboard.focusedElement,insets.bottomInset]);
 useEffect(()=>{
  setCodeAccepted(false);
  if(route!=='code'||!state.request||pendingCall||!/^\d{6}$/.test(code))return;
  const checkedAt=Date.now();
  if(checkedAt>=state.request.expiresAt){setNow(checkedAt);return;}
  try{
   const next=verifyCode(state,code,checkedAt);
   setError('');setCodeAccepted(true);keyboard.hide();
   const timer=setTimeout(()=>continueAfterPhoneVerification(next),interactionMotion.successHoldMs);
   return()=>clearTimeout(timer);
  }catch(e){setError(entryEditorialText('ДОП-012',(e as Error).message,'Неверный код. Сверьте 6 цифр с последним СМС'));}
 },[code,route,state]);
 useEffect(()=>{
  if(route!=='code'||!callConfirmed)return;
  const timer=setTimeout(()=>continueAfterPhoneVerification(state),interactionMotion.successHoldMs);
  return()=>clearTimeout(timer);
 },[callConfirmed,route,state]);
 useEffect(()=>{
  if(route==='code'&&codeExpired&&!codeAccepted&&document.activeElement===codeInput.current){
   keyboard.hide();
   resendAction.current?.focus({preventScroll:true});
  }
 },[route,codeExpired,codeAccepted]);
 useEffect(()=>{if(route==='code'&&!state.request&&!pendingCall&&!callConfirmed)go(state.activePhone?state.returnTo:state.verifiedPhone?'name':'phone',true);if(['edit','traveler','travelers'].includes(route)&&!user)go('profile',true);if(route==='name'&&!state.verifiedPhone)go(user?state.returnTo:'phone',true);},[route,state.activePhone,state.verifiedPhone,callConfirmed]);
 useEffect(()=>{routeRef.current=route;},[route]);useEffect(()=>{dirtyRef.current=dirty;},[dirty]);
 useEffect(()=>{if(!catalogueScene&&!memory){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{setMemory(true);}}},[state,memory]);
 useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(''),toastAction?.message===toast?6500:2600);return()=>clearTimeout(timer);},[toast,toastAction]);
 useEffect(()=>{const leave=(event:BeforeUnloadEvent)=>{if(dirtyRef.current){event.preventDefault();event.returnValue='';}};const back=()=>{keyboard.hide();const target=location.hash.slice(1)||'trips';if(deferAmendmentNavigation(()=>{setError('');setRoute(validRoutes.includes(target)||isRewardsRoute(target)||isHistoryRoute(target)||isSupportRoute(target)||isChatRoute(target)?target:'trips');history.replaceState(null,'','#'+target);})){history.replaceState(null,'','#'+routeRef.current);return;}if(dirtyRef.current){history.replaceState(null,'','#'+routeRef.current);setPendingRoute(target);setSheet('discard');}else{setError('');setRoute(validRoutes.includes(target)||isRewardsRoute(target)||isHistoryRoute(target)||isSupportRoute(target)||isChatRoute(target)?target:'trips');}};window.addEventListener('beforeunload',leave);window.addEventListener('popstate',back);return()=>{window.removeEventListener('beforeunload',leave);window.removeEventListener('popstate',back);};},[keyboard]);
 useEffect(()=>{const down=()=>setOffline(!navigator.onLine);window.addEventListener('online',down);window.addEventListener('offline',down);return()=>{window.removeEventListener('online',down);window.removeEventListener('offline',down);};},[]);
 function go(target:string,replace=false,amendmentConfirmed=false){if(!amendmentConfirmed&&deferAmendmentNavigation(()=>go(target,replace,true)))return;keyboard.hide();if(november&&target==='trip-route'&&currentBooking){setRouteHotelId(currentBooking.draft.hotelId);return;}if(target==='trip-breakfast'||target==='trip-breakfast-room'){setBreakfastMode(target==='trip-breakfast-room'?'room':'buffet');target='trip-breakfast';}if(target==='trip-breakfast'){setBreakfastOpen(true);return;}setBreakfastOpen(false);if(dirty&&target!=='edit'){setPendingRoute(target);openSheet('discard');return;}setError('');setRoute(target);history[replace?'replaceState':'pushState'](null,'','#'+target);}
 function selectTab(target:string){if(target===route){appRef.current?.querySelector('.tab-page[data-current=true] .mobile-scroll')?.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return;}go(target);}
 const guestProfile=useGuestProfile();
 function runSearch(value:RecentSearch,hotelId?:string,base=commerce){
  try{
   const editing=route==='search-params'||route==='results'||route==='results-map';
   const returnTo=route==='results-map'||(route==='search-params'&&searchReturn.current==='results-map')?'results-map':'results';
   const next=rememberSearch(editing?base:homeSearchState(base),value);
   const prepared=hotelId?startDraft(next,hotelId,crypto.randomUUID(),user?.phone,undefined,{fromSearch:editing,themes:searchPlanThemes(next,user?.phone||null)}):next;
   if(hotelId)hotelReturn.current=route==='find'?'find':returnTo;
   setCommerce(prepared);
   if(sheet)closeSheet();
   go(hotelId?'booking-flow':returnTo,route==='search-params');
  }catch(e){return (e as Error).message;}
 }
 function submitSearch(value:RecentSearch=commerce.search,hotelId?:string){
  const validation=searchError(value);
  if(validation)return validation;
  if(!november&&route==='find'&&user?.travelStyleIntro==='pending'&&firstSearchOwner.current===user.phone){
   const owner=user.phone;
   firstSearchOwner.current=null;
   setState(s=>({...s,users:{...s.users,[owner]:{...s.users[owner],travelStyleIntro:'seen'}}}));
   keyboard.hide();
   setSheet(null);
   setStyleSearch({owner,value,hotelId});
  }else return runSearch(value,hotelId);
 }
 function search(value?:RecentSearch,hotelId?:string){setError(submitSearch(value,hotelId)||'');}
 function openFindPlans(){
  if(!user&&!guestProfile){login('find');return;}
  const search={...commerce.search,city:commerce.search.city||'Любой город'};
  const {checkIn,checkOut}=initialCommerce().search;
  const value=searchError(search)?{...search,checkIn,checkOut}:search;
  keyboard.hide();
  setError('');
  setStyleSearch({owner:user?.phone||'guest',value,fromBanner:true});
 }
 function finishSearchStyle(themes?:string[]){
  if(!styleSearch)return;
  const {owner,value,hotelId,fromBanner}=styleSearch;
  setStyleSearch(null);
  if(fromBanner&&!themes){
   requestAnimationFrame(()=>appRef.current?.querySelector<HTMLButtonElement>('.find-preferences-action')?.focus({preventScroll:true}));
   return;
  }
  if(fromBanner&&user?.travelStyleIntro==='pending'){
   firstSearchOwner.current=null;
   setState(s=>({...s,users:{...s.users,[owner]:{...s.users[owner],travelStyleIntro:'seen'}}}));
  }
  const next=themes?applySwipePreferences(commerce,owner,themes):commerce;
  const failure=runSearch(value,hotelId,next);
  if(failure&&themes)setCommerce(next);
  setError(failure||'');
 }
 function selectDestination(city:string,id?:string){const next={...commerce,search:{...commerce.search,city}};setCommerce(next);if(searchSequence.current){searchSequenceHotel.current=id;keyboard.hide();setError('');setSheet('dates');return;}closeSheet();if(id){hotelReturn.current=searchReturn.current==='results-map'?'results-map':'results';try{setCommerce(startDraft(rememberSearch(next,next.search),id,crypto.randomUUID(),user?.phone));go('booking-flow');}catch(e){go('results');setError((e as Error).message);}}else if(route!==searchReturn.current)go(searchReturn.current);}
 function showTripScenario(scenario:TripScenario|null){
  if(!user)return;
  try{
   const next=scenario?activateTripScenario(commerce,user.phone,scenario,crypto.randomUUID()):restoreTripData(commerce);
   keyboard.hide();setSheet(null);setEarlyOpen(false);setServiceOrderId(null);setServicePayNow(false);setShareOpen(false);setWifiOpen(false);setFailKey(false);setFailNext(false);setToast('');setError('');
   setDirty(false);dirtyRef.current=false;setPendingRoute(null);tripReturn.current=[];setCommerce(scenario==='history'?{...next,historyReturnTo:'trips'}:next);go(scenario==='history'?'profile-history':'trips',true);
  }catch(e){setToast((e as Error).message);}
 }
 function editResultsSearch(){searchReturn.current=route==='results-map'?'results-map':'results';go('search-params');}
 function openCollection(kind:string){const value=collectionSearch(commerce.search,kind);setCommerce(s=>rememberSearch({...s,collection:kind,searchFilters:[],maxNightly:null,priceRangeMinor:undefined,priceMode:'stay',searchDistrict:undefined,searchSort:'recommended',minRating:0},value));go('results');}
 function expandMap(id?:string){
  const host=appRef.current,mini=host?.querySelector('.source-map');
  if(host&&mini){const a=host.getBoundingClientRect(),b=mini.getBoundingClientRect(),scale=a.width/host.clientWidth;setMapOrigin(`inset(${(b.top-a.top)/scale}px ${(a.right-b.right)/scale}px ${(a.bottom-b.bottom)/scale}px ${(b.left-a.left)/scale}px round 24px)`);}
  if(id)setMapHotel(id);go('results-map');
 }
 function openHotel(id:string,rateId?:string,featuredSearch?:Search,initialStep?:'rooms'){
  hotelReturn.current=route==='wish-search'?'wish-search':route==='preferences'?'preferences':route==='swipe'?'swipe':route==='results-map'?'results-map':'results';
  const owner=user?.phone||null;
  const source=featuredSearch?clearFilters({...commerce,search:featuredSearch}):commerce;
  const fromSearch=!!featuredSearch||route==='results'||route==='results-map';
  const options={rateId,fromSearch,themes:fromSearch&&!featuredSearch&&(owner||guestProfile)?searchPlanThemes(commerce,owner):[]};
  const draftId=crypto.randomUUID();
  try{
   const next=['preferences','wish-search'].includes(route)&&user?startPreferenceBooking(commerce,user.phone,id,draftId,route==='wish-search'?'text':undefined):
    route==='swipe'&&user?startSwipeBooking(commerce,user.phone,id,draftId):startDraft(source,id,draftId,owner,undefined,options);
   if(featuredSearch&&next.draft){
    setCommerce({...commerce,draft:{...next.draft,step:initialStep??next.draft.step,returnTo:'find'},viewedHotels:next.viewedHotels});
   }else setCommerce(next);
   go('booking-flow');
  }catch(e){setError((e as Error).message);}
 }
 useEffect(()=>{const url=new URL(location.href),id=url.searchParams.get('hotel');if(id&&catalog.hotels.some(h=>h.id===id)){url.searchParams.delete('hotel');history.replaceState(history.state,'',url);openHotel(id);}},[]);
 function openChat(target:ChatTarget){if(!user)return;try{if(target.bookingId){if(!commerce.bookings.some(b=>b.id===target.bookingId&&canManageBooking(commerce,user.phone,b)))throw Error('Диалог недоступен');tripReturn.current=[route==='chat-new'?'chat-new':'chats'];setCommerce(s=>({...s,selectedBooking:target.bookingId!}));go('trip-chat');}else{setCommerce({...openHotelConversation(commerce,user.phone,target.hotelId),chatReturnTo:route==='chat-new'?'chat-new':'chats'});go('hotel-chat/'+target.hotelId);}}catch(e){setToast((e as Error).message);}}
 function openTripAction(id:string,action:TripAction){tripReturn.current=[route==='chats'?'chats':'trips'];setCommerce(s=>({...s,selectedBooking:id}));if(november&&action==='route'){setRouteHotelId(commerce.bookings.find(b=>b.id===id)?.draft.hotelId||null);return;}if(action==='early'||action==='late'){setTimeServiceKind(action==='early'?'arrival':'departure');setEarlyOpen(true);}else if(action==='share')setShareOpen(true);else if(action==='key'){if(door.open(id,failKey?'failure':'success'))setFailKey(false);}else if(action==='wifi')setWifiOpen(true);else if(action==='documents'){recordReturn.current='trips';setRecordDocuments(true);setEditBooking(false);go('booking-record');}else if(action==='find-points-hotels'){
  setCommerce(state=>rememberSearch({
   ...state,
   collection:undefined,
   searchFilters:['Бонусы и скидки: Программа лояльности «Ключи»'],
   maxNightly:null,
   priceRangeMinor:undefined,
   searchDistrict:undefined,
   minRating:0,
   searchSort:'recommended',
  },collectionSearch(state.search,'anywhere')));
  go('results');
 }else if(action==='rewards')go('rewards');else if(action==='repeat'){const b=commerce.bookings.find(b=>b.id===id);if(b){const h=catalog.hotels.find(h=>h.id===b.draft.hotelId)!;const next={...commerce,search:{...commerce.search,city:h.city}};try{setCommerce(startDraft(next,h.id,crypto.randomUUID(),user?.phone));hotelReturn.current='trips';go('booking-flow');}catch{setCommerce(next);go('find');setToast('Выберите новые даты поездки');}}}else go('trip-'+action);}
 function openNotification(id:string,preview?:NoticeItem){
  if(!user)return;setPushPreview(null);
  const context=preview&&preview.kind!=='price'&&!appNotices(commerce,user.phone).some(n=>n.id===id)?{...commerce,appNotices:[...(commerce.appNotices||[]),{...preview,kind:preview.kind,owner:user.phone,demo:true as const}]}:commerce;
  try{const target=notificationDestination(context,user.phone,id);let next=readAppNotices(commerce,user.phone,id);
   if(target.priceId){next=openPriceNotice(next,user.phone,target.priceId,crypto.randomUUID());}
   if(target.bookingId)next={...next,selectedBooking:target.bookingId};
   setCommerce(next);tripReturn.current=['notifications'];reviewReturn.current='notifications';setReviewRating(undefined);
   setNoticeLanding(['trips','rewards'].includes(target.route)?target.route:'');go(target.route);
  }catch(e){setCommerce(s=>readAppNotices(s,user.phone,id));setToast((e as Error).message);}
 }
 function openReview(id:string,rating?:number){reviewReturn.current=route;setReviewRating(rating);setCommerce(s=>({...s,selectedBooking:id}));go('trip-review');}
 function openBooking(id:string,edit=false){setRecordDocuments(false);recordReturn.current=route.startsWith('trip-')||isHistoryRoute(route)?route:'trips';setEditBooking(edit);setCommerce(s=>({...s,selectedBooking:id}));go('booking-record');}
 function openSheet(value:string){keyboard.hide();searchSequence.current=value==='city'&&route==='find';searchSequenceHotel.current=undefined;if(value==='city'||value==='dates')searchReturn.current=['results','results-map'].includes(route)?route:'find';focusBeforeSheet.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setSheet(value);}
 function closeSheet(){keyboard.hide();searchSequence.current=false;searchSequenceHotel.current=undefined;setSheet(null);requestAnimationFrame(()=>focusBeforeSheet.current?.focus({preventScroll:true}));}
 async function startDeviceEntry(kind:DeviceEntry){
  const run=++entryRun.current;setEntryBusy(true);keyboard.hide();
  try{const next=await prepareDeviceEntry(state,kind,commerce);if(run!==entryRun.current)return;setSheet(null);setError('');setCode('');setName('');setState(next.state);setCommerce(next.commerce);setAccessRun(n=>n+1);setLaunchVisible(true);setAccessLocked(true);go(next.route,true);}
  catch(e){if(run===entryRun.current)setToast((e as Error).message);}
  finally{if(run===entryRun.current)setEntryBusy(false);}
 }
 function startEntryDemo(kind:DemoEntry){setLaunchVisible(true);entryRun.current++;setEntryBusy(false);setAccessLocked(false);const next=prepareDemoEntry(state,kind,commerce);keyboard.hide();setSheet(null);setError('');setCode('');setName('');setPhone(next.phone);setState(next.state);setCommerce(next.commerce);replayOnboarding(n=>n+1);go(next.route,true);}
 function acceptHotelierInvite(skip=false){setState(s=>({...s,activePhone:null,request:null,pendingLoginCall:undefined,verifiedPhone:null,returnTo:skip?'trips':'hotelier',hotelierEntryVariant:route==='hotelier-pilot'?'pilot':undefined,hotelierTourTarget:undefined,hotelierOnboarding:true,hotelierInviter:invitationData(location.href),hotelierReturnTo:'trips'}));setPhone(state.demoRegistrationPhone?.slice(2)||'');setCode('');setName('');go('phone');}
 function openHotelier(origin=route){if(user&&commerce.accounts[user.phone]?.hotelierStatus==='approved'){keyboard.hide();setHotelierInfo(true);return;}setState(s=>({...s,hotelierReturnTo:['trips','profile','rewards'].includes(origin)?origin:'trips'}));go('hotelier');}
 function exitHotelier(){const next=finishHotelierEntry(state);setState(next);if(next.hotelierTourTarget){replayOnboarding(n=>n+1);go('welcome',true);}else go(['trips','profile','rewards'].includes(next.hotelierReturnTo||'')?next.hotelierReturnTo!:'trips');}
 function login(returnTo='profile'){setState(s=>({...s,request:null,pendingLoginCall:undefined,verifiedPhone:null,returnTo,hotelierOnboarding:false,hotelierEntryVariant:undefined,hotelierTourTarget:undefined}));setCode('');go('phone');}
 function finishWelcome(target='find'){if(user&&state.hotelierTourTarget){const next=state.hotelierTourTarget;setState(completeRegistrationTour);go(next,true);return;}setState(s=>({...s,onboarded:true}));if(user)go(target);else login(target);}
 function send(number=phone){
  const requestedAt=Date.now();
  try{
   setState(requestCode(state,number,requestedAt));
   setNow(requestedAt);
   setCallSheetOpen(false);
   setCode('');
   setError('');
   if(route!=='code')go('code');
  }
  catch(e){setError((e as Error).message);}
 }
 function resendCode(){
  if(!state.request||codeAccepted)return;
  const requestedAt=Date.now();
  try{
   const next=requestCode(state,state.request.phone,requestedAt);
   flushSync(()=>{setState(next);setNow(requestedAt);setLastResendAt(requestedAt);setCode('');setError('');});
   codeInput.current?.focus({preventScroll:true});
   codeInput.current?.setSelectionRange(0,0);
  }catch(e){setError((e as Error).message);}
 }
 function openCallSheet(){
  if(route==='phone'){
   try{loginPhone(phone);}catch(e){setError((e as Error).message);return;}
   setError('');
  }
  keyboard.hide();
  setCallSheetOpen(true);
 }
 function startCall(){
  const requestedAt=Date.now();
  try{
   const directPhone=route==='phone'?phone:pendingCall?.smsIssuedAt===null?pendingCall.phone:undefined;
   setState(startDemoLoginCall(state,requestedAt,{phone:directPhone,allowDuringResend:chooseLoginMethod}));
   setNow(requestedAt);
   setCode('');
   setError('');
   setCallSheetOpen(false);
   if(route==='phone')go('code');
  }catch(e){setError((e as Error).message);}
 }
 function returnToSms(){
  if(pendingCall?.smsIssuedAt===null){send(pendingCall.phone);return;}
  setCallSheetOpen(false);
  setState(current=>({...current,pendingLoginCall:undefined}));
  setCode('');
  setError('');
 }
 function receiveDemoCall(){
  if(!pendingCall)return;
  try{
   const next=verifyDemoLoginCall(state,pendingCall.phone);
   setError('');
   setCallConfirmed(true);
   setState(next);
   if(isDesktop)window.dispatchEvent(new Event('keys-demo-tools-close'));
  }catch(e){setNow(Date.now());setError((e as Error).message);}
 }
 function continueAfterPhoneVerification(next:State){
  setCallConfirmed(false);
  setCallSheetOpen(false);
  setState(next);
  setCode('');
  if(next.verifiedPhone)setName(next.users[next.verifiedPhone]?.name||'');
  go(next.activePhone?next.returnTo:'name',true);
 }

 function finishName(){
  try{
   const next=completeName(state,name);
   if(next.activePhone&&!state.users[next.activePhone])firstSearchOwner.current=next.activePhone;
   setState(next);
   if(next.hotelierTourTarget)replayOnboarding(n=>n+1);
   go(registrationContinuation(next),true);
  }catch(e){setError((e as Error).message);}
 }
 function editTraveler(t?:Traveler,returnTo:string|null=null){editorReturn.current=returnTo;editorBack.current=route;if(route!=='traveler')travelerBack.current=route==='travelers'?'travelers':'profile';setDraft(t?{...t}:blankTraveler(crypto.randomUUID()));setDirty(false);setFormErrors({});go('edit');}
 function rememberBookingCompanion(guest:BookingCompanion){
  if(!user)return;
  const owner=user.phone,id=crypto.randomUUID();
  setState(current=>saveBookingCompanion(current,owner,guest,id));
 }
 function save(destination=editorReturn.current||'traveler'){const errors=validateTraveler(draft);setFormErrors(errors);if(Object.keys(errors).length)return;setState(saveTraveler(state,draft));if(!editorReturn.current)setSelected(draft.id);setDirty(false);dirtyRef.current=false;keyboard.hide();setRoute(destination);history.replaceState(null,'','#'+destination);setToast(novemberEditorialText("Т-3292", 'Данные сохранены', "Сохранили данные"));}
 function dismissChanges(){setDirty(false);dirtyRef.current=false;setSheet(null);setRoute(pendingRoute||'profile');history.replaceState(null,'','#'+(pendingRoute||'profile'));setPendingRoute(null);}
 function reset(){setLaunchVisible(true);keyboard.hide();setState(initialState());setMemory(false);setCommerce(initialCommerce());setBookingMemory(false);setFailNext(false);setDirty(false);setSheet(null);replayOnboarding(n=>n+1);setPhone('');setCode('');setName('');setSelected('primary');setRoute('welcome');history.replaceState(null,'','#welcome');}
 function back(){if(route==='ai-assistant'){go('chats');}else if(route==='terms'){go(termsReturn.current);if(termsReturn.current==='profile')setSheet('about');}else if(route==='chat-new'){go('chats');}else if(route.startsWith('hotel-chat/')){go(commerce.chatReturnTo==='chat-new'?'chat-new':'chats');}else if(isHistoryRoute(route)){go(route==='profile-history'?commerce.historyReturnTo||'profile':'profile-history');}else if(isSupportRoute(route)){go(route==='help'?commerce.helpReturnTo||'profile':supportBack(route));}else if(isSettingsRoute(route)){go(settingsBack(route));}else if(isRewardsRoute(route)){go(rewardsBack(route,commerce));}else if(route==='phone'){setState(s=>({...s,request:null,pendingLoginCall:undefined,verifiedPhone:null}));go(state.hotelierOnboarding?(state.hotelierEntryVariant==='pilot'?'hotelier-pilot':'hotelier-invite'):'welcome');}else if(route==='code'){if(callConfirmed)continueAfterPhoneVerification(state);else if(pendingCall&&state.request)returnToSms();else{setState(s=>({...s,request:null,pendingLoginCall:undefined,verifiedPhone:null}));go('phone');}}else if(route==='name')go('phone');else if(route==='edit')go(editorReturn.current||editorBack.current);else if(route==='notifications'){if(commerce.notificationsReturnTo?.startsWith('hotel-chat/')){go(commerce.notificationsReturnTo);}else if(commerce.notificationsReturnTo==='trip-chat'){const b=commerce.bookings.find(b=>b.id===commerce.notificationChatBookingId&&user&&canManageBooking(commerce,user.phone,b));if(b){tripReturn.current=[...notificationChatReturn.current];setCommerce(s=>({...s,selectedBooking:b.id}));go('trip-chat');}else go('trips');}else go(['trips','find','chats','rewards','profile','profile-notifications'].includes(commerce.notificationsReturnTo||'')?commerce.notificationsReturnTo!:'trips');}else if(route==='hotelier-share')go(hotelierShareReturn);else if(['hotelier','hotelier-offer'].includes(route))exitHotelier();else if(route==='hotelier-invite'){return;}else if(route==='price-watches')go('profile');else if(route==='traveler')go(travelerBack.current);else if(route==='travelers')go('profile');else go('trips');}
 const isResults=['results','results-map'].includes(route);
 const tabRoute=route==='wish-search'?(commerce.wishSearchReturnTo||'find'):route==='preferences'?'trips':route==='results'?'find':route;
 const isTab=route!=='results'&&tabs.some(t=>t[0]===tabRoute),isAuth=['phone','code','name'].includes(route);
 const loginByCall=<Button type="button" variant="secondary" className={chooseLoginMethod?'auth-method-call':'sms-fallback-call'}
  keepFocusOnTouch={!chooseLoginMethod} aria-haspopup="dialog" onClick={openCallSheet}>
  <Icon name="phone" size={20} inheritColor/>Войти по звонку
 </Button>;
 let body:ReactNode,footer:ReactNode=null;
 if(route==='wish-search'&&user){body=<TextSearchContent draft={preference} onChange={updatePreference} commerce={commerce} owner={user.phone} setCommerce={setCommerce} onOpen={openHotel}/>;
 }else if(route==='preferences'&&user){body=<PreferenceContent draft={preference} onChange={updatePreference} commerce={commerce} owner={user.phone} setCommerce={setCommerce} onOpen={openHotel}/>;
 }else if(route==='terms'){body=<TermsPage initialDocument={termsDocument}/>;
 }else if(route==='welcome'||route==='hotelier-pilot'){body=null;
 }else if(route==='booking-flow'){body=null;
 }else if(route==='results'||route==='results-map'){body=<DiscoveryResults setCommerce={setCommerce} commerce={commerce} owner={user?.phone||null} onOpen={openHotel} onEdit={field=>field==='resort'?editResultsSearch():openSheet(field)} onMap={expandMap} searchHeader={isDesktop?<ResultsHeader commerce={commerce} setCommerce={setCommerce} owner={user?.phone||null} onBack={()=>go('find')} onEdit={editResultsSearch} onField={openSheet} onSearch={search}/>:undefined}/>;
 }else if(route==='booking-record'||route.startsWith('trip-')){body=currentBooking?null:<Empty icon="nav-trips" title={editorialText("РШ-355", "Поездка не найдена", "Не нашли поездку. Проверьте правильность введённых данных")} action={<Button onClick={()=>go('trips')}>{editorialText("РШ-357", "К поездкам", "Мои поездки")}</Button>}>{editorialText("РШ-356", "Откройте поездку из своего профиля.", "Откройте поездку из своего профиля")}</Empty>;
 }else if(route==='phone'){
  const terms=<p className="terms">Продолжая, вы принимаете <a href="#terms" onPointerDown={e=>e.preventDefault()} onClick={e=>{e.preventDefault();termsReturn.current='phone';setTermsDocument('agreement');go('terms');}}>условия</a> сервиса</p>;
  body=<form className={'auth-content auth-step'+(chooseLoginMethod?' auth-method-choice':'')} onSubmit={e=>{e.preventDefault();send();}} id="phone-form">
   <h1>{state.hotelierOnboarding?editorialText('ОТ-013',<>У каждой поездки<br/>свой характер</>,'Вход в «Ключи»'):<>У каждой поездки<br/>свой характер</>}</h1>
   <div className="login-art-source" role="img" aria-label="Карточка отеля у моря на орбите" dangerouslySetInnerHTML={{__html:loginArt}}/>
   <p className="auth-caption">{state.hotelierOnboarding&&state.returnTo==='hotelier'?editorialText('ОТ-014','Подберём отель под ваши планы','После входа подтвердите статус отельера, чтобы открыть Friendly Rate.'):entryEditorialText("ДОП-008", "Подберём отель под ваши планы", "Подберём, где остановиться")}</p>
   <PhoneField label={entryEditorialText('ДОП-009','Номер телефона','Телефон')} value={phone} onValueChange={value=>{setPhone(value);setError('');}} error={error}/>
   {chooseLoginMethod&&<div className="auth-method-actions">
    <Button type="submit" keepFocusOnTouch={false}><Icon name="chat" size={20} inheritColor/>Получить код по СМС</Button>
    {loginByCall}
    {terms}
   </div>}
  </form>;
  if(!chooseLoginMethod)footer=<><Button type="submit" form="phone-form">Получить код</Button>{terms}</>;
 }else if(route==='code'&&callConfirmed){
  body=<section className="auth-content auth-step auth-call-status" role="status">
   <span className="auth-call-success-icon" aria-hidden="true"><Icon name="check" size={28} inheritColor/></span>
   <h1>Номер подтверждён</h1>
   <p>Продолжаем вход…</p>
  </section>;
 }else if(route==='code'&&pendingCall){
  body=<section className="auth-content auth-step auth-call-status auth-call-status--pending">
   <h1>{callSeconds?'Ждём звонок':'Время ожидания истекло'}</h1>
   <div className="auth-call-guide">
    <LoginCallNumbers caller={pendingCall.phone}/>
    <p>{callSeconds>0?'Продолжим вход, когда звонок поступит.':state.request?'Можно позвонить ещё раз или вернуться к СМС.':'Можно позвонить ещё раз или получить код по СМС.'}</p>
   </div>
   {callSeconds>0&&
    <div className="auth-call-deadline"><span>Осталось времени</span><strong role="timer" aria-label="Осталось времени">{Math.floor(callSeconds/60)}:{String(callSeconds%60).padStart(2,'0')}</strong></div>
   }
   {error&&callSeconds>0&&<p className="field-error" role="alert">{error}</p>}
   <div className="auth-call-actions">
    {callSeconds===0&&<Button onClick={startCall}>Позвонить ещё раз</Button>}
    <Button variant="ghost" onClick={returnToSms}>{state.request?'Вернуться к СМС':'Получить код по СМС'}</Button>
   </div>
  </section>;
 }else if(route==='code'){
  const wait=Math.max(0,Math.ceil(((state.request?.resendAt||0)-now)/1000));
  const resent=!codeExpired&&!!state.request&&state.request.issuedAt===lastResendAt;
  const edited=isEntryEdited();
  body=<form key="code" className="auth-content auth-step" onSubmit={e=>e.preventDefault()} id="code-form">
   <h1>Введите код</h1>
   {state.request&&<div className="sms-code-recipient">
    <p>Отправили СМС на номер</p>
    <div><strong>{displayPhone(state.request.phone)}</strong><button type="button" className="text-action" aria-label="Изменить номер" onClick={back}>{edited?'Изменить':'Изменить номер'}</button></div>
   </div>}
   <SmsCodeField inputRef={codeInput} label={edited?'Введите 6 цифр из СМС':'Код из СМС'} value={code} success={codeAccepted} expired={codeExpired} onChange={value=>{setCode(value);setError('');}} error={codeExpired?'Срок действия кода истёк':error}/>
   {!codeAccepted&&<div className="sms-code-resend">
    <div role="status" aria-atomic="true">
     {resent&&<p className="sms-code-resent">Новый код отправлен</p>}
     {!wait&&!codeExpired&&state.request&&<span className="sms-code-availability">Можно запросить СМС снова или войти по звонку</span>}
    </div>
    {wait>0&&<p className="sms-code-wait">{edited?'Повторная отправка через':'Отправить код снова через'} <strong>0:{String(wait).padStart(2,'0')}</strong></p>}
    {(!wait||chooseLoginMethod)&&<div className="sms-code-actions">
     {!wait&&<button ref={resendAction} type="button" className="text-action" onClick={resendCode}>{codeExpired?'Запросить новый код':'Отправить код снова'}</button>}
     <div className="sms-code-call-option">{loginByCall}</div>
    </div>}
   </div>}
  </form>;
  footer=null;
 }else if(route==='name'){
  body=<form key="name" className="auth-content auth-step" id="name-form" onSubmit={e=>{e.preventDefault();finishName();}}><h1>Как вас зовут?</h1><Field label="Ваше имя" autoComplete="given-name" value={name} placeholder="Имя" onChange={e=>{setName(e.target.value);setError('');}} error={error}/><div className="soft-note"><Icon name="secure"/><span>{entryEditorialText("ДОП-014", "Сохраним данные для следующих поездок", "Сохраним для будущих поездок")}</span></div></form>;
  footer=<><Button form="name-form" type="submit">Продолжить</Button></>;
 }else if(route==='trips'){
  body=<>{!hasTrips&&<h1>Поездки</h1>}{user&&<HotelierBanner commerce={commerce} owner={user.phone} onOpen={()=>openHotelier('trips')} onDismiss={()=>setCommerce(s=>({...s,hotelierBannerDismissed:{...s.hotelierBannerDismissed,[user.phone]:bannerStamp(s,user.phone)}}))}/>}{user&&hasTrips?<UpcomingTrip setCommerce={setCommerce} failNext={failNext} onPaymentAttempt={()=>setFailNext(false)} onNearby={(id,placeId,mapOpen=false)=>{setNearbyPlaceId(placeId);setNearbyMapOpen(mapOpen);openTripAction(id,'nearby');}} onReview={openReview} openedDoorId={door.openedId} openingDoorId={door.pendingId} commerce={commerce} owner={user.phone} name={user.name} onSelect={id=>setCommerce(s=>({...s,selectedBooking:id}))} onDetails={openBooking} onAction={openTripAction}/>:<><EmptyTrip commerce={commerce} setCommerce={setCommerce} owner={user?.phone} onSearch={()=>go('find')} onLogin={()=>login('trips')} onAdded={()=>setToast('Бронь добавлена')} onAddBooking={isDesktop?openAddBooking:undefined}/></>}{user&&!hasTrips&&<BenefitsBanner onOpen={()=>go('rewards')}/>}<TripHistoryEntry onOpen={()=>{setCommerce(s=>({...s,historyReturnTo:'trips'}));go('profile-history');}}/></>;
 }else if(route==='find'){
  body=<FindPage commerce={commerce} owner={user?.phone||null} setCommerce={setCommerce} onEdit={openSheet} onSearch={search} onOpen={openHotel} onSwipe={()=>go('swipe')} onCollection={openCollection} onOpenPlans={openFindPlans}/>;
 }else if((route==='chats'||route==='chat-new')&&user){
  body=<ChatList key={user.phone+route} commerce={commerce} setCommerce={setCommerce} owner={user.phone} newChat={route==='chat-new'} onOpen={openChat} onAssistant={()=>go('ai-assistant')}/>;
 }else if(route.startsWith('hotel-chat/')){
  body=<Empty icon="nav-chats" title="Диалог недоступен" action={<Button onClick={()=>go('chats')}>К чатам</Button>}>Выберите отель из списка.</Empty>;
 }else if((route==='rewards'||isRewardsRoute(route))&&user){
  const openProgramHotel=(id:string)=>{try{const h=catalog.hotels.find(h=>h.id===id)!;const next=startDraft({...commerce,search:{...commerce.search,city:h.city},searchFilters:[],searchDistrict:undefined,collection:undefined,priceRangeMinor:undefined,maxNightly:undefined,minRating:undefined},id,crypto.randomUUID(),user.phone);next.draft!.returnTo=`loyalty-program/${id}`;setCommerce(next);go('booking-flow');}catch(e){setToast((e as Error).message);}};
  body=<RewardsContent key={route} route={route} commerce={commerce} setCommerce={setCommerce} owner={user.phone} onNavigate={go} onToast={setToast} onHotelier={()=>openHotelier('rewards')} onInvite={()=>{setHotelierShareReturn('rewards');go('hotelier-share');}} onHotel={openProgramHotel}/>;
  if(!november&&!isDesktop&&route.startsWith('loyalty-program/'))footer=<HotelProgramAction commerce={commerce} owner={user.phone} hotelId={route.split('/')[1]} onBook={openProgramHotel} onConnect={id=>go('loyalty-connect/'+id)}/>;
 }else if(route==='notifications'&&user){
  body=<NotificationCenter key={commerce.notificationHotelId||'all'} hotelId={commerce.notificationHotelId} commerce={commerce} owner={user.phone} onOpen={openNotification}/>;
 }else if(route==='price-watches'){
  const watchOwner=user?.phone||'guest';
  body=<PriceWatches initialEditKey={watchEditKey} previewChange={watchPricePreview} onExitPreview={()=>setWatchPricePreview(null)} commerce={commerce} setCommerce={setCommerce} owner={watchOwner} onSearch={()=>go('find')} onOpen={key=>{try{setCommerce(startWatchBooking(commerce,watchOwner,key,crypto.randomUUID()));go('booking-flow');}catch(e){setToast((e as Error).message);}}}/>;
 }else if(route==='hotelier-invite'){
  body=<HotelierInvitation onAccept={()=>acceptHotelierInvite()} onSkip={()=>acceptHotelierInvite(true)}/>;
 }else if(route==='hotelier'&&user){
  body=<HotelierFlow key={user.phone} commerce={commerce} setCommerce={setCommerce} owner={user.phone} memoryOnly={bookingMemory} inlinePortal={!!catalogueScene} onDone={exitHotelier}/>;
 }else if(route==='hotelier-share'&&user){
  body=<HotelierSharePage name={user.name} approved={commerce.accounts[user.phone]?.hotelierStatus==='approved'} hotel={commerce.hotelierVerifications?.[user.phone]?.hotelName||'Отель'}/>;
 }else if(isHistoryRoute(route)&&user){
  body=<ProfileHistory key={user.phone+route} commerce={commerce} setCommerce={setCommerce} owner={user.phone} route={route} onNavigate={go} onToast={setToast} onBooking={(id,mode)=>{openBooking(id,mode==='edit');if(mode==='documents')setRecordDocuments(true);}} onHotel={id=>{try{const h=catalog.hotels.find(h=>h.id===id)!;const next=startDraft({...commerce,search:{...commerce.search,city:h.city},searchFilters:[],searchDistrict:undefined,collection:undefined,priceRangeMinor:undefined,maxNightly:undefined,minRating:undefined},id,crypto.randomUUID(),user.phone);next.draft!.returnTo=route as 'profile-history'|`profile-trip/${string}`;setCommerce(next);go('booking-flow');}catch(e){setToast((e as Error).message);go('find');}}}/>;
 }else if(isSupportRoute(route)&&user){
  body=<SupportPage key={user.phone+route} setState={setState} user={user} route={route} onNavigate={go}/>;
 }else if(isSettingsRoute(route)&&user){
  body=<ProfileSettingsPage onLock={()=>{keyboard.hide();setAccessLocked(true);}} onRecovery={recoverAccess} biometricOutcome={biometricOutcome} key={user.phone+route} state={state} setState={setState} user={user} route={route} onNavigate={go} onHistory={()=>{setCommerce(s=>({...s,notificationsReturnTo:'profile-notifications',notificationHotelId:undefined,notificationChatBookingId:undefined}));go('notifications');}} onToast={setToast}/>;
 }else if(route==='profile'){
  body=user?<ProfilePage user={user} commerce={commerce} onEdit={()=>editTraveler(user.travelers.find(t=>t.primary),'profile')} onPhotoChange={photo=>{const next={...state,users:{...state.users,[user.phone]:{...user,photo}}};if(!catalogueScene)localStorage.setItem(STORAGE_KEY,JSON.stringify(next));setState(next);setToast(photo?'Фото сохранено':'Фото удалено');}} onBenefits={()=>go('rewards')} onHotelier={()=>openHotelier('profile')} onGuests={()=>go('travelers')} onStyle={()=>go('profile-style')} onNotifications={()=>go('profile-notifications')} onSecurity={()=>go('profile-security')} onData={()=>go('profile-data')} onHistory={()=>{setCommerce(s=>({...s,historyReturnTo:'profile'}));go('profile-history');}} onHelp={()=>{setCommerce(s=>({...s,helpReturnTo:'profile'}));go('help');}} onWatches={()=>go('price-watches')} onInvite={()=>{setHotelierShareReturn('profile');go('hotelier-share');}} onLanguage={language=>setState(s=>({...s,users:{...s.users,[user.phone]:{...s.users[user.phone],language}}}))} onSupport={()=>go('support-new')} onAbout={()=>openSheet('about')} onLogout={()=>openSheet('logout')}/>:<Empty icon="nav-profile" title="Ваш профиль" action={<Button onClick={()=>login('profile')}>Войти по телефону</Button>}>Сохраняйте данные гостей и возвращайтесь к своим поездкам.</Empty>;
 }else if(route==='travelers'){
  body=<><div className="traveler-list-info" role="note"><Icon name="info" size={20} inheritColor/><p>{selectPrototypeText(copy,'Добавьте тех, с кем часто путешествуете. Выберите гостя из списка при бронировании — имя и фамилия подставятся.','Добавьте данные тех, с кем часто ездите — подставим при бронировании')}</p></div>{companions.length>0&&<div className="k-card">{companions.map(t=><Row key={t.id} icon="guests" title={[t.surname,t.name].filter(Boolean).join(' ')} onClick={()=>{travelerBack.current='travelers';setSelected(t.id);go('traveler');}}/>)}</div>}{!isDesktop&&<Button onClick={()=>editTraveler()}>{addTravelerLabel}</Button>}</>;
 }else if(route==='traveler'){
  body=currentTraveler?<><div className="k-card details">{[['Фамилия',currentTraveler.surname],['Имя',currentTraveler.name],['Отчество',currentTraveler.patronymic],['Дата рождения',displayBirthDate(currentTraveler.birthDate)],['Гражданство',currentTraveler.citizenship],['Телефон',currentTraveler.phone],['Почта',currentTraveler.email]].map(([label,value])=><div key={label}><small>{label}</small><p>{value||'Не указано'}</p></div>)}</div>{!isDesktop&&<div className="traveler-actions"><Button onClick={()=>editTraveler(currentTraveler)}>{editTravelerLabel}</Button>{travelerDeleteLink}</div>}</>:<Empty icon="guests" title={novemberEditorialText("Т-3336", "Путешественник не найден", "Не нашли гостя")} action={<Button onClick={()=>go('profile')}>В профиль</Button>}>Вернитесь к списку гостей.</Empty>;
 }else if(route==='edit'){
  body=<form noValidate className="traveler-form" id="traveler-form" onSubmit={e=>{e.preventDefault();save();}}><TravelerFields draft={draft} errors={formErrors} companion={editingCompanion} onChange={(key,value)=>{setDraft(d=>({...d,[key]:value}));setDirty(true);setFormErrors(v=>({...v,[key]:''}));}}/></form>;
  footer=<Button form="traveler-form" type="submit">Сохранить</Button>;
 }else{
  body=<><h1>UI kit</h1><p className="muted">Компоненты, которые использует приложение</p><CurrentFoundations/><h2 className="section-title">Кнопки</h2><DialogActions><Button onClick={()=>setToast('Действие выполнено')}>Основное действие</Button><Button variant="secondary" onClick={()=>openSheet('kit')}>Открыть шторку</Button><Button disabled>Недоступно</Button><Button busy>Загрузка</Button></DialogActions><h2 className="section-title">Поля</h2><PhoneField value={kitText} onValueChange={setKitText}/><Field label="Ошибка" value="" onChange={()=>{}} error="Проверьте номер телефона"/><Field label="Недоступное поле" value="Анна" disabled/><h2 className="section-title">Выбор</h2><Switch checked={kitSwitch} onChange={setKitSwitch}>Списать баллы</Switch><h2 className="section-title">Обратная связь</h2><div className="badges"><StatusBadge tone="success" icon="check">Добавлено</StatusBadge><StatusBadge tone="success" icon="check">Оплачено</StatusBadge><StatusBadge tone="warning" icon="pending">К оплате</StatusBadge><StatusBadge tone="info">Оплата в отеле</StatusBadge><StatusBadge tone="warning" icon="pending">Ждёт ответа</StatusBadge><StatusBadge tone="success" icon="check">Заказано</StatusBadge><StatusBadge tone="success" icon="check">Выполнено</StatusBadge><StatusBadge icon="close">Отменено</StatusBadge><StatusBadge tone="error" icon="close">Отклонено</StatusBadge><StatusBadge tone="warning">Нужна проверка</StatusBadge></div><div className="skeleton" aria-label="Загрузка карточки"/><Empty icon="heart" title="Пока ничего нет" action={<Button variant="secondary" onClick={()=>setToast('Повтор выполнен')}>Попробовать снова</Button>}>Здесь появятся сохранённые отели.</Empty><CurrentComponents/></>;
 }
 const isHotelierEntry=['hotelier','hotelier-offer','hotelier-invite'].includes(route);
 const headerTrip=route.startsWith('profile-trip/')&&user?historyBooking(commerce,user.phone,route.split('/')[1]):undefined;
 const pageHeader=(isDesktop&&route==='profile')||['profile-history','hotelier-invite'].includes(route)?null:isHotelierEntry?<HotelierHeader confirmed={route==='hotelier'&&!!user&&commerce.accounts[user.phone]?.hotelierStatus==='approved'} onClose={route==='hotelier-invite'?undefined:back}/>:route==='notifications'&&user?<NotificationHeader hotelId={commerce.notificationHotelId} commerce={commerce} setCommerce={setCommerce} owner={user.phone} onBack={back}/>:['preferences','wish-search'].includes(route)?<PreferenceHeader draft={preference} onChange={updatePreference} textReturnLabel={commerce.wishSearchReturnTo==='chats'?'Назад к чатам':'Назад к поиску'} onClose={()=>go(route==='wish-search'?commerce.wishSearchReturnTo||'find':'trips')}/>:isResults?isDesktop?null:<ResultsHeader commerce={commerce} setCommerce={setCommerce} owner={user?.phone||null} onBack={()=>go('find')} onEdit={editResultsSearch} onField={openSheet} onSearch={()=>search()}/>:<header className={"app-header"+(headerTrip?" trip-details-header":"")}>{isTab?<>{!november&&noticeLanding===route?<IconButton name="back" label="Назад к уведомлениям" onClick={()=>{setNoticeLanding('');go('notifications');}}/>:<Mark/>}<div className="header-actions"><div className="header-utilities"><IconButton name="favorite-outline" outline inheritColor label="Избранное" onClick={()=>{if(user)setCommerce(s=>favoriteNavigation(s,user.phone,{returnTo:route}));go('favorites');}}/>{!november&&<><i/><div className="notification-trigger"><IconButton name="bell" outline inheritColor label={user&&appNotices(commerce,user.phone).some(n=>!n.read)?"Уведомления, есть новые":"Уведомления"} onClick={()=>{setCommerce(s=>({...s,notificationsReturnTo:route,notificationHotelId:undefined,notificationChatBookingId:undefined}));go('notifications');}}/>{user&&appNotices(commerce,user.phone).some(n=>!n.read)&&<span className="notification-dot" aria-hidden="true"/>}</div></>}</div><button className="avatar" aria-label="Профиль" onClick={()=>go('profile')}>{user?.photo?<img className="profile-avatar-image" src={user.photo} alt=""/>:user?.name.slice(0,1)||<Icon name="nav-profile" size={20}/>}</button></div></>:<>{route==='phone'?<Mark/>:<><IconButton name="back" label="Назад" onClick={back}/><span className="header-title" role={travelerPageHeading?'heading':undefined} aria-level={travelerPageHeading?1:undefined}>{isAuth?'':isRewardsRoute(route)?rewardsTitle(route):route==='chat-new'?'Новый диалог':route.startsWith('hotel-chat/')?'Чат с отелем':isHistoryRoute(route)?(route==='profile-history'?'История поездок':'Детали поездки'):isSupportRoute(route)?supportTitle(route):route==='travelers'?travelersTitle:(route==='traveler'||editingCompanion)?companionDetailsTitle:settingsTitles[route]||titles[route]}</span>{isDesktop&&route==='travelers'&&<Button variant="secondary" className="desktop-header-action" onClick={()=>editTraveler()}><Icon name="plus" size={18} inheritColor/>{addTravelerLabel}</Button>}{isDesktop&&route==='traveler'&&currentTraveler&&<div className="traveler-actions desktop-traveler-actions"><Button variant="secondary" onClick={()=>editTraveler(currentTraveler)}><Icon name="edit" size={18} inheritColor/>{editTravelerLabel}</Button>{travelerDeleteLink}</div>}<span className="header-spacer"/>{headerTrip&&headerTrip.operation.status==='confirmed'&&headerTrip.stay?.status!=='checked_out'&&user&&<BookingConfirmationTools key={headerTrip.id} mode="share" booking={headerTrip} actor={user.phone} commerce={commerce} setCommerce={setCommerce}/>}</>}</>}</header>;
 const pageNotice=(memory||bookingMemory||offline)&&<div className="storage-banner" role="status">{offline?editorialText("РШ-351", "Нет подключения к сети. Сохранённые данные доступны.", "Нет интернета. Сохранённые данные доступны"):editorialText("РШ-352", "Данные хранятся только до закрытия страницы.", "Не храним данные после закрытия экрана")}</div>;
 const screenContent=<MobileScroll key={route==='wish-search'?route+'-'+preference.stage:isResults?'results':route==='trips'?['trips',demoBooking?.id,demoBooking?.stay?.status||'upcoming'].join(':'):route} className={'keys-scroll '+(isResults?'results-scroll':'')}>{pageHeader}{pageNotice}<main data-page-route={route} className={`keys-content ${isAuth?'auth-main':''} ${route==='welcome'?'onboard-main':''} ${isResults?'results-main':''}`} style={{minHeight:route==='hotelier-invite'?`calc(${insets.availableHeight}px - var(--device-safe-area-top,54px))`:(isHotelierEntry||route==='hotelier-share')?`calc(${insets.availableHeight}px - var(--device-safe-area-top,54px) - 58px)`:Math.max(0,insets.availableHeight-112),paddingBottom:route==='preferences'&&preference.stage!=='results'?260:footer?150:isTab?120:'var(--keys-content-bottom-padding, 32px)'}}>{body}{error&&['find','results','preferences','wish-search'].includes(route)&&<p className="field-error" role="alert">{error}</p>}</main></MobileScroll>;
 const sheetTitles:Record<string,string>={'dates':'Даты поездки','guests':'Кто едет','cancel-booking':'Отменить бронь?','key-info':'Ключ от номера',city:'Куда поедем?','search-empty':'Отели для вашей поездки',preferences:'Ваши пожелания',points:'Как работают баллы',friendly:'Friendly Rate',about:'О приложении',logout:'Выйти из профиля?',delete:selectPrototypeText(copy,'Удалить путешественника?','Удалить данные гостя?'),discard:'Сохранить изменения?','reset-services':'Сбросить все услуги?',reset:'Сбросить демонстрацию?',kit:'Пример шторки'};
 const callCanConnect=!!pendingCall&&callSeconds>0;
 const demoCallControls=route==='code'&&(state.request||pendingCall)&&<details className="demo-call-controls" open={callCanConnect}>
  <summary>Вход по звонку</summary>
  <small>Демо-номер для звонка: {demoLoginCallNumber}</small>
  {callCanConnect&&<button type="button" onClick={receiveDemoCall}>Имитировать дозвон</button>}
 </details>;
 const demoEntryControls=<>{accessLocked&&user?.demoDeviceAccess&&<button className="demo-return" onClick={()=>{entryRun.current++;setEntryBusy(false);setAccessLocked(false);setLaunchVisible(false);go(isDesktop?'find':'trips',true);}}>Вернуться в прототип</button>}<details className="demo-entry-controls"><summary>Вход и регистрация</summary><div className="demo-entry-options"><button onClick={()=>startEntryDemo('new')}>Новый гость</button><button onClick={()=>startEntryDemo('hotelier')}>Новый отельер</button><button onClick={()=>startEntryDemo('hotelier-pilot')}>Онбординг для отельера (Эд, Юра)</button><button onClick={()=>startEntryDemo('returning')}>Вход отельера</button><button onClick={()=>startEntryDemo('returning-guest')}>Вход гостя</button><button disabled={entryBusy} onClick={()=>void startDeviceEntry('pin')}>По PIN-коду</button><button disabled={entryBusy} onClick={()=>void startDeviceEntry('biometric')}>По биометрии</button></div><small>СМС: 123456 · PIN: 1234</small><BiometricDemoControls value={biometricOutcome} onChange={setBiometricOutcome}/></details></>;
 if(launchVisible&&!(accessLocked&&user&&profileSettings(user).biometric))return <div className="keys-app"><LaunchSplash key={accessRun} preview={catalogueScene?.id==='launch'} onDone={()=>catalogueScene?.id==='launch'?setAccessRun(v=>v+1):setLaunchVisible(false)}/></div>;
 if(accessLocked&&user)return <DeviceUnlock key={user.phone+accessRun} entryControls={demoEntryControls} state={state} setState={setState} user={user} outcome={biometricOutcome} onOutcome={setBiometricOutcome} onRecovery={recoverAccess} onUnlocked={()=>{if(catalogueScene?.device==='biometric')return;setLaunchVisible(false);setAccessLocked(false);}}/>;
 return <FavoriteSavingProvider key={user?.phone||'guest'} owner={user?.phone||'guest'} commerce={commerce} setCommerce={setCommerce} onToast={(message,action)=>{setToast(message);setToastAction(action?{message,...action}:null);}} search={route==='ai-assistant'&&user?finderLibrary(commerce,user.phone).chats.find(c=>c.id===finderLibrary(commerce,user.phone).activeId)?.trip.search:['preferences','wish-search'].includes(route)?preference.search:route==='booking-flow'?commerce.draft?.search:commerce.search}>{user&&<><ChatReplies commerce={commerce} setCommerce={setCommerce} actor={user.phone}/><SupportReplies user={user} setState={setState}/></>}<div ref={appRef} data-route={route} className={`keys-app ${isDesktop?'desktop-app':''} ${isAuth?'auth-screen':''} ${isHotelierEntry?'hotelier-entry':''} ${route==='hotelier-invite'?'hotelier-invite-screen':''} ${keyboard.visible?'keyboard-open':''}`}>
  {isDesktop&&<DesktopNavigation route={route} onAddBooking={missingBooking&&!isAuth?openAddBooking:undefined} name={user?.name} photo={user?.photo} points={user?commerce.payment.balances['keys:'+user.phone]||0:0} unread={!!user&&appNotices(commerce,user.phone).some(n=>!n.read)} onNavigate={target=>{if(target==='notifications')setCommerce(s=>({...s,notificationHotelId:undefined,notificationChatBookingId:undefined,notificationsReturnTo:route}));if(target==='profile-history')setCommerce(s=>({...s,historyReturnTo:'profile'}));if(target==='help')setCommerce(s=>({...s,helpReturnTo:'profile'}));if(target==='hotelier-share')setHotelierShareReturn('profile');go(target);}} onLogin={()=>login(route)} onLogout={()=>openSheet('logout')}/>}
  {isDesktop&&user&&(route==='trip-chat'||route.startsWith('hotel-chat/'))&&<aside className="desktop-chat-sidebar" aria-label="Все диалоги"><ChatList commerce={commerce} setCommerce={setCommerce} owner={user.phone} onOpen={openChat} onAssistant={()=>go('ai-assistant')}/></aside>}
  {route==='support-new'&&user?<SupportChat key={user.phone} user={user} setState={setState} onBack={back}/>:route==='ai-assistant'&&user?<HotelFinder key={user.phone} commerce={commerce} setCommerce={setCommerce} owner={user.phone} onBack={()=>go('chats')} onFavorites={()=>{setCommerce(s=>favoriteNavigation(s,user.phone,{returnTo:'ai-assistant'}));go('favorites');}} onHotel={(chatId,hotelId,trip,rooms,rateId)=>{const next=startFinderBooking(commerce,user.phone,chatId,hotelId,trip,crypto.randomUUID(),rateId);if(rooms&&!rateId)next.draft!.step='rooms';hotelReturn.current='ai-assistant';setCommerce(next);go('booking-flow');}}/>:route.startsWith('hotel-chat/')&&user&&catalog.hotels.some(h=>h.id===route.split('/')[1])?<TripChat key={user.phone+route} hotelId={route.split('/')[1]} commerce={commerce} setCommerce={setCommerce} actor={user.phone} onBack={back} onNavigate={target=>{const id=route.split('/')[1];if(target==='notifications'){setCommerce(s=>({...s,notificationsReturnTo:route,notificationHotelId:id,notificationChatBookingId:undefined}));go('notifications');}else if(target==='chat-open-hotel'){try{const h=catalog.hotels.find(h=>h.id===id)!;const next=startDraft({...commerce,search:{...commerce.search,city:h.city},searchFilters:[],searchDistrict:undefined,collection:undefined,priceRangeMinor:undefined,maxNightly:undefined,minRating:undefined},id,crypto.randomUUID(),user.phone);next.draft!.returnTo=`hotel-chat/${id}`;setCommerce(next);go('booking-flow');}catch(e){setToast((e as Error).message);}}}}/>:(['favorites','favorite-list','favorite-map'].includes(route))&&user?<FavoritesScreen key={user.phone} commerce={commerce} setCommerce={setCommerce} owner={user.phone} favoriteOffersEnabled={profileSettings(user).favoriteOffers} onFavoriteOffersChange={enabled=>setState(updateSettings(state,user.phone,{favoriteOffers:enabled}))} detail={route!=='favorites'} mapOpen={route==='favorite-map'} onMap={()=>go('favorite-map')} onMapClose={()=>go('favorite-list',true)} onBack={()=>go(route==='favorite-list'?'favorites':favoriteLibrary(commerce,user.phone).returnTo)} onList={id=>{setCommerce(s=>favoriteNavigation(s,user.phone,{selectedId:id}));go('favorite-list');}} onOpen={id=>{try{const next=startFavoriteBooking(commerce,user.phone,route==='favorites'?favoriteLibrary(commerce,user.phone).assignment[id]:favoriteLibrary(commerce,user.phone).selectedId,id,crypto.randomUUID());if(route==='favorite-map')next.draft!.returnTo='favorite-map';if(route==='favorites')next.draft!.returnTo='favorites';setCommerce(next);go('booking-flow');}catch(e){setToast((e as Error).message);}}} onSearch={()=>go('find')}/>:route==='trip-review'&&currentBooking&&user?<StayReviewFlow initialRating={reviewRating} key={currentBooking.id+user.phone} booking={currentBooking} commerce={commerce} actor={user.phone} setCommerce={setCommerce} memoryOnly={bookingMemory} onBack={()=>go(reviewReturn.current)}/>:route==='trip-problem'&&currentBooking&&user?<StayProblems key={currentBooking.id+user.phone} booking={currentBooking} commerce={commerce} actor={user.phone} setCommerce={setCommerce} memoryOnly={bookingMemory} onBack={()=>go('trips')}/>:route==='shared-booking'&&user?<SharedBookingPage commerce={commerce} setCommerce={setCommerce} actor={user.phone} onClose={()=>go('trips')} onAccepted={()=>go('trips')}/>:route==='trip-bill'&&currentBooking?.stay?<StayBill booking={currentBooking} commerce={commerce} setCommerce={setCommerce} onBack={()=>go('booking-record')} onOrder={openServiceOrder} failNext={failNext} onPaymentAttempt={()=>setFailNext(false)}/>:route==='search-params'?<ResultsSearch commerce={commerce} value={commerce.search} onClose={()=>go(searchReturn.current==='results-map'?'results-map':'results',true)} onApply={submitSearch}/>:route.startsWith('trip-')&&currentBooking?<TripPreparation onToast={setToast} actor={user?.phone} initialPlaceId={nearbyPlaceId} initialMapOpen={nearbyMapOpen} key={currentBooking.id+route} booking={currentBooking} commerce={commerce} setCommerce={setCommerce} onOrder={openServiceOrder} initial={route==='trip-breakfast'?'services':route.slice(5) as TripAction} breakfastMode={breakfastMode} onBack={()=>{setNearbyMapOpen(false);setNearbyPlaceId(undefined);go(tripReturn.current.pop()||'trips');}} onEarly={()=>setEarlyOpen(true)} onNavigate={target=>{if(target==='notifications'){notificationChatReturn.current=[...tripReturn.current];setCommerce(s=>({...s,notificationsReturnTo:'trip-chat',notificationHotelId:currentBooking.draft.hotelId,notificationChatBookingId:currentBooking.id}));}if(target.startsWith('trip-')&&target!==route&&!(target==='trip-breakfast'||target==='trip-breakfast-room'))tripReturn.current.push(route);go(target);}}/>:route==='profile-style'&&user?<ProfileStyle key={user.phone} commerce={commerce} setCommerce={setCommerce} owner={user.phone} onClose={()=>go('profile')}/>:route==='swipe'?<SwipeHotels onFavorites={id=>{if(user)setCommerce(s=>favoriteNavigation(s,user.phone,{selectedId:id,returnTo:'swipe'}));go('favorite-list');}} commerce={commerce} setCommerce={setCommerce} owner={user?.phone||null} onOpen={openHotel} onClose={()=>go('find')}/>:route==='destination'?<DestinationSearch commerce={commerce} onSelect={selectDestination} onCancel={()=>go(searchReturn.current)}/>:route==='search-dates'?<SearchDateFlow value={commerce.search} onSave={search=>{setCommerce(s=>({...s,search}));go(searchReturn.current);}} onClose={()=>go(searchReturn.current)}/>:route==='booking-record'&&currentBooking?<BookingRecord onToast={setToast} initialDocuments={recordDocuments} initialEdit={editBooking} key={'booking-record-'+currentBooking.id} booking={currentBooking} commerce={commerce} setCommerce={setCommerce} onBack={()=>go(recordReturn.current)} onSearch={()=>go('find')} failNext={failNext} onPaymentAttempt={()=>setFailNext(false)}/>:route==='booking-flow'?<BookingFlow onToast={setToast} summaryExample={summaryExample} onSaveCompanion={rememberBookingCompanion} onPushWatchSaved={key=>{
   const message='Следим за ценой';
   setToast(message);
   setToastAction({message,label:'Изменить',onClick:()=>{setToast('');setToastAction(null);setWatchPricePreview(null);setWatchEditKey(key);go('price-watches');}});
  }} commerce={commerce} setCommerce={setCommerce} user={user} onClose={()=>{if(user&&['favorite-list','favorite-map'].includes(commerce.draft?.returnTo||''))setCommerce(s=>favoriteNavigation(s,user.phone,{selectedId:s.draft?.favoriteListId||'inbox'}));go(commerce.draft?.returnTo||hotelReturn.current,true);}} onNavigate={go} onLogin={()=>login('booking-flow')} onTrip={id=>{setCommerce(s=>({...s,selectedBooking:id}));go('trips');}} failNext={failNext} onPaymentAttempt={()=>setFailNext(false)}/>:route==='hotelier-pilot'?<HotelierPilot key={onboardingRun} initialStep={state.hotelierOnboarding?3:Number(catalogueScene?.pilotStep||0)} onStart={()=>acceptHotelierInvite()}/>:route==='welcome'?<Onboarding key={onboardingRun} registered={!!state.hotelierTourTarget} onStart={()=>finishWelcome('find')} onLogin={()=>login('trips')}/>:<div className="standard-page" inert={route==='results-map'} aria-hidden={route==='results-map'}>

  {isTab?<TabContent route={['preferences','wish-search'].includes(route)?route+'-'+preference.stage+'-'+preference.topic:route}>{screenContent}</TabContent>:screenContent}
  {route==='preferences'&&user&&!insets.isKeyboardVisible&&<PreferenceFooter draft={preference} onChange={updatePreference} commerce={commerce} owner={user.phone}/>}
  {footer&&<footer className="app-footer" style={{bottom:insets.bottomInset}}>{footer}</footer>}
  {isTab&&!sheet&&!hotelierInfo&&!insets.isKeyboardVisible&&<nav className="bottom-navigation" aria-label="Главные разделы" style={{bottom:insets.bottomInset+18,'--active-tab':tabs.findIndex(t=>t[0]===tabRoute)} as CSSProperties}><span className="nav-active-pill" aria-hidden="true"/>{tabs.map(([id,label,icon])=><button key={id} aria-current={tabRoute===id?'page':undefined} className={tabRoute===id?'active':''} onClick={()=>selectTab(id)}><span className="nav-icon" aria-hidden="true" style={{maskImage:`url(${iconAsset(icon)})`}}/><span>{label}</span></button>)}</nav>}
  </div>}
  {!november&&route==='find'&&styleSearch&&(user?.phone||'guest')===styleSearch.owner&&<GuestStyleEditor
   themes={commerce.swipePreferences?.[styleSearch.owner]?.themes||[]}
   onSave={finishSearchStyle} onClose={()=>finishSearchStyle()}
   backLabel={styleSearch.fromBanner?'Назад к поиску':'Пропустить настройку стиля'}
  />}
  {isDesktop&&user&&<AddBookingSheet commerce={commerce} setCommerce={setCommerce} owner={user.phone} open={addingBooking} onClose={()=>setAddingBooking(false)} onAdded={()=>{if(route!=='trips')go('trips');setToast('Бронь добавлена');}}/>}
  <BottomSheet open={callSheetOpen&&!!callSheetPhone&&!codeAccepted} title="Вход по звонку" snap={.62} onOpenChange={setCallSheetOpen}>
   {callSheetPhone&&<div className="sheet-body auth-call-sheet">
    <LoginCallNumbers caller={callSheetPhone}/>
    <p>Вход подтвердится автоматически.</p>
    <DialogActions>
     <Button onClick={startCall}><Icon name="phone" size={20} inheritColor/>Позвонить</Button>
     <Button variant="ghost" onClick={()=>setCallSheetOpen(false)}>{route==='phone'?'Вернуться к выбору':'Вернуться к СМС'}</Button>
    </DialogActions>
   </div>}
  </BottomSheet>
  {user&&<HotelierInfoSheet open={hotelierInfo&&commerce.accounts[user.phone]?.hotelierStatus==='approved'} onClose={()=>setHotelierInfo(false)} onHotels={()=>{setHotelierInfo(false);openCollection('friendly');}} inviter={commerce.hotelierInviters?.[user.phone]}/>}
  {currentBooking&&user&&<BookingShareSheet booking={currentBooking} open={shareOpen} onClose={()=>setShareOpen(false)} commerce={commerce} setCommerce={setCommerce} actor={user.phone}/>}
  {currentBooking&&<StayWifiSheet booking={currentBooking} open={wifiOpen} onClose={()=>setWifiOpen(false)}/>}
  {currentBooking&&(breakfastOpen||route==='trip-breakfast'&&!serviceOrderId)&&<BreakfastFlow key={'desktop-breakfast-'+currentBooking.id+breakfastMode} initialMode={breakfastMode} booking={currentBooking} commerce={commerce} setCommerce={setCommerce} onBack={()=>{setBreakfastOpen(false);if(route==='trip-breakfast')go('trip-services',true);}} onDone={()=>setBreakfastOpen(false)} onAdded={()=>{setBreakfastOpen(false);if(route==='trip-breakfast')go('trip-services',true);setToast('Услуга добавлена');}} onOrder={(id,payNow)=>{setBreakfastOpen(false);if(route==='trip-breakfast')go('trip-services',true);openServiceOrder(id,payNow);}}/>}
  {desktopReviewOpen&&currentBooking&&user&&<BottomSheet open onOpenChange={open=>{if(!open)go(reviewReturn.current,true);}} title="Отзыв"><StayReviewFlow initialRating={reviewRating} key={currentBooking.id+user.phone} booking={currentBooking} commerce={commerce} actor={user.phone} setCommerce={setCommerce} memoryOnly={bookingMemory} onBack={()=>go(reviewReturn.current,true)}/></BottomSheet>}
  {currentBooking&&<ServiceOrderSheet onCancelled={()=>{setServiceOrderId(null);setServicePayNow(false);setToast('Услуга отменена');if(route==='trip-breakfast')go('trip-services',true);}} key={'service-order-'+currentBooking.id} id={serviceOrderId} onOrder={id=>openServiceOrder(id)} payNow={servicePayNow} onClose={()=>{setServiceOrderId(null);if(route==='trip-breakfast')go('trip-services',true);}} onDone={()=>{const breakfast=currentBooking.serviceRequests?.find(r=>r.id===serviceOrderId||r.groupId===serviceOrderId)?.kind==='breakfast';setServiceOrderId(null);if(route==='trip-breakfast')go('trip-services',true);else if(breakfast&&servicePayNow&&route==='trip-breakfast'){tripReturn.current=['trips'];go('trips',true);}}} booking={currentBooking} commerce={commerce} setCommerce={setCommerce} failNext={failNext} onPaymentAttempt={()=>setFailNext(false)}/>}
  {currentBooking&&<EarlyArrival onAdded={()=>{setEarlyOpen(false);setToast('Услуга добавлена');}} kind={timeServiceKind} key={'early-arrival-'+currentBooking.id} onOrder={id=>{setEarlyOpen(false);openServiceOrder(id);}} open={earlyOpen} onClose={()=>setEarlyOpen(false)} booking={currentBooking} commerce={commerce} setCommerce={setCommerce}/>}
  {!november&&<NotificationPush notice={pushPreview} onClose={()=>setPushPreview(null)} onOpen={n=>openNotification(n.id,n)}/>}
  <ExpandingMap open={route==='results-map'} origin={mapOrigin} onClose={()=>go('results')}><ExpandedResultsMap commerce={commerce} setCommerce={setCommerce} owner={user?.phone||null} selected={mapHotel} onSelect={setMapHotel} onOpen={openHotel} onClose={()=>go('results')} onEdit={editResultsSearch}/></ExpandingMap>
  <Toast message={toast} bottom={insets.bottomInset+90} action={toastAction?.message===toast?toastAction:undefined}/>
  <BottomSheet open={!!door.failure&&currentBooking?.id===door.failure.bookingId} onOpenChange={v=>{if(!v)door.dismissFailure();}} title="Не удалось открыть дверь" snap={.65}><div className="sheet-body"><p role="alert">{door.failure?.message}</p><DialogActions><Button onClick={()=>{if(currentBooking){door.dismissFailure();openTripAction(currentBooking.id,'key');}}}>Попробовать снова</Button><Button variant="secondary" onClick={()=>{if(currentBooking){door.dismissFailure();openTripAction(currentBooking.id,'guide');}}}>{tripEditorialText("ПР-223", "Помощь со входом", "Проблема со входом")}</Button>{currentBooking&&hotelPhone(currentBooking.draft.hotelId)&&<a className="k-button secondary" href={'tel:'+hotelPhone(currentBooking.draft.hotelId)}><Icon name="phone" size={18} inheritColor/>{tripEditorialText("ПР-224", "Позвонить в отель", "Позвонить")}</a>}<Button dismissOnly variant="ghost" onClick={door.dismissFailure}>Закрыть</Button></DialogActions></div></BottomSheet>
  <BottomSheet open={!!sheet&&(!!user||(isDesktop&&['city','dates','guests'].includes(sheet))||['reset','reset-services'].includes(sheet))} onOpenChange={open=>{if(!open)closeSheet();}} title={route==='find'&&['city','dates','guests'].includes(sheet||'')?'Поиск отеля':sheetTitles[sheet||'']||({favorites:'Избранное',notifications:'Уведомления'}[sheet||'' as 'favorites']||'Ключи')} snap={['city','dates','guests'].includes(sheet||'')?1:['preferences','about'].includes(sheet||'')?.85:.65}>
   <div className={'sheet-body'+(['city','dates','guests'].includes(sheet||'')?' search-sheet-body':'')}>
    {route==='find'&&['city','dates','guests'].includes(sheet||'')?<SearchJourney commerce={commerce} initialStep={sheet as 'city'|'dates'|'guests'} onClose={closeSheet} onApply={submitSearch}/>:sheet==='about'?<AboutApp onDocument={document=>{termsReturn.current='profile';setTermsDocument(document);closeSheet();go('terms');}} onHelp={()=>{closeSheet();setCommerce(s=>({...s,helpReturnTo:'profile'}));go('help');}}/>:sheet==='dates'?<DatePicker value={commerce.search} onSave={search=>{setCommerce(s=>({...s,search}));setError('');if(searchSequence.current){keyboard.hide();setSheet('guests');}else closeSheet();}}/>:sheet==='guests'?<GuestPicker showTripFeatures value={commerce.search} onSave={search=>{const hotelId=searchSequenceHotel.current;const next={...commerce,search};setCommerce(next);setError('');closeSheet();if(hotelId){hotelReturn.current='find';try{setCommerce(startDraft(rememberSearch(next,search),hotelId,crypto.randomUUID(),user?.phone));go('booking-flow');}catch(e){go('results');setError((e as Error).message);}}}}/>:sheet==='cancel-booking'&&currentBooking&&user?<CancellationPanel booking={currentBooking} onClose={closeSheet} onConfirm={()=>{setCommerce(cancelBooking(commerce,currentBooking.owner,currentBooking.id));closeSheet();setToast('Бронь отменена');}}/>:sheet==='city'?<DestinationSearch inSheet commerce={commerce} onSelect={selectDestination} onCancel={closeSheet}/>:sheet==='discard'?<><p>В форме есть несохранённые данные.</p><DialogActions><Button onClick={()=>{setSheet(null);save(pendingRoute||'traveler');setPendingRoute(null);}}>Сохранить</Button><Button variant="secondary" onClick={dismissChanges}>Не сохранять</Button><Button variant="ghost" onClick={closeSheet}>Продолжить редактирование</Button></DialogActions></>:sheet==='logout'?<><p>Данные гостей останутся на этом устройстве.</p><DialogActions><Button onClick={()=>{setState(s=>({...s,activePhone:null,request:null,pendingLoginCall:undefined,verifiedPhone:null,returnTo:'trips'}));closeSheet();go('phone',true);}}>Выйти</Button><Button variant="ghost" onClick={closeSheet}>Остаться</Button></DialogActions></>:sheet==='delete'?<><p>{selectPrototypeText(copy,'Это не изменит существующие брони.','Это не повлияет на уже оформленные бронирования')}</p><DialogActions><Button variant="danger" onClick={()=>{setState(deleteTraveler(state,selected));closeSheet();go(travelerBack.current);}}>Удалить</Button><Button variant="ghost" onClick={closeSheet}>{selectPrototypeText(copy,'Отмена','Отменить')}</Button></DialogActions></>:sheet==='reset-services'?<><p>Удалятся заказы услуг и их история во всех поездках. Брони, проживание и услуги, включённые при бронировании, сохранятся.</p><DialogActions><Button variant="danger" onClick={()=>{setCommerce(resetDemoServices);setServiceOrderId(null);setEarlyOpen(false);setServicePayNow(false);setFailNext(false);closeSheet();if(user)go('trips',true);setToast('Все заказы услуг сброшены');}}>Сбросить услуги</Button><Button variant="secondary" onClick={closeSheet}>Отмена</Button></DialogActions></>:sheet==='reset'?<><p>Будут удалены только локальные демонстрационные профили и настройки этого прототипа.</p><DialogActions><Button variant="danger" onClick={reset}>Сбросить</Button><Button variant="ghost" onClick={closeSheet}>Отмена</Button></DialogActions></>:<><p>{({'key-info':'После фактического заселения отель выдаст доступ к номеру. До заезда цифрового ключа нет.',points:'Баллы отеля и «Ключей» — два отдельных баланса. На оплате можно списать максимум доступных баллов в пределах 100% проживания и услуг или не списывать их.',friendly:'Этот тариф доступен только подтверждённым отельерам. Можно выбрать другой тариф. Программа отеля с Friendly Rate не совмещается, а баллы «Ключей» доступны.',favorites:'Здесь появятся отели, которые вы сохраните.',notifications:'Новых уведомлений пока нет.',preferences:'Пожелания помогут найти подходящий отель: тишина, расположение и привычный отдых.', 'search-empty':`Ваш выбор: ${city}. Список предложений ещё не загружен.`,kit:'Шторка закрывается кнопкой, клавишей Escape или жестом вниз.'} as Record<string,string>)[sheet||'']}</p><Button dismissOnly variant="secondary" onClick={closeSheet}>Понятно</Button></>}
   </div>
  </BottomSheet>
 </div>{createPortal(<DemoTools desktop={isDesktop} primaryControls={<>{demoEntryControls}{demoCallControls}<TripScenarioControls commerce={commerce} owner={user?.phone||null} onSelect={showTripScenario} onRestore={()=>showTripScenario(null)}/> </>}><HotelierDemoControls commerce={commerce} setCommerce={setCommerce} owner={user?.phone} onOpen={()=>{setState(s=>({...s,hotelierReturnTo:'trips'}));go('hotelier');}} onOffer={()=>{setState(s=>({...s,hotelierReturnTo:'trips'}));go('hotelier');}}/>{!november&&user&&<NotificationDemoControls commerce={commerce} setCommerce={setCommerce} owner={user.phone} onPreview={setPushPreview}/>}<details className="mobile-review-examples"><summary>Примеры бронирования</summary><a href={'?'+new URLSearchParams({...Object.fromEntries(new URLSearchParams(location.search)),catalogue:'booking-awaiting-payment'})+'#booking-flow'}>Ожидает оплаты · Оформление</a><a href={'?'+new URLSearchParams({...Object.fromEntries(new URLSearchParams(location.search)),catalogue:'trip-awaiting-payment'})+'#trips'}>Ожидает оплаты · Поездки</a><a href={'?'+new URLSearchParams({...Object.fromEntries(new URLSearchParams(location.search)),catalogue:'trip-cancelled'})+'#trips'}>Бронь отменена · Поездки</a><a href={'?'+new URLSearchParams({...Object.fromEntries(new URLSearchParams(location.search)),catalogue:'history-cancelled'})+'#profile-history'}>Бронь отменена · История</a>{isDesktop&&<a href="?catalogue=booking-nearby-cheaper#booking-flow">Соседние даты · дешевле</a>}<a href="?catalogue=booking-hotel-loyalty#booking-flow">Тариф с программой отеля</a>{!november&&<a href="?catalogue=find-first-style#find">Первый поиск · Ваш стиль</a>}<a href="?catalogue=trip-breakfast-paid#trips">Проживание · завтрак оплачен</a></details>{import.meta.env.BASE_URL!=='/'&&<nav className="project-links" aria-label="Материалы проекта"><a href={import.meta.env.BASE_URL+'../'}>Проект</a><a href={import.meta.env.BASE_URL+'../screens.html'}>Все экраны</a><a href={import.meta.env.BASE_URL+'../documentation.html'}>Документы</a></nav>}{route==='price-watches'&&<details><summary>Примеры цен</summary><div>{([['down','Снижение на 5 500 ₽'],['up','Рост на 5 500 ₽'],['compare','Снижение и рост рядом']] as const).map(([mode,label])=><button key={mode} aria-pressed={watchPricePreview===mode} onClick={()=>setWatchPricePreview(mode)}>{label}</button>)}{watchPricePreview&&<button onClick={()=>setWatchPricePreview(null)}>Убрать примеры цен</button>}</div></details>}{user&&['price-watches','notifications','booking-flow'].includes(route)&&<PriceEventControls commerce={commerce} setCommerce={setCommerce} owner={user.phone} onEvent={()=>{setWatchPricePreview(null);setToast('Цена обновлена');}}/>}{demoBooking&&<StayDemoControls booking={demoBooking} commerce={commerce} setCommerce={setCommerce} failNext={failKey} onFailChange={setFailKey}/>} {demoBooking&&<ProblemDemoControls booking={demoBooking} commerce={commerce} setCommerce={setCommerce}/>} {currentBooking&&<ServiceDemoControls booking={currentBooking} commerce={commerce} setCommerce={setCommerce}/>}<details><summary>Тестовые данные</summary><small>Даты: 12–19 ноября 2026.<br/>СМС: 123456 · PIN: 1234<br/>Номер брони: KEYS-2026.{november&&<> Код из ваучера: 1234.</>}<br/>Часть адресов, мест, отзывов и данных об отелях вымышлена.<br/>Данные хранятся на устройстве. Оплата, СМС, биометрия и внешние сервисы имитируются.</small></details><details><summary>Управление и сброс</summary><div className="demo-action-grid"><button onClick={()=>go('kit')}>UI kit</button><button onClick={()=>openSheet('reset')}>Сбросить</button><button disabled={!commerce.bookings.some(b=>b.serviceRequests?.length)} onClick={()=>{setServiceOrderId(null);setEarlyOpen(false);if(route==='trip-breakfast')go('trips',true);openSheet('reset-services');}}>Сбросить все услуги</button>{(['booking-flow','booking-record'].includes(route)||route.startsWith('trip-')||!!serviceOrderId)&&<button onClick={()=>setFailNext(v=>!v)}>{failNext?'Следующая оплата: отказ':'Следующая оплата: успех'}</button>}{route==='code'&&state.request&&<button onClick={()=>setState(s=>({...s,request:s.request?{...s.request,expiresAt:Date.now()-1,resendAt:Date.now()-1}:null}))}>Истечь код</button>}</div></details></DemoTools>,document.body)}<MapAppChooser hotelId={routeHotelId} onClose={()=>setRouteHotelId(null)}/></FavoriteSavingProvider>;
}
