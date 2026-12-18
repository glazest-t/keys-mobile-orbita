import {DeferredImage} from '../DeferredImage';
import {useId,useState,type ReactNode} from 'react';
import {isDesktop} from '../desktop/surface';
import {Carousel} from '../mobile';
import {Icon,StatusBadge} from '../ui';
import {DesktopCarouselNavigation} from './DesktopCarouselNavigation';
import {formatMoney} from './model';
import {compactDates} from './search';
import {tripIdeasFor,tripIdeaPhoto,tripIdeaCollectionKey,tripIdeaSearch,type TripIdea} from './tripIdeas';
import './trip-ideas.css';
import './trip-ideas-illustrated.css';

const ideaArtwork={
 season:{palette:'seasonal',file:'01-winter-retreat.png'},
 date:{palette:'long-stay',file:'02-weekend-date.png'},
 kids:{palette:'near-dates',file:'03-family-pool.png'},
 car:{palette:'discount',file:'04-old-town.png'},
 table:{palette:'seasonal',file:'05-friends-table.png'},
 food:{palette:'long-stay',file:'06-full-board.png'},
} satisfies Record<TripIdea['id'],{palette:string;file:string}>;

function TripIdeaCover({idea,position=idea.position}:{idea:TripIdea;position?:string}){
 return <DeferredImage className="trip-idea-cover" src={tripIdeaPhoto(`${idea.id}.jpg`)} style={{objectPosition:position}}
  alt="" draggable={false}/>;
}

function TripIdeaCondition({condition,calendar}:{condition?:string;calendar:boolean}){
 if(!condition)return null;
 return <span className={calendar?'trip-idea-condition trip-idea-calendar-condition k-type-caption':'trip-idea-condition k-type-caption'}>
  {calendar&&<Icon name="calendar" size={14} outline/>}{condition}
 </span>;
}

function TripIdeaPrice({idea,caption=idea.priceCaption}:{idea:TripIdea;caption?:ReactNode}){
 return <>
  <strong className="trip-idea-price"><span>от</span> {formatMoney(idea.fromPrice*100)}</strong>
  <span className="trip-idea-price-caption k-type-caption">{caption}</span>
 </>;
}

function bindShortWords(text:string){
 return text.replace(/ (на|за|в|от|и|у|с|до) /gu,' $1\u00a0');
}

function TripIdeaCard({idea,onOpen}:{idea:TripIdea;onOpen:()=>void}){
 const id=useId();
 const icon=idea.promotion==='included'?'check':idea.promotion==='none'?'guests':'discount';
 const calendarLabel=idea.condition??compactDates(tripIdeaSearch(idea));
 return <button className="trip-idea-card" type="button" aria-labelledby={id+'-title'}
  aria-describedby={[id+'-description',idea.badge&&id+'-badge',id+'-offer'].filter(Boolean).join(' ')} onClick={onOpen}>
  <span className="trip-idea-media">
   <TripIdeaCover idea={idea}/>
   {idea.badge&&<span className="trip-idea-badge trip-idea-badge--feature" id={id+'-badge'}>
    <Icon name={icon} size={16} inheritColor/>{idea.badge}
   </span>}
  </span>
  <span className="trip-idea-story">
   <strong className="trip-idea-title" id={id+'-title'}>{bindShortWords(idea.title)}</strong>
   <span className="trip-idea-description" id={id+'-description'}>
    {bindShortWords(idea.description)}
    <TripIdeaCondition calendar condition={calendarLabel}/>
   </span>
  </span>
  <span className="trip-idea-value" id={id+'-offer'}>
   <TripIdeaPrice idea={idea}/>
   <span className="trip-idea-arrow" aria-hidden="true"><Icon name="chevron-right" size={20} inheritColor/></span>
  </span>
 </button>;
}

