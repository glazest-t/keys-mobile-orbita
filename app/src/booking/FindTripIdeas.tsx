import {useId} from 'react';
import {isDesktop} from '../desktop/surface';
import {Carousel} from '../mobile';
import {Icon} from '../ui';
import {DesktopCarouselNavigation} from './DesktopCarouselNavigation';
import {formatMoney} from './model';
import {tripIdeasFor,tripIdeaPhoto,tripIdeaCollectionKey,type TripIdea} from './tripIdeas';
import './trip-ideas.css';

function TripIdeaCard({idea,onOpen}:{idea:TripIdea;onOpen:()=>void}){
 const id=useId();
 return <button className="trip-idea-card" type="button" aria-labelledby={id+'-title'}
  aria-describedby={id+'-description '+id+'-offer'} onClick={onOpen}>
  <span className="trip-idea-media">
   <img className="trip-idea-cover" src={tripIdeaPhoto(`${idea.id}.jpg`)} style={{objectPosition:idea.position}}
    alt="" loading="lazy" decoding="async" draggable={false}/>
  </span>
  <span className="trip-idea-story">
   <strong className="trip-idea-title k-type-headline" id={id+'-title'}>{idea.title}</strong>
   <span className="trip-idea-description" id={id+'-description'}>{idea.description}</span>
  </span>
  <span className="trip-idea-value" id={id+'-offer'}>
   {idea.badge&&<span className="trip-idea-badge trip-idea-badge--feature">{idea.badge}</span>}
   <strong className="trip-idea-price"><span>от</span> {formatMoney(idea.fromPrice*100)}</strong>
   <span className="trip-idea-price-caption k-type-caption">{idea.priceCaption}</span>
   {idea.condition&&<span className="trip-idea-condition trip-idea-calendar-condition k-type-caption">
    <Icon name="calendar" size={14} outline/>{idea.condition}
   </span>}
   <span className="trip-idea-arrow" aria-hidden="true"><Icon name="chevron-right" size={18} inheritColor/></span>
  </span>
 </button>;
}

export function FindTripIdeas({onCollection}:{onCollection:(key:string)=>void}){
 const ideas=tripIdeasFor();
 if(!ideas.length)return null;

 const content=<>
  <header className="find-hotel-heading trip-ideas-heading"><h2 id="find-trip-ideas-title">Идеи для поездки</h2></header>
  <Carousel ariaLabel="Карточки идей для поездки" className="trip-ideas-rail" contentClassName="trip-ideas-track">
   {ideas.map(idea=><TripIdeaCard key={idea.id} idea={idea} onOpen={()=>onCollection(tripIdeaCollectionKey(idea.id))}/>)}
  </Carousel>
 </>;
 return <section className="find-section find-feature-section find-trip-ideas" aria-labelledby="find-trip-ideas-title">
  {isDesktop?<DesktopCarouselNavigation className="find-hotel-navigation trip-ideas-navigation" previousLabel="Предыдущие идеи"
   nextLabel="Следующие идеи" itemCount={ideas.length} hideUnavailable>{content}</DesktopCarouselNavigation>:content}
 </section>;
}
