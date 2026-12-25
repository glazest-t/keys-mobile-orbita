import {resortMode,proposedStay,resortType} from './sanatoriumSearch';
import {duration,nightText,spaPartyError} from './sanatorium';
import {rememberSearch,compactDates} from './search';
import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import {GuestStyleMatch} from './GuestStyleMatch';
import {DialogActions} from '../dialogActions';
import {HotelMap} from '../maps/HotelMap';
import {RatingBadge} from './RatingBadge';
import {isDesktop} from '../desktop/surface';
import {DesktopFilters} from './Filters';
import {SearchFilterRail} from './SearchFilterRail';
import {useState,type Dispatch,type SetStateAction,type ReactNode} from 'react';
import {Button,Empty,Icon} from '../ui';
import {usePrototypeText} from '../usePrototypeText';
import {selectPrototypeText} from '../prototypeText';
import {type Commerce,formatMoney} from './model';
import {clearFilters} from './Filters';
import {useSearchResults} from './useSearchResults';
import {SearchResultsLoading,SearchMapLoading} from './SearchResultsLoading';
import {hotelHighlight as getHotelHighlight,hotelVisual} from './presentation';
export {toggleFavorite as toggleSaved} from './FavoriteSaving';
import {HotelResultCard} from './HotelResultCard';
import {HotelStarsBadge} from './HotelStarsBadge';
import {HotelOfferRail} from './HotelOfferRail';
import {mapDiscountPercent,ratePrice} from './friendlyRate';
import {appliedSpecialOffers,type discoveryOffers} from './offers';
import {resultStayIds} from './stayRecommendations';
import {bonusFilterGroup,featuredSpecialOffer,groupValues,normalizeFilters,token,updateSearchOptions} from './filterSchema';
import {specialOfferArtwork} from './specialOffers';
import {tripIdeaCollectionKey,tripIdeaPhoto,tripIdeasFor} from './tripIdeas';
import './special-offers.css';
import './trip-ideas.css';
export {SavedButton} from './SavedHotelButton';

const discountRailPosition=5;
const resultsRailLimit=10;

