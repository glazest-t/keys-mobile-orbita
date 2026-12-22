import {resortMode,resortFilterSummary} from './sanatoriumSearch';
import {DeferredImage} from '../DeferredImage';
import {useLayoutEffect,useMemo,type Dispatch,type SetStateAction} from 'react';
import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import {entryEditorialText} from '../entryEditorialText.ts';
import {isDesktop} from '../desktop/surface';
import {DesktopSearchBar} from '../desktop/DesktopSearchBar';
import {usePrototypeIcons} from '../usePrototypeIcons';
import {usePrototypeText} from '../usePrototypeText';
import {selectPrototypeText} from '../prototypeText';
import type {RecentSearch} from './filterSchema';
import {usePrototypeSelection} from '../usePrototypeVariant';
import {specialOfferArtwork,specialOffers} from './specialOffers';
import {useSpecialOffersMode} from '../demoSpecialOffers';
import {FindTripIdeas} from './FindTripIdeas';
import {FindTravelReels} from './FindTravelReels';
import {availableTravelReels} from './travelReels';
import './special-offers.css';
import './popular-cities.css';
import {Carousel} from '../mobile';
import {Button,Icon} from '../ui';
import {catalog,formatMoney,hotelPhoto,initialCommerce,searchError,type Commerce,type Search} from './model';
import {clearFilters,discoveryOffers,publicNightlyPricesByCity} from './offers';
import {HotelStarsBadge} from './HotelStarsBadge';
import {HotelOfferRail} from './HotelOfferRail';
import {familiarStayContext,familiarStayOffers} from './stayRecommendations';
import {familiarComparisonTitle,familiarProfile,familiarProfileParts,familiarReason} from './familiarStayCopy';
import {homeFavorites,previewFavoriteDiscounts} from './favorites';
import {hotelVisual} from './presentation';
import {compactDates,guestCountLabel} from './search';
import swipeArt from './art/swipe.html?raw';
export {compactDates} from './search';
const popularCityCards=[
 ['Сочи','sochi'],
 ['Москва','moscow'],
 ['Санкт-Петербург','saint-petersburg'],
 ['Казань','kazan'],
 ['Калининград','kaliningrad'],
 ['Нижний Новгород','nizhny-novgorod'],
 ['Екатеринбург','yekaterinburg'],
 ['Владивосток','vladivostok'],
] as const;
const topHotelRating=4.8;
const topHotelRatingLabel=topHotelRating.toLocaleString('ru-RU');

type FindPageProps={
 commerce:Commerce;owner:string|null;setCommerce:Dispatch<SetStateAction<Commerce>>;
 onEdit:(s:string)=>void;onSearch:(s?:RecentSearch,hotelId?:string)=>void;onOpen:(id:string,rateId?:string,search?:Search,initialStep?:'rooms')=>void;
 onSwipe:()=>void;onCollection:(kind:string)=>void;onOpenPlans:()=>void;
};

