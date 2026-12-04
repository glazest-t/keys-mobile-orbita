import {useMemo,type Dispatch,type ReactNode,type SetStateAction} from 'react';
import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import {entryEditorialText} from '../entryEditorialText.ts';
import {isDesktop} from '../desktop/surface';
import {DesktopSearchBar} from '../desktop/DesktopSearchBar';
import {usePrototypeText} from '../usePrototypeText';
import {selectPrototypeText} from '../prototypeText';
import type {RecentSearch} from './filterSchema';
import {useNovember} from '../usePrototypeVariant';
import {specialOfferArtwork,specialOffers} from './specialOffers';
import {useSpecialOffersMode} from '../demoSpecialOffers';
import {FindTripIdeas} from './FindTripIdeas';
import './special-offers.css';
import './popular-cities.css';
import {Carousel} from '../mobile';
import {Button,Icon} from '../ui';
import {catalog,formatMoney,hotelPhoto,initialCommerce,searchError,type Commerce,type Search} from './model';
import {clearFilters,discoveryOffers,publicNightlyPricesByCity} from './offers';
import {HotelResultCard} from './HotelResultCard';
import {similarStayOffers} from './stayRecommendations';
import {DesktopCarouselNavigation} from './DesktopCarouselNavigation';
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
const cityPrices=publicNightlyPricesByCity();
const topHotelRating=4.8;
const topHotelRatingLabel=topHotelRating.toLocaleString('ru-RU');

