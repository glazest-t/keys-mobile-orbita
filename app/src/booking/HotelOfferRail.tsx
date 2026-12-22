import type {Dispatch,ReactNode,SetStateAction} from 'react';
import {isDesktop} from '../desktop/surface';
import {Carousel} from '../mobile';
import {DesktopCarouselNavigation} from './DesktopCarouselNavigation';
import {HotelResultCard} from './HotelResultCard';
import type {Commerce} from './model';
import type {discoveryOffers} from './offers';

type SearchOffer=ReturnType<typeof discoveryOffers>[number];
type Offer={h:SearchOffer['h'];q?:SearchOffer['q']};

export function HotelOfferRail<T extends Offer>({id,title,offers,commerce,owner,setCommerce,onOpen,children,location='photo',highlightForOffer,stayedIds,renderReason,renderPrice,renderFooter}:{
 id:string;title:string;offers:readonly T[];commerce:Commerce;owner:string|null;renderReason?:(offer:T)=>ReactNode;renderPrice?:(offer:T)=>ReactNode;renderFooter?:(offer:T)=>ReactNode;
 setCommerce:Dispatch<SetStateAction<Commerce>>;onOpen:(offer:T)=>void;children?:ReactNode;location?:'photo'|'city-center';highlightForOffer?:(offer:T)=>string|undefined;stayedIds?:ReadonlySet<string>;
}){
 if(!offers.length)return null;
 const content=<>
  <header className="find-hotel-heading">
   <h2 id={`${id}-title`}>{title}</h2>
   {children}
  </header>
  <Carousel className="find-hotel-rail" contentClassName="find-hotel-track">
   {offers.map(offer=><HotelResultCard key={offer.h.id} hotelId={offer.h.id} quote={offer.q}
    {...{commerce,owner,setCommerce}} photoNavigation highlight={highlightForOffer?.(offer)} stayedHere={stayedIds?.has(offer.h.id)}
    location={location} reason={renderReason?.(offer)} price={renderPrice?.(offer)} footer={renderFooter?.(offer)} onOpen={()=>onOpen(offer)}/>)}
  </Carousel>
 </>;
 return <section className={`find-section find-feature-section hotel-offer-rail ${id}`} aria-labelledby={`${id}-title`}>
  {isDesktop?<DesktopCarouselNavigation className="find-hotel-navigation" previousLabel="Предыдущие отели"
   nextLabel="Следующие отели" itemCount={offers.length} hideUnavailable>
   {content}
  </DesktopCarouselNavigation>:content}
 </section>;
}
