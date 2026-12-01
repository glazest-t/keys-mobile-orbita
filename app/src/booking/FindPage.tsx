import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import {entryEditorialText} from '../entryEditorialText.ts';
import {isDesktop} from '../desktop/surface';
import {DesktopSearchBar} from '../desktop/DesktopSearchBar';
import {usePrototypeText} from '../usePrototypeText';
import {selectPrototypeText} from '../prototypeText';
import type {RecentSearch} from './filterSchema';
import {useNovember} from '../usePrototypeVariant';
import {specialOffers} from './specialOffers';
import './special-offers.css';
import './popular-cities.css';
import {Carousel} from '../mobile';
import {Button,Icon} from '../ui';
import {catalog,formatMoney,hotelPhoto,type Commerce} from './model';
import {publicNightlyPricesByCity} from './offers';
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

export function FindPage({commerce,onEdit,onSearch,onOpen,onSwipe,onCollection}:{commerce:Commerce;onEdit:(s:string)=>void;onSearch:(s?:RecentSearch,hotelId?:string)=>void;onOpen:(id:string)=>void;onSwipe:()=>void;onCollection:(kind:string)=>void}){
 const november=useNovember();
 const copy=usePrototypeText();
 const recentSeparator=copy==='edited'?' • ':' · ';
 const history=commerce.recentSearches||[];
 const offerCards=specialOffers.map(offer=><button type="button" className="find-offer-card" key={offer.id} data-offer={offer.art} onClick={()=>onCollection(offer.id)}>
  <span className="find-offer-copy"><strong>{offer.title}</strong><span>{offer.description}</span></span>
  <img className="find-offer-art" src={`/brand/illustrations/special-offers/${offer.art}.png`} alt="" width="560" height="560" loading="lazy" decoding="async" draggable={false}/>
  <span className="find-offer-arrow" aria-hidden="true"><Icon name="chevron-right" size={18} inheritColor/></span>
 </button>);
 return <div className="find-page"><h1>{entryEditorialText('ДОП-016','Куда поедем?','Куда едем')}</h1><section className="find-search-card"><div className="find-search-heading"><span>{entryEditorialText("ДОП-017", "Лучшие цены напрямую от отелей", "Лучшие цены без комиссий")}</span></div>{isDesktop?<DesktopSearchBar commerce={commerce} onSearch={onSearch}/>:<><div className="find-search-fields"><button onClick={()=>onEdit('city')}><Icon name="nav-search" size={20} inheritColor/><span><small>{entryEditorialText("ДОП-018", "Куда", "Город или направление")}</small><strong>{commerce.search.city||novemberEditorialText("Т-0938", 'город или название отеля', "Город или название места")}</strong></span></button><div><button onClick={()=>onEdit('dates')}><Icon name="calendar" size={20} inheritColor/><span><small>Даты</small><strong>{compactDates(commerce.search)}</strong></span></button><button onClick={()=>onEdit('guests')}><Icon name="guests" size={20} inheritColor/><span><small>Гости</small><strong>{commerce.search.childrenAges.length?guestCountLabel(commerce.search):`${commerce.search.adults} ${commerce.search.adults===1?'взрослый':'взрослых'}`}</strong></span></button></div></div><Button onClick={()=>onSearch()}><Icon name="nav-search" size={20} inheritColor/>Найти</Button></>}</section>

 {history.length>0&&<section className="find-section"><h2>Недавние поиски</h2><Carousel ariaLabel="Недавние поиски" contentClassName="recent-search-track">{history.map((s,i)=><button key={i} onClick={()=>onSearch(s)}>
  <strong><span>{s.city}</span><Icon name="chevron-right" size={16}/></strong>
  <small>{compactDates(s)}{recentSeparator}{guestCountLabel(s)}</small>
 </button>)}</Carousel></section>}
 {!november&&<><button type="button" className="find-swipe" onClick={onSwipe} aria-label="Подбор по свайпу"><div><small>Ищете вдохновение?</small><h2>Подбор по свайпу</h2><p>Смахивайте отели — запомним, что нравится</p><span className="k-button primary" aria-hidden="true">Начать<Icon name="chevron-right" size={16}/></span></div><div className="find-source-art" aria-hidden="true" dangerouslySetInnerHTML={{__html:swipeArt}}/></button>
 <button type="button" className="find-hot-deals" onClick={()=>onCollection('discount')} aria-label="Горячие скидки: от 10% на проживание — смотреть отели"><span className="find-deals-copy"><strong>Горячие<br/>скидки</strong><small>От 10% на проживание</small><span className="find-deals-action">Смотреть отели</span></span><img className="find-deals-ticket" src="/brand/illustrations/hot-deals-ticket.png" alt="" width="140" height="108" draggable={false}/></button></>}
 {!!commerce.viewedHotels?.length&&<section className="find-section"><h2>Вы недавно смотрели</h2><Carousel ariaLabel="Просмотренные отели" contentClassName="viewed-hotels">{commerce.viewedHotels.map(id=>catalog.hotels.find(h=>h.id===id)).filter(h=>!!h).map(h=><button key={h.id} onClick={()=>onOpen(h.id)}><img src={hotelPhoto(h.id)} alt=""/><strong>{h.name}</strong><small>{h.city}</small></button>)}</Carousel></section>}
 <section className="find-section find-feature-section find-offers" aria-labelledby="find-offers-title">
  <h2 id="find-offers-title">Спецпредложения</h2>
  {isDesktop?<div className="find-offer-track">{offerCards}</div>:<Carousel ariaLabel="Баннеры спецпредложений" contentClassName="find-offer-track">{offerCards}</Carousel>}
 </section>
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
 </div>;
}