export function FindPage({commerce,owner,setCommerce,onEdit,onSearch,onOpen,onSwipe,onCollection,onOpenPlans}:{
 commerce:Commerce;owner:string|null;setCommerce:Dispatch<SetStateAction<Commerce>>;
 onEdit:(s:string)=>void;onSearch:(s?:RecentSearch,hotelId?:string)=>void;onOpen:(id:string,rateId?:string,search?:Search)=>void;
 onSwipe:()=>void;onCollection:(kind:string)=>void;onOpenPlans:()=>void;
}){
 const november=useNovember();
 const specialOffersMode=useSpecialOffersMode();
 const showTripIdeas=specialOffersMode==='variant-2'||specialOffersMode==='variant-3';
 const copy=usePrototypeText();
 const recentSeparator=copy==='edited'?' • ':' · ';
 const history=commerce.recentSearches||[];
 const featuredHotels=useMemo(()=>{
  const selected={...commerce.search,city:'Любой город'};
  const search=searchError(selected)?{...initialCommerce().search,city:selected.city}:selected;
  const preview=clearFilters({...commerce,search,searchSort:'reviews-desc'});
  const offers=discoveryOffers(preview,owner);
  const top=offers.filter(({h})=>hotelVisual(h.id).rating>topHotelRating)
   .sort((a,b)=>hotelVisual(b.h.id).rating-hotelVisual(a.h.id).rating||a.q.lodgingMinor-b.q.lodgingMinor)
   .slice(0,8);
  const similar=similarStayOffers(commerce,owner,offers,new Set(top.map(({h})=>h.id)));
  return {search,top,similar};
 },[commerce,owner]);
 const offerCards=specialOffers.map(offer=><button type="button" className="find-offer-card" key={offer.id} data-offer={offer.art} onClick={()=>onCollection(offer.id)}>
  <span className="find-offer-copy"><strong>{offer.title}</strong><span>{offer.description}</span></span>
  <img className="find-offer-art" src={specialOfferArtwork(offer.art)} alt="" width="560" height="560" loading="lazy" decoding="async" draggable={false}/>
  <span className="find-offer-arrow" aria-hidden="true"><Icon name="chevron-right" size={18} inheritColor/></span>
 </button>);
 const preferencesArrow=<span className="find-offer-arrow" aria-hidden="true"><Icon name="chevron-right" size={18} inheritColor/></span>;
 return <div className="find-page"><h1>{entryEditorialText('ДОП-016','Куда поедем?','Куда едем')}</h1><section className="find-search-card"><div className="find-search-heading"><span>{entryEditorialText("ДОП-017", "Лучшие цены напрямую от отелей", "Лучшие цены без комиссий")}</span></div>{isDesktop?<DesktopSearchBar commerce={commerce} onSearch={onSearch}/>:<><div className="find-search-fields"><button onClick={()=>onEdit('city')}><Icon name="nav-search" size={20} inheritColor/><span><small>{entryEditorialText("ДОП-018", "Куда", "Город или направление")}</small><strong>{commerce.search.city||novemberEditorialText("Т-0938", 'город или название отеля', "Город или название места")}</strong></span></button><div><button onClick={()=>onEdit('dates')}><Icon name="calendar" size={20} inheritColor/><span><small>Даты</small><strong>{compactDates(commerce.search)}</strong></span></button><button onClick={()=>onEdit('guests')}><Icon name="guests" size={20} inheritColor/><span><small>Гости</small><strong>{commerce.search.childrenAges.length?guestCountLabel(commerce.search):`${commerce.search.adults} ${commerce.search.adults===1?'взрослый':'взрослых'}`}</strong></span></button></div></div><Button onClick={()=>onSearch()}><Icon name="nav-search" size={20} inheritColor/>Найти</Button></>}</section>

 {history.length>0&&<section className="find-section"><h2 className="find-recent-heading">Недавние поиски</h2><Carousel ariaLabel="Недавние поиски" contentClassName="recent-search-track">{history.map((s,i)=><button key={i} onClick={()=>onSearch(s)}>
  <strong><span>{s.city}</span><Icon name="chevron-right" size={16}/></strong>
  <small>{compactDates(s)}{recentSeparator}{guestCountLabel(s)}</small>
 </button>)}</Carousel></section>}
 {!november&&<><button type="button" className="find-swipe" onClick={onSwipe} aria-label="Подбор по свайпу"><div><small>Ищете вдохновение?</small><h2>Подбор по свайпу</h2><p>Смахивайте отели — запомним, что нравится</p><span className="k-button primary" aria-hidden="true">Начать<Icon name="chevron-right" size={16}/></span></div><div className="find-source-art" aria-hidden="true" dangerouslySetInnerHTML={{__html:swipeArt}}/></button>
 <button type="button" className="find-hot-deals" onClick={()=>onCollection('discount')} aria-label="Горячие скидки: от 10% на проживание — смотреть отели"><span className="find-deals-copy"><strong>Горячие<br/>скидки</strong><small>От 10% на проживание</small><span className="find-deals-action">Смотреть отели</span></span><img className="find-deals-ticket" src="/brand/illustrations/hot-deals-ticket.png" alt="" width="140" height="108" draggable={false}/></button></>}
 {!!commerce.viewedHotels?.length&&<section className="find-section"><h2 className="find-recent-heading">Вы недавно смотрели</h2><Carousel ariaLabel="Просмотренные отели" contentClassName="viewed-hotels">{commerce.viewedHotels.map(id=>catalog.hotels.find(h=>h.id===id)).filter(h=>!!h).map(h=><button key={h.id} onClick={()=>onOpen(h.id)}><img src={hotelPhoto(h.id)} alt=""/><strong>{h.name}</strong><small>{h.city}</small></button>)}</Carousel></section>}
 {showTripIdeas?<FindTripIdeas key={specialOffersMode} illustrated={specialOffersMode==='variant-3'} onCollection={onCollection}/>:<section className="find-section find-feature-section find-offers" aria-labelledby="find-offers-title">
  <h2 id="find-offers-title">Спецпредложения</h2>
  {isDesktop?<div className="find-offer-track">{offerCards}</div>:<Carousel ariaLabel="Баннеры спецпредложений" contentClassName="find-offer-track">{offerCards}</Carousel>}
 </section>}
 <FindHotelSection id="find-similar-hotels" title="Похожие на отели из ваших поездок"
  offers={featuredHotels.similar} search={featuredHotels.search} {...{commerce,owner,setCommerce,onOpen}}/>
 <section className="find-section find-feature-section find-cities" aria-labelledby="find-cities-title">
  <h2 id="find-cities-title">{selectPrototypeText(copy,'Популярные города','Популярные направления по выгодным ценам')}</h2>
  <div className="find-city-grid">
   {popularCityCards.map(([city,photo])=>{
    const price=cityPrices.get(city);
    return <button type="button" className="find-city-card" key={city} onClick={()=>onSearch({...commerce.search,city})}>
     <span className="find-city-photo"><img src={`/assets/popular-cities/${photo}.jpg`} alt="" loading="lazy" decoding="async" draggable={false}/></span>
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
   <img src="/brand/illustrations/find-preferences.png" width={1588} height={990} alt="" draggable={false} loading="lazy" decoding="async"/>
  </div>
  {!isDesktop&&preferencesArrow}
  <button type="button" className="find-preferences-action" aria-label="Настроить предпочтения" onClick={onOpenPlans}/>
 </section>
 <FindHotelSection id="find-top-hotels" title={selectPrototypeText(copy,'Топ отелей','Топ популярных отелей')}
  offers={featuredHotels.top} search={featuredHotels.search} {...{commerce,owner,setCommerce,onOpen}}>
  <p className="find-top-rating"><span>Рейтинг выше</span><strong>{topHotelRatingLabel}</strong></p>
  <p className="find-top-criteria">{selectPrototypeText(copy,
   'На ваши даты сначала показываем отели с самыми высокими оценками гостей. При равных оценках — те, где проживание дешевле.',
   'Отели с высокими оценками гостей и хорошим соотношением цены и качества.'
  )}</p>
 </FindHotelSection>
 </div>;
}

function FindHotelSection({id,title,offers,search,commerce,owner,setCommerce,onOpen,children}:{
 id:string;title:string;offers:ReturnType<typeof discoveryOffers>;search:Search;
 commerce:Commerce;owner:string|null;setCommerce:Dispatch<SetStateAction<Commerce>>;
 onOpen:(id:string,rateId?:string,search?:Search)=>void;children?:ReactNode;
}){
 if(!offers.length)return null;
 const content=<>
  <header className="find-hotel-heading">
   <h2 id={`${id}-title`}>{title}</h2>
   {children}
  </header>
  <Carousel className="find-hotel-rail" contentClassName="find-hotel-track">
   {offers.map(({h,q})=><HotelResultCard key={h.id} hotelId={h.id} quote={q} commerce={commerce}
    owner={owner} setCommerce={setCommerce} photoNavigation cityOnPhoto
    onOpen={()=>onOpen(h.id,q.rateId,{...search,city:h.city})}/>)}
  </Carousel>
 </>;
 return <section className={'find-section find-feature-section '+id} aria-labelledby={`${id}-title`}>
  {isDesktop?<DesktopCarouselNavigation className="find-hotel-navigation" previousLabel="Предыдущие отели"
   nextLabel="Следующие отели" itemCount={offers.length} hideUnavailable>
   {content}
  </DesktopCarouselNavigation>:content}
 </section>;
}
