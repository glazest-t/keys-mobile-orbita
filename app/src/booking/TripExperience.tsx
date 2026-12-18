import {useState} from 'react';
import {useTripExperienceMode} from '../demoStayDisplay';
import {selectPrototypeText} from '../prototypeText';
import {usePrototypeText} from '../usePrototypeText';
import {isDesktop} from '../desktop/surface';
import {BottomSheet,Carousel} from '../mobile';
import {Button,Icon} from '../ui';
import {DesktopCarouselNavigation} from './DesktopCarouselNavigation';
import {TripFacilities} from './HotelFacilities';
import type {Booking} from './model';
import {formatTripDay} from './trip';
import {editedEventCopy,tripEvents,type TripEvent} from './tripEvents';
import './trip-events.css';

const eventPhoto=(event:TripEvent)=>import.meta.env.BASE_URL+'assets/trip-events/'+event.id+'.jpg';

export function TripExperience({booking}:{booking:Booking}){
 const mode=useTripExperienceMode();
 if(!mode)return null;
 if(mode==='facilities')return <TripFacilities hotelId={booking.draft.hotelId} roomId={booking.draft.roomId}/>;
 return <EventProgramme key={booking.id} events={tripEvents(booking)}/>;
}

function EventProgramme({events}:{events:TripEvent[]}){
 const text=usePrototypeText();
 const [selected,setSelected]=useState<TripEvent>();
 if(!events.length)return null;
 const title=(event:TripEvent)=>selectPrototypeText(text,event.title,editedEventCopy[event.id].title);
 const close=()=>setSelected(undefined);
 const posters=<Carousel ariaLabel="Афиша мероприятий отеля" className="trip-events-scroll" contentClassName="trip-events-track">
  {events.map(event=><button type="button" className="trip-event-poster" key={event.id} aria-haspopup="dialog" onClick={()=>setSelected(event)}>
   <img src={eventPhoto(event)} alt="" draggable={false} loading="lazy"/>
   <time className="k-type-caption" dateTime={event.day+'T'+event.time}>{formatTripDay(event.day)} · {event.time}</time>
   <strong className="k-type-ui">{title(event)}</strong>
   <span className="trip-event-venue k-type-caption"><Icon name="pin" size={15} inheritColor/>{event.venue}</span>
  </button>)}
 </Carousel>;
 return <section className="trip-facilities trip-events">
  <h2>Интересное у нас</h2>
  {isDesktop?<DesktopCarouselNavigation className="trip-events-navigation" itemCount={events.length} previousLabel="Предыдущие мероприятия" nextLabel="Следующие мероприятия">
   {posters}
  </DesktopCarouselNavigation>:posters}
  <BottomSheet open={!!selected} onOpenChange={open=>{if(!open)close();}} title={selected?title(selected):'Мероприятие'} snap={.86}>
   {selected&&<div className="sheet-body trip-event-details">
    <img src={eventPhoto(selected)} alt=""/>
    <div className="trip-event-facts">
     <time dateTime={selected.day+'T'+selected.time}><Icon name="calendar" size={20} inheritColor/>{formatTripDay(selected.day)} в {selected.time}</time>
     <span><Icon name="pin" size={20} inheritColor/>{selected.venue}</span>
    </div>
    <p>{selectPrototypeText(text,selected.description,editedEventCopy[selected.id].description)}</p>
    <Button dismissOnly onClick={close}>Понятно</Button>
   </div>}
  </BottomSheet>
 </section>;
}