export function FindPage(props:FindPageProps){
 const {commerce,onEdit,onSearch,onOpen,onSwipe,onCollection}=props;
 const variant=usePrototypeSelection();
 const copy=usePrototypeText();
 const recentSeparator=copy==='edited'?' • ':' · ';
 const history=commerce.recentSearches||[];
 return <div className="find-page"><h1>{entryEditorialText('ДОП-016','Куда поедем?','Куда едем')}</h1><section className="find-search-card"><div className="find-search-heading"><span>{entryEditorialText("ДОП-017", "Лучшие цены напрямую от отелей", "Лучшие цены без комиссий")}</span></div>{isDesktop?<DesktopSearchBar commerce={commerce} onSearch={onSearch}/>:<><div className="find-search-fields"><button onClick={()=>onEdit('city')}><Icon name="nav-search" size={20} inheritColor/><span><small>{entryEditorialText("ДОП-018", "Куда", "Город или направление")}</small><strong>{commerce.search.city||novemberEditorialText("Т-0938", 'город или название отеля', "Город или название места")}</strong></span></button><div><button onClick={()=>onEdit('dates')}><Icon name="calendar" size={20} inheritColor/><span><small>Даты</small><strong>{compactDates(commerce.search)}</strong></span></button><button onClick={()=>onEdit('guests')}><Icon name="guests" size={20} inheritColor/><span><small>Гости</small><strong>{commerce.search.childrenAges.length?guestCountLabel(commerce.search):`${commerce.search.adults} ${commerce.search.adults===1?'взрослый':'взрослых'}`}</strong></span></button></div></div><Button onClick={()=>onSearch()}><Icon name="nav-search" size={20} inheritColor/>Найти</Button></>}</section>

 {history.length>0&&<section className="find-section"><h2 className="find-recent-heading">Недавние поиски</h2><Carousel ariaLabel="Недавние поиски" contentClassName="recent-search-track">{history.map((s,i)=><button key={i} onClick={()=>onSearch(s)}>
  <strong><span>{resortMode(s.filtersSnapshot?.searchFilters)?resortFilterSummary(s.filtersSnapshot?.searchFilters):s.city}</span><Icon name="chevron-right" size={16}/></strong>
  <small>{compactDates(s)}{recentSeparator}{guestCountLabel(s)}</small>
 </button>)}</Carousel></section>}
 {variant==='full'&&<><button type="button" className="find-swipe" onClick={onSwipe} aria-label="Подбор по свайпу"><div><small>Ищете вдохновение?</small><h2>Подбор по свайпу</h2><p>Смахивайте отели — запомним, что нравится</p><span className="k-button primary" aria-hidden="true">Начать<Icon name="chevron-right" size={16}/></span></div><div className="find-source-art" aria-hidden="true" dangerouslySetInnerHTML={{__html:swipeArt}}/></button>
 <button type="button" className="find-hot-deals" onClick={()=>onCollection('discount')} aria-label="Горячие скидки: от 10% на проживание — смотреть отели"><span className="find-deals-copy"><strong>Горячие<br/>скидки</strong><small>От 10% на проживание</small><span className="find-deals-action">Смотреть отели</span></span><img className="find-deals-ticket" src="/brand/illustrations/hot-deals-ticket.png" alt="" width="140" height="108" draggable={false}/></button></>}
 {!!commerce.viewedHotels?.length&&<section className="find-section"><h2 className="find-recent-heading">Вы недавно смотрели</h2><Carousel ariaLabel="Просмотренные отели" contentClassName="viewed-hotels">{commerce.viewedHotels.map(id=>catalog.hotels.find(h=>h.id===id)).filter(h=>!!h).map(h=><button key={h.id} onClick={()=>onOpen(h.id)}><DeferredImage src={hotelPhoto(h.id)} alt=""/><strong>{h.name}</strong><span className="hotel-card-meta"><HotelStarsBadge stars={hotelVisual(h.id).stars}/><small>{h.city}</small></span></button>)}</Carousel></section>}
 {variant!=='current'&&<FindRecommendations {...props} research={variant==='research'}/>}
 </div>;
}

