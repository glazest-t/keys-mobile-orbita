import type {Dispatch,ReactNode,SetStateAction} from 'react';
import {isDesktop} from '../desktop/surface';
import {Carousel} from '../mobile';
import {DesktopCarouselNavigation} from './DesktopCarouselNavigation';
import {HotelResultCard} from './HotelResultCard';
import type {Commerce} from './model';
import type {discoveryOffers} from './offers';

type Offer=ReturnType<typeof discoveryOffers>[number];

export function HotelOfferRail({id,title,offers,commerce,owner,setCommerce,onOpen,children,location='photo',highlightForHotel,stayedIds}:{
 id:string;title:string;offers:readonly Offer[];commerce:Commerce;owner:string|null;
 setCommerce:Dispatch<SetStateAction<Commerce>>;onOpen:(offer:Offer)=>void;children?:ReactNode;location?:'photo'|'city-center';highlightForHotel?:(hotelId:string)=>string|undefined;stayedIds?:ReadonlySet<string>;
}){
 if(!offers.length)return null;
 const content=<>
  <header className="find-hotel-heading">
   <h2 id={`${id}-title`}>{title}</h2>
   {children}
  </header>
  <Carousel className="find-hotel-rail" contentClassName="find-hotel-track">
   {offers.map(offer=><HotelResultCard key={offer.h.id} hotelId={offer.h.id} quote={offer.q}
    {...{commerce,owner,setCommerce}} photoNavigation highlight={highlightForHotel?.(offer.h.id)} stayedHere={stayedIds?.has(offer.h.id)}
    location={location} onOpen={()=>onOpen(offer)}/>)}
  </Carousel>
 </>;
 return <section className={`find-section find-feature-section hotel-offer-rail ${id}`} aria-labelledby={`${id}-title`}>
  {isDesktop?<DesktopCarouselNavigation className="find-hotel-navigation" previousLabel="Предыдущие отели"
   nextLabel="Следующие отели" itemCount={offers.length} hideUnavailable>
   {content}
  </DesktopCarouselNavigation>:content}
 </section>;
}
