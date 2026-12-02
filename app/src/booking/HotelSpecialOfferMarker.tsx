import {useEffect,useId,useRef,useState} from 'react';
import {isDesktop} from '../desktop/surface';
import type {SpecialOffer} from './specialOffers';

type MarkerState='closed'|'hover'|'focus'|'pinned';
type OfferProps={offers:readonly SpecialOffer[]};

function OfferNames({offers}:OfferProps){
 return <ul className="hotel-special-offer-names">{offers.map(offer=><li key={offer.id}>{offer.badgeLabel}</li>)}</ul>;
}

export function HotelSpecialOfferMarker({offers}:OfferProps){
 if(isDesktop)return <DesktopOfferMarker offers={offers}/>;
 return <div className="hotel-special-offer-glass hotel-special-offer-label">
  <span className="hotel-special-offer-symbol" aria-hidden="true">%</span>
  <OfferNames offers={offers}/>
 </div>;
}

function DesktopOfferMarker({offers}:OfferProps){
 const [state,setState]=useState<MarkerState>('closed');
 const marker=useRef<HTMLDivElement>(null);
 const tooltipId=useId();
 const open=state!=='closed';

 useEffect(()=>{
  if(!open)return;
  const dismissOutside=(event:PointerEvent)=>{
   if(event.target instanceof Node&&!marker.current?.contains(event.target))setState('closed');
  };
  const dismissOnEscape=(event:KeyboardEvent)=>{
   if(event.key==='Escape')setState('closed');
  };
  document.addEventListener('pointerdown',dismissOutside);
  document.addEventListener('keydown',dismissOnEscape);
  return ()=>{
   document.removeEventListener('pointerdown',dismissOutside);
   document.removeEventListener('keydown',dismissOnEscape);
  };
 },[open]);

 return <div
  ref={marker}
  className="hotel-special-offer-marker"
  onPointerEnter={event=>{
   if(event.pointerType==='mouse')setState(current=>current==='closed'?'hover':current);
  }}
  onPointerLeave={event=>{
   if(event.pointerType==='mouse')setState(current=>current==='hover'?'closed':current);
  }}
 >
  <button
   type="button"
   className="hotel-special-offer-trigger"
   aria-label="Действующие скидки"
   aria-describedby={tooltipId}
   aria-expanded={open}
   aria-controls={tooltipId}
   onFocus={event=>{
    if(event.currentTarget.matches(':focus-visible'))setState('focus');
   }}
   onBlur={()=>setState('closed')}
   onClick={()=>setState(current=>current==='pinned'?'closed':'pinned')}
  >
   <span className="hotel-special-offer-glass hotel-special-offer-symbol" aria-hidden="true">%</span>
  </button>
  <div id={tooltipId} className="hotel-special-offer-tooltip" role="tooltip" hidden={!open}>
   <OfferNames offers={offers}/>
  </div>
 </div>;
}