export function SourceMap({items,onSelect,expanded=false,onExpand,selected,onHover,onPreviewDismiss,onVisibleChange,preview}:{items:{id:string;price:number;discountPercent?:number}[];onSelect:(id:string)=>void;expanded?:boolean;onExpand?:()=>void;selected?:string;onHover?:(id:string)=>void;onPreviewDismiss?:()=>void;onVisibleChange?:(ids:string[])=>void;preview?:ReactNode}){
 return <div className={'source-map '+(expanded?'expanded':'')} aria-label="Карта отелей"><HotelMap items={items} includeDemoLocations selected={selected} onSelect={onSelect} onHover={onHover} onPreviewDismiss={onPreviewDismiss} onVisibleChange={onVisibleChange} preview={preview} interactive={expanded||isDesktop}/>{onExpand&&<button className="map-expand" onClick={onExpand}><Icon name="map" size={16}/>{expanded?'Списком':'Развернуть карту'}</button>}</div>;
}
export function DiscoveryResults({commerce,setCommerce,owner,onOpen,onEdit,onMap,searchHeader}:{searchHeader?:ReactNode;commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;owner:string|null;onOpen:(id:string,rateId?:string)=>void;onEdit:(s:string)=>void;onMap:(id?:string)=>void}){
 const textMode=usePrototypeText();
 const discountRailTitle=selectPrototypeText(textMode,'Спецпредложения','Выгодные предложения');
 const hotelHighlight=(id:string)=>getHotelHighlight(id,textMode);
 const filters=commerce.searchFilters||[];
 const resort=resortMode(filters);

 const changeStay=resort?proposedStay(filters,commerce.search):undefined;
 const guestProblem=resort&&(commerce.search.city==='Железноводск'||commerce.search.adults+commerce.search.childrenAges.length>4)&&spaPartyError(commerce.search);
 const resetResorts=()=>setCommerce(s=>rememberSearch({...clearFilters({...s,recentSearches:[]}),recentSearches:s.recentSearches,searchFilters:[resortType]},{...s.search,city:'Любой город'}));
 const {hotels,loading,error,retry}=useSearchResults(commerce,owner);
 const searchKey=JSON.stringify([commerce.search,hotels.map(({h,q})=>[h.id,q.lodgingMinor])]);
 const [view,setView]=useState<{key:string;ids:string[]}|null>(null);
 const [focus,setFocus]=useState<{key:string;id:string}|null>(null);
 const [resetViewKey,setResetViewKey]=useState(0);
 const visibleIds=isDesktop&&view?.key===searchKey?view.ids:null;
 const visibleHotels=visibleIds?hotels.filter(({h})=>visibleIds.includes(h.id)):hotels;
 const focused=isDesktop&&focus?.key===searchKey?visibleHotels.find(({h})=>h.id===focus.id):undefined;
 const shown=visibleHotels;
 const stayedIds=resultStayIds(commerce,owner,shown);
 const hotDiscounts=commerce.collection==='discount'||groupValues(filters,bonusFilterGroup).includes('Горячие скидки');
 const discounted=!hotDiscounts&&shown.length>=discountRailPosition?shown
  .map(offer=>({offer,...ratePrice(offer.q)}))
  .filter(offer=>offer.discountMinor>0)
  .sort((a,b)=>b.percent-a.percent||b.discountMinor-a.discountMinor)
  .slice(0,resultsRailLimit).map(({offer})=>offer):[];
 const openRailHotel=({h,q}:ReturnType<typeof discoveryOffers>[number])=>onOpen(h.id,q.rateId);
 const selectHotel=(id:string)=>setFocus({key:searchKey,id});
 const resetMap=()=>{setView(null);setFocus(null);setResetViewKey(v=>v+1);};
 const featuredOffer=featuredSpecialOffer(filters);
 const collectionTitle=commerce.collection==='friendly'?'Отели с Friendly Rate':commerce.collection==='discount'?'Горячие скидки · от 10%':commerce.collection==='weekend'?'На пару дней':commerce.collection==='anywhere'?'Куда угодно':'По вашим пожеланиям';
 const idea=commerce.collection?.startsWith('trip-idea:')?tripIdeasFor().find(idea=>tripIdeaCollectionKey(idea.id)===commerce.collection):undefined;
 const banner=idea?<section className="collection-banner trip-idea-results-banner" aria-label="Подборка отелей">
  <img className="trip-idea-results-photo" src={tripIdeaPhoto(`${idea.id}.jpg`)} alt="" style={{objectPosition:idea.position}}/>
  <div className="trip-idea-results-copy">
   <h2>{idea.title}</h2>
   {idea.resultCondition&&<p className={idea.condition?'trip-idea-calendar-condition':undefined}>
    {idea.condition&&<Icon name="calendar" size={14} outline/>}{idea.resultCondition}
   </p>}
  </div>
  <button className="trip-idea-results-reset" type="button" aria-label="Сбросить фильтры" onClick={()=>setCommerce(clearFilters)}>
   <span>Сбросить</span><Icon name="close" size={16} inheritColor/>
  </button>
 </section>:!featuredOffer&&(commerce.collection||commerce.maxNightly||filters.some(f=>['У моря','Тихое место','В центре'].includes(f)))&&<div className="collection-banner"><span>{collectionTitle}{commerce.maxNightly?` · до ${commerce.maxNightly.toLocaleString('ru-RU')} ₽ за ночь`:null}</span><button onClick={()=>{setCommerce(clearFilters);}}>Сбросить</button></div>;
 const offerBanner=featuredOffer&&<section className="collection-banner special-offer-banner" aria-label={featuredOffer.title}>
  <div className="special-offer-banner-copy">
   <strong>{featuredOffer.title}</strong>
   <p>{featuredOffer.details}</p>
   <button type="button" onClick={()=>setCommerce(state=>updateSearchOptions(state,{
    searchFilters:normalizeFilters(state.searchFilters).filter(value=>value!==token(bonusFilterGroup,featuredOffer.title)),
   }))}>Сбросить</button>
  </div>
  <img src={specialOfferArtwork(featuredOffer.art)} alt="" width={560} height={560} decoding="async" draggable={false}/>
 </section>;
 const previewPrice=focused&&ratePrice(focused.q);
 const preview=focused&&previewPrice&&<div className="desktop-map-preview"><button className="desktop-map-preview-open" onClick={()=>onOpen(focused.h.id,focused.q.rateId)} aria-label={`Открыть отель ${focused.h.name}`}><img src={hotelVisual(focused.h.id).photos[0]} alt=""/><span><strong>{focused.h.name}</strong><HotelStarsBadge stars={hotelVisual(focused.h.id).stars}/><span className="desktop-map-preview-rating"><RatingBadge value={hotelVisual(focused.h.id).rating}/><small>{hotelVisual(focused.h.id).reviews} отзывов</small></span><span className="desktop-map-preview-price"><b>{formatMoney(focused.q.lodgingMinor)}</b>{previewPrice.discountMinor>0&&<><s>{formatMoney(previewPrice.baseMinor)}</s><span className={'desktop-map-preview-discount'+(previewPrice.friendly?' friendly-discount':'')} aria-label={`Скидка ${previewPrice.percent}%`}>−{previewPrice.percent}%</span></>}</span></span></button></div>;
 const map=(isDesktop||!resort)&&hotels.length>0&&<SourceMap key={`${searchKey}:${resetViewKey}`} selected={focused?.h.id} preview={preview} onPreviewDismiss={isDesktop?()=>setFocus(null):undefined} onHover={isDesktop?selectHotel:undefined} onVisibleChange={isDesktop?ids=>setView({key:searchKey,ids}):undefined} items={hotels.map(v=>({id:v.h.id,price:v.q.lodgingMinor,discountPercent:mapDiscountPercent(v.q)}))} onSelect={isDesktop?selectHotel:onMap} onExpand={()=>onMap()}/>;
 const cards=shown.map(({h,q})=><HotelResultCard key={h.id} hotelId={h.id} quote={q} highlight={hotelHighlight(h.id)} stayedHere={stayedIds.has(h.id)}
  specialOffers={appliedSpecialOffers(commerce,h.id,q)} photoNavigation={isDesktop} allowPhotoDrag {...{commerce,owner,setCommerce}}
  onOpen={()=>onOpen(h.id,q.rateId)} details={<GuestStyleMatch hotelId={h.id} commerce={commerce} owner={owner} offer={q}/>}/>);
 const results=<>
  {resort&&!!shown.length&&<h2 className="resort-result-count">{shown.length} {shown.length===1?'санаторий':shown.length<5?'санатория':'санаториев'}</h2>}
  {cards.slice(0,discountRailPosition)}
  <HotelOfferRail id="results-special-offers" title={discountRailTitle} offers={discounted} highlightForOffer={({h})=>hotelHighlight(h.id)} stayedIds={stayedIds}
   location="city-center" {...{commerce,owner,setCommerce}} onOpen={openRailHotel}/>
  {cards.slice(discountRailPosition)}
  {isDesktop&&hotels.length>0&&!shown.length&&<Empty icon="map" title="В этой области нет отелей" action={<Button variant="secondary" onClick={resetMap}>Показать все отели</Button>}>Отдалите или переместите карту.</Empty>}
  {resort&&!hotels.length&&<Empty icon="nav-search" title="Нет подходящих санаториев" action={<DialogActions>
   {changeStay&&!guestProblem&&<Button onClick={()=>setCommerce(s=>rememberSearch(s,changeStay))}>Выбрать {compactDates(changeStay)}</Button>}
   {!isDesktop&&<Button variant="secondary" onClick={()=>onEdit('resort')}>Изменить поиск</Button>}
   <Button variant="ghost" onClick={resetResorts}>Все санатории</Button></DialogActions>}>
   {guestProblem||(changeStay?'Подходящий срок для выбранной программы — '+nightText(duration(changeStay))+'.':'Попробуйте другой город или снимите часть фильтров.')}</Empty>}
  {!resort&&!hotels.length&&<Empty icon="nav-search" title="Нет вариантов" action={<DialogActions><Button onClick={()=>{setCommerce(clearFilters);}}>Сбросить фильтры</Button><Button variant="secondary" onClick={()=>onEdit('dates')}>Изменить даты</Button></DialogActions>}>Попробуйте изменить фильтры или даты.</Empty>}
 </>;
 const content=loading?<SearchResultsLoading mobile={!isDesktop}/>:error?<Empty icon="nav-search" title={novemberEditorialText("Т-0728", "Не удалось загрузить отели", "Не удалось загрузить варианты")} action={<Button onClick={retry}>Попробовать снова</Button>}>Повторите поиск.</Empty>:results;
 if(isDesktop)return <div className="desktop-results-layout">{searchHeader}<DesktopFilters commerce={commerce} setCommerce={setCommerce} owner={owner}/><section className="desktop-results-list" aria-label="Найденные отели" aria-busy={loading}><SearchFilterRail commerce={commerce} setCommerce={setCommerce} owner={owner} showSpecialOfferBanner/>{visibleIds!==null&&<div className="desktop-map-results-status" aria-live="polite"><span>В области карты: {shown.length}</span><button className="text-action" onClick={resetMap}>Показать все</button></div>}{banner}{offerBanner}{content}</section><aside className="desktop-results-map" aria-label="Отели на карте">{loading?<SearchMapLoading/>:map||<div className="desktop-map-empty"><Icon outline name="map" size={32}/><p>На карте пока нет отелей<br/>по выбранным условиям</p></div>}</aside></div>;
 return <div className="discovery-results" aria-busy={loading}>{banner}{!loading&&map}{offerBanner}{content}</div>;
}