function IllustratedTripIdeaCard({idea,expanded,onToggle,onOpen}:{
 idea:TripIdea;expanded:boolean;onToggle:()=>void;onOpen:()=>void
}){
 const id=useId();
 const {palette,file}=ideaArtwork[idea.id];
 const caption=idea.id==='kids'?<>за 2 ночи<br/>За двух взрослых и ребёнка</>:undefined;
 const condition=idea.resultCondition===idea.included?undefined:idea.resultCondition;
 return <article className="find-offer-card trip-idea-v3-card" data-offer={palette} data-idea={idea.id} data-expanded={expanded}>
  <div className="trip-idea-v3-preview">
   <span className="find-offer-copy"><strong>{idea.title}</strong></span>
   {idea.promotion!=='none'&&idea.badge&&<span className="trip-idea-badge trip-idea-v3-badge">{idea.badge}</span>}
   <DeferredImage className="find-offer-art" src={tripIdeaPhoto(`illustrations/${file}`)} alt="" width={840} height={630}
    draggable={false}/>
  </div>
  <div className="trip-idea-v3-details" id={id}>
   <TripIdeaCover idea={idea} position={idea.id==='car'?'center bottom':undefined}/>
   <div className="trip-idea-v3-copy">
    <div className="trip-idea-v3-story" id={id+'-description'}>
     <span className="trip-idea-description">{idea.description}</span>
     {idea.included&&<StatusBadge tone="success" icon="check">{idea.included}</StatusBadge>}
    </div>
    <div className="trip-idea-v3-price" id={id+'-price'}>
     <TripIdeaPrice idea={idea} caption={caption}/>
     <TripIdeaCondition calendar={!!idea.condition} condition={condition}/>
    </div>
   </div>
  </div>
  <button type="button" className="trip-idea-v3-toggle" aria-expanded={expanded} aria-controls={id}
   aria-label={`${expanded?'Свернуть':'Подробнее'} — ${idea.title}`} onClick={onToggle}>
   <span className="trip-idea-v3-toggle-label" aria-hidden="true">
    {expanded?<Icon name="close" size={20} inheritColor/>:<>Подробнее<Icon name="chevron-down" size={16} inheritColor/></>}
   </span>
  </button>
  <button type="button" className="trip-idea-v3-open" aria-label={`Смотреть отели — ${idea.title}`}
   aria-describedby={id+'-description '+id+'-price'} onClick={onOpen}>
   <span className="find-offer-arrow" aria-hidden="true"><span>К отелям</span><Icon name="chevron-right" size={18} inheritColor/></span>
  </button>
 </article>;
}

export function FindTripIdeas({illustrated,onCollection}:{illustrated:boolean;onCollection:(key:string)=>void}){
 const [expandedIdea,setExpandedIdea]=useState<TripIdea['id']|null>(null);
 const ideas=tripIdeasFor();
 if(!ideas.length)return null;

 const content=<>
  <header className="find-hotel-heading trip-ideas-heading"><h2 id="find-trip-ideas-title">Идеи для поездки</h2></header>
  <Carousel ariaLabel="Карточки идей для поездки" className="trip-ideas-rail" contentClassName="trip-ideas-track">
   {ideas.map(idea=>{
    const onOpen=()=>onCollection(tripIdeaCollectionKey(idea.id));
    return illustrated?<IllustratedTripIdeaCard key={idea.id} idea={idea} expanded={expandedIdea===idea.id}
     onToggle={()=>setExpandedIdea(current=>current===idea.id?null:idea.id)} onOpen={onOpen}/>
     :<TripIdeaCard key={idea.id} idea={idea} onOpen={onOpen}/>;
   })}
  </Carousel>
 </>;
 return <section className="find-section find-feature-section find-trip-ideas" aria-labelledby="find-trip-ideas-title">
  {isDesktop?<DesktopCarouselNavigation className="find-hotel-navigation trip-ideas-navigation" previousLabel="Предыдущие идеи"
   nextLabel="Следующие идеи" itemCount={ideas.length} hideUnavailable>{content}</DesktopCarouselNavigation>:content}
 </section>;
}
