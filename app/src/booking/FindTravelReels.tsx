import {useState} from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {PlayIcon} from '@radix-ui/react-icons';
import {DeferredImage} from '../DeferredImage';
import {isDesktop} from '../desktop/surface';
import {Carousel,useMobileDevice,useScreenPortal} from '../mobile';
import {Button,Icon} from '../ui';
import {DesktopCarouselNavigation} from './DesktopCarouselNavigation';
import {formatMoney,type Search} from './model';
import type {Offer,Reel} from './travelReels';
import {compactDates,guestCountLabel} from './search';
import './travel-reels.css';

type Props={search:Search;onBook:(offer:Offer)=>void};

function ReelCard({reel,search,onBook}:Props & {reel:Reel}){
 const {screenRef}=useScreenPortal();
 const {device}=useMobileDevice();
 const [failed,setFailed]=useState(false);
 const {hotelId,title,author,offer}=reel;
 const media=import.meta.env.BASE_URL+'assets/travel-reels/'+hotelId;
 const {h,q}=offer;
 return <Dialog.Root onOpenChange={open=>{if(open)setFailed(false);}}>
  <Dialog.Trigger asChild>
   <button type="button" className="travel-reel-card" aria-label={`Смотреть «${title}» — ${author}, ${h.name}`}>
    <DeferredImage src={media+'.jpg'} alt="" draggable={false}/>
    <span className="travel-reel-duration"><PlayIcon width={16} height={16}/>0:12</span>
    <span className="travel-reel-copy">
     <span className="travel-reel-city"><Icon name="pin" size={16} inheritColor/>{h.city}</span>
     <strong>{title}</strong>
     <span className="travel-reel-author">{author}</span>
    </span>
   </button>
  </Dialog.Trigger>
  <Dialog.Portal container={screenRef.current??undefined}>
   <Dialog.Overlay className={'travel-reel-overlay'+(isDesktop?' is-desktop':'')}/>
   <Dialog.Content className={'keys-app travel-reel-player'+(isDesktop?' is-desktop':'')} aria-describedby={undefined}>
    <div className="travel-reel-video">
     {failed?<p role="status">Не удалось загрузить видео</p>:
      <video aria-label={title} controls playsInline autoPlay muted poster={media+'.jpg'} src={media+'.mp4'} onError={()=>setFailed(true)}>
       <track default kind="captions" src={media+'.vtt'} srcLang="ru" label="Русский"/>
      </video>}
     <div className="travel-reel-toolbar" style={{paddingTop:Math.max(14,device.geometry.safeArea.top+4)}}>
      <span>{author}</span>
      <Dialog.Close aria-label="Закрыть видео"><Icon name="close" size={22} inheritColor/></Dialog.Close>
     </div>
    </div>
    <div className="travel-reel-booking">
     <Dialog.Title>{h.name}</Dialog.Title>
     <p>{h.city} · {compactDates(search)} · {guestCountLabel(search)}</p>
     <Button type="button" onClick={()=>onBook(offer)}>Выбрать номер · от {formatMoney(q.lodgingMinor)}</Button>
    </div>
   </Dialog.Content>
  </Dialog.Portal>
 </Dialog.Root>;
}

export function FindTravelReels({reels,search,onBook}:Props & {reels:Reel[]}){
 if(!reels.length)return null;
 const content=<>
  <header className="find-hotel-heading">
   <h2 id="travel-reels-title">Отели глазами блогеров</h2>
  </header>
  <Carousel ariaLabel="Видеообзоры отелей" className="travel-reels-rail" contentClassName="travel-reels-track">
   {reels.map(reel=><ReelCard key={reel.hotelId} {...{reel,search,onBook}}/>)}
  </Carousel>
 </>;
 return <section className="find-section find-feature-section travel-reels" aria-labelledby="travel-reels-title">
  {isDesktop?<DesktopCarouselNavigation className="find-hotel-navigation" itemCount={reels.length}
   previousLabel="Предыдущие видео" nextLabel="Следующие видео" hideUnavailable>
   {content}
  </DesktopCarouselNavigation>:content}
 </section>;
}