function FindRecommendations({commerce,owner,setCommerce,onSearch,onOpen,onCollection,onOpenPlans,research}:FindPageProps & {research:boolean}){
 const savedIds=commerce.savedHotels?.[owner||'guest'];
 const library=commerce.favoriteLibraries?.[owner||'guest'];
 useLayoutEffect(()=>{
  if(research&&savedIds?.length)setCommerce(state=>previewFavoriteDiscounts(state,owner));
 },[research,owner,savedIds,library,setCommerce]);
 const specialOffersMode=useSpecialOffersMode();
 const showTripIdeas=specialOffersMode==='variant-2'||specialOffersMode==='variant-3';
 const icons=usePrototypeIcons();
 const copy=usePrototypeText();
 const cityPrices=useMemo(()=>research?null:publicNightlyPricesByCity(),[research]);
 const featuredHotels=useMemo(()=>{
  const selected={...commerce.search,city:'Любой город'};
  const search=searchError(selected)?{...initialCommerce().search,city:selected.city}:selected;
  const preview=clearFilters({...commerce,search,searchSort:'reviews-desc'});
  const offers=discoveryOffers(preview,owner);
  const reels=research?availableTravelReels(offers):[];
  const top=research?[]:offers.filter(({h})=>hotelVisual(h.id).rating>topHotelRating)
   .sort((a,b)=>hotelVisual(b.h.id).rating-hotelVisual(a.h.id).rating||a.q.lodgingMinor-b.q.lodgingMinor)
   .slice(0,8);
  const favorites=research?homeFavorites(commerce,owner):{offers:[],drops:[]};
  const excluded=new Set([...reels.map(({hotelId})=>hotelId),...favorites.offers.map(({h})=>h.id)]);
  const familiar=research?familiarStayOffers(commerce,owner,offers,excluded):[];
  return {search,top,reels,familiar,favorites,context:familiarStayContext(familiar)};
 },[commerce,owner,research]);
 const {sources,features}=featuredHotels.context;
 const commonSource=sources.length===1?sources[0]:null;
 const compactProfile=isDesktop&&copy==='edited'?familiarProfileParts(features,!commonSource,2):null;
 const openFeaturedHotel=({h,q}:ReturnType<typeof discoveryOffers>[number],initialStep?:'rooms')=>
  onOpen(h.id,q.rateId,{...featuredHotels.search,city:h.city},initialStep);
 const offerCards=specialOffers.map(offer=><button type="button" className="find-offer-card" key={offer.id} data-offer={offer.art} onClick={()=>onCollection(offer.id)}>
  <span className="find-offer-copy"><strong>{offer.title}</strong><span>{offer.description}</span></span>
  <DeferredImage className="find-offer-art" src={specialOfferArtwork(offer.art)} alt="" width="560" height="560" draggable={false}/>
  <span className="find-offer-arrow" aria-hidden="true"><Icon name="chevron-right" size={18} inheritColor/></span>
 </button>);
 const preferencesArrow=<span className="find-offer-arrow" aria-hidden="true"><Icon name="chevron-right" size={18} inheritColor/></span>;
 return <>
 <HotelOfferRail id="find-price-drops" title={featuredHotels.favorites.drops.length
  ?selectPrototypeText(copy,'Подешевело в избранном','Что подешевело в избранном')
  :selectPrototypeText(copy,'Отели в избранном','Отели в избранном')}
  offers={featuredHotels.favorites.offers} {...{commerce,owner,setCommerce}}
  onOpen={({h,q,search})=>q?onOpen(h.id,q.rateId,search):onSearch({...featuredHotels.search,city:h.city})}
  renderReason={({search,q})=><span className="favorite-drop-dates">{q
   ?<>{compactDates(search)} · {guestCountLabel(search)}</>
   :selectPrototypeText(copy,'Нет мест на выбранные даты','На эти даты нет мест')}</span>}
  renderPrice={({previousPriceMinor,q,savingMinor})=>!q
   ?<span className="favorite-drop-price">{selectPrototypeText(copy,'Посмотреть другие отели в городе','Другие отели в городе')}<Icon name="chevron-right" size={16} inheritColor/></span>
   :<span className="favorite-drop-price">
   {previousPriceMinor!==undefined&&<span className="favorite-drop-before">{selectPrototypeText(copy,'При добавлении','Прежняя цена')} <s>{formatMoney(previousPriceMinor)}</s></span>}
   <strong>{formatMoney(q.lodgingMinor)}</strong>
   {savingMinor!==undefined&&previousPriceMinor!==undefined&&<>
    <span className="favorite-drop-saving">{savingMinor*100<previousPriceMinor?'Менее 1%':'−'+Math.round(savingMinor/previousPriceMinor*100)+'%'}</span>
    <span className="favorite-drop-benefit">Экономия {formatMoney(savingMinor)}</span>
   </>}
  </span>}/>
 {showTripIdeas?<FindTripIdeas key={specialOffersMode} illustrated={specialOffersMode==='variant-3'} onCollection={onCollection}/>:<section className="find-section find-feature-section find-offers" aria-labelledby="find-offers-title">
  <h2 id="find-offers-title">Спецпредложения</h2>
  {isDesktop?<div className="find-offer-track">{offerCards}</div>:<Carousel ariaLabel="Баннеры спецпредложений" contentClassName="find-offer-track">{offerCards}</Carousel>}
 </section>}
 {research?<>
  <FindTravelReels reels={featuredHotels.reels} search={featuredHotels.search}
   onBook={offer=>openFeaturedHotel(offer,'rooms')}/>
  <HotelOfferRail id="find-familiar-hotels" title={selectPrototypeText(copy,'Знакомый формат, новое место','Отели на ваш вкус')}
   offers={featuredHotels.familiar} {...{commerce,owner,setCommerce}} onOpen={openFeaturedHotel}
   highlightForOffer={({match})=>match.title}
   renderReason={({match})=>copy==='standard'&&!commonSource&&<small className="familiar-stay-source">Как в «{match.source.name}»</small>}
   renderFooter={({match})=>copy==='edited'&&<span className="familiar-stay-reason">
    <strong><Icon name={icons==='new'?'spark':'star'} size={20} inheritColor/>{familiarComparisonTitle(match.source)}</strong>
    <span>{familiarReason(match)}</span>
   </span>}>
   <div className="familiar-stay-profile">
    <DeferredImage className={compactProfile?'familiar-stay-art':undefined} src="/brand/illustrations/hotels-for-you.png" alt="" width={56} height={56} draggable={false}/>
    {compactProfile?<p className="familiar-stay-details">
     {compactProfile.highlight?<>
      {compactProfile.intro} <strong>{compactProfile.highlight}.</strong><br/>
      Подобрали похожие отели для новой поездки.
     </>:compactProfile.intro+'.'}
    </p>:<div>
     {copy==='edited'?<>
      <strong>{familiarProfile(features,!commonSource)}</strong>
      <p>Присмотритесь и к этим вариантам</p>
     </>:<p>{commonSource?<>Вы бронировали <b>{commonSource.name}</b>. Вот чем похожи эти отели</>:'Вы уже выбирали отели с такими преимуществами'}</p>}
    </div>}
   </div>
  </HotelOfferRail>
 </>:<>
 <section className="find-section find-feature-section find-cities" aria-labelledby="find-cities-title">
  <h2 id="find-cities-title">{selectPrototypeText(copy,'Популярные города','Популярные направления по выгодным ценам')}</h2>
  <div className="find-city-grid">
   {popularCityCards.map(([city,photo])=>{
    const price=cityPrices?.get(city);
    return <button type="button" className="find-city-card" key={city} onClick={()=>onSearch({...commerce.search,city})}>
     <span className="find-city-photo"><DeferredImage src={`/assets/popular-cities/${photo}.jpg`} alt="" draggable={false}/></span>
     <span className="find-city-caption">
      <span className="find-city-label">
       <span className="find-city-name">{city}</span>
       {price!==undefined&&<span className="find-city-price">От&nbsp;{formatMoney(price)} за&nbsp;ночь</span>}
      </span>
      <span className="find-city-arrow" aria-hidden="true"><Icon name="chevron-right" size={18} inheritColor/></span>
     </span>
    </button>;
   })}
  </div>
 </section>
 <section className={isDesktop?'find-preferences-banner':'find-preferences-banner find-offer-card find-offer-card-wide'} aria-labelledby="find-preferences-title">
  <div className={isDesktop?'find-preferences-copy':'find-offer-copy'}>
   <h2 id="find-preferences-title">Что важно в вашем отеле?</h2>
   <p>Подберём отели под ваши планы.</p>
   {isDesktop&&preferencesArrow}
  </div>
  <div className={isDesktop?'find-preferences-art':'find-preferences-art find-offer-art'} aria-hidden="true">
   <DeferredImage src="/brand/illustrations/find-preferences.png" width={1588} height={990} alt="" draggable={false}/>
  </div>
  {!isDesktop&&preferencesArrow}
  <button type="button" className="find-preferences-action" aria-label="Настроить предпочтения" onClick={onOpenPlans}/>
 </section>
 <HotelOfferRail id="find-top-hotels" title={selectPrototypeText(copy,'Топ отелей','Топ популярных отелей')}
  offers={featuredHotels.top} {...{commerce,owner,setCommerce}} onOpen={openFeaturedHotel}>
  <p className="find-top-rating"><span>Рейтинг выше</span><strong>{topHotelRatingLabel}</strong></p>
  <p className="find-top-criteria">{selectPrototypeText(copy,
   'На ваши даты сначала показываем отели с самыми высокими оценками гостей. При равных оценках — те, где проживание дешевле.',
   'Отели с высокими оценками гостей и хорошим соотношением цены и качества.'
  )}</p>
 </HotelOfferRail>
 </>}
 </>;
}
