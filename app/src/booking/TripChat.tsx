import {tripEditorialText} from '../../../prototype/domain/tripEditorialText.mjs';
import {useNovember} from '../usePrototypeVariant';
import {createContext,useContext,useEffect,useLayoutEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import {FlowStack,MobileScroll,Carousel,KeyboardInput,useKeyboard,type FlowScreen} from '../mobile';
import {Icon,IconButton} from '../ui';
import {catalog,type Booking,type Commerce} from './model';
import {type TripMessage,type ChatAction} from './trip';
import {readChat,sendChatMessage,threadMessages} from './chatThreads';
import {hotelPhone} from './hotelContacts';
import {scopedNotices} from './notifications';
import {FullscreenPhotoGallery} from './FullscreenPhotoGallery';
import {chatResponder,resumeAssistant,staffName,type ChatBlock,type ChatPhoto} from './hotelAgent';
import './trip-chat.css';
type Props={booking?:Booking;hotelId?:string;commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;actor:string;onBack:()=>void;onNavigate:(route:string)=>void};
type ContextValue=Props&{hotelId:string;messages:TripMessage[];responder:ReturnType<typeof chatResponder>;text:string;setText:(v:string)=>void;send:(preset?:string)=>void;error:string};
const Context=createContext<ContextValue|null>(null),useChat=()=>useContext(Context)!;
const actionLabel:Record<ChatAction,string>={hotel:tripEditorialText("ПР-191", 'Посмотреть отель', "Посмотреть"),breakfast:'Посмотреть завтрак',services:'Открыть услуги',route:'Построить маршрут',guide:'Как заселиться'};
const time=(at:string)=>new Date(at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
function dateLabel(at:string){const d=new Date(at);return d.toDateString()===new Date().toDateString()?'Сегодня':d.toLocaleDateString('ru-RU',{day:'numeric',month:'long'});}
function Header(){const november=useNovember();const c=useChat(),keyboard=useKeyboard(),hotelId=c.hotelId,phone=hotelPhone(hotelId),unread=scopedNotices(c.commerce,c.actor,hotelId).filter(n=>!n.read).length;return <header className="hotel-chat-header"><IconButton name="back" label="Назад" onClick={c.onBack}/><div className="hotel-chat-identity"><strong>{catalog.hotels.find(h=>h.id===hotelId)?.name}</strong><span className="hotel-chat-assistant-label" role="status" data-responder={c.responder}>{c.responder==='staff'?staffName+' · сотрудник отеля':c.responder==='waiting'?'Подключаем сотрудника…':tripEditorialText("ПР-192", "ИИ-ассистент", "ИИ-помощник")}</span></div><div className="hotel-chat-actions">{phone&&<a className="k-icon-button" href={'tel:'+phone} aria-label="Позвонить в отель" onClick={()=>keyboard.hide()}><Icon name="phone" size={20}/></a>}{!november&&<span className="notification-trigger"><IconButton name="bell" label="Уведомления отеля" onClick={()=>{keyboard.hide();c.onNavigate('notifications');}}/>{unread>0&&<span className="notification-count" aria-hidden="true">{Math.min(99,unread)}</span>}</span>}</div></header>;}

function MessagePhotos({photos}:{photos:ChatPhoto[]}){
 const [selected,setSelected]=useState<number|null>(null);
 const keyboard=useKeyboard();
 const visible=photos.slice(0,3);
 return <>
  <div className="hotel-response-photos" data-count={visible.length} role="group" aria-label="Фотографии">
   {visible.map(({src,label},index)=><button type="button" key={src}
     aria-label={`Открыть фото ${index+1} из ${photos.length}. ${label}`}
     onClick={()=>{keyboard.hide();setSelected(index);}}>
    <img src={src} alt={label} draggable={false}/>
    {index===visible.length-1&&photos.length>visible.length&&<span aria-hidden="true">+{photos.length-visible.length}</span>}
   </button>)}
  </div>
  {selected!==null&&<FullscreenPhotoGallery title="Фотографии отеля" subject="отеля" photos={photos} selected={selected} onSelect={setSelected}/>}
 </>;
}

function ResponseBlock({block,message,last}:{block:ChatBlock;message:TripMessage;last:boolean}){
 const c=useChat(),{title,text,photos,action}=block;
 const staff=message.role==='staff',guest=!staff&&message.role!=='assistant';
 const author=guest?'Вы':staff?staffName:tripEditorialText("ПР-192", "ИИ-ассистент", "ИИ-помощник");
 const available=action==='hotel'||action==='route'||c.booking?.operation.status==='confirmed'&&c.booking.stay?.status!=='checked_out';
 return <article className={'hotel-chat-message '+(guest?'guest':'assistant')+(photos?.length?' hotel-response-media':'')} aria-label={author}>
  {staff&&<strong className="hotel-response-staff">{staffName}</strong>}
  {title&&<strong className="hotel-response-title">{title}</strong>}
  <p>{text}</p>
  {!!photos?.length&&<MessagePhotos photos={photos}/>}
  {action&&available&&<button type="button" className="chat-context-action"
    onClick={()=>c.onNavigate(action==='hotel'?'chat-open-hotel':'trip-'+action)}>
    {actionLabel[action]}<Icon name="chevron-right" size={16} inheritColor/>
  </button>}
  {last&&<time dateTime={message.at}>{time(message.at)}</time>}
 </article>;
}

function Messages(){
 const c=useChat(),main=useRef<HTMLElement>(null),stick=useRef(true),messages=c.messages;
 const last=messages.at(-1),waiting=c.responder==='waiting';
 const pending=messages.some(m=>m.replyState==='pending');
 useEffect(()=>{
  const scroll=main.current?.closest('.mobile-scroll');
  if(!scroll)return;
  const track=()=>{stick.current=scroll.scrollHeight-scroll.clientHeight-scroll.scrollTop<96;};
  scroll.addEventListener('scroll',track);
  const resize=new ResizeObserver(()=>{if(stick.current)scroll.scrollTop=scroll.scrollHeight;});
  resize.observe(scroll);
  return()=>{scroll.removeEventListener('scroll',track);resize.disconnect();};
 },[]);
 useLayoutEffect(()=>{
  const scroll=main.current?.closest('.mobile-scroll');
  if(!scroll||!stick.current&&last?.role!=='guest')return;
  // Keep the question visible above the first photo instead of opening midway through a reply.
  const entries=main.current?.querySelectorAll<HTMLElement>('.hotel-chat-entry');
  const request=entries?.[entries.length-2];
  const start=(last?.blocks||last?.photos)&&request?.querySelector('.guest')?request:null;
  scroll.scrollTop=start?scroll.scrollTop+start.getBoundingClientRect().top-scroll.getBoundingClientRect().top-12:scroll.scrollHeight;
  stick.current=scroll.scrollHeight-scroll.clientHeight-scroll.scrollTop<96;
 },[last?.id,pending]);
 return <MobileScroll className="record-scroll"><main ref={main} className="hotel-chat-messages" role="log" aria-label="Переписка с отелем" aria-live="polite" aria-relevant="additions text">
  <div className="hotel-chat-date">{messages.length?dateLabel(messages[0].at):'Сегодня'}</div>
  <article className="hotel-chat-message assistant"><p>Здравствуйте! Подскажу время заезда, условия завтрака и доступные услуги. Что вас интересует?</p></article>
  {messages.map((m,i)=><div className="hotel-chat-entry" key={m.id}>
   {i>0&&dateLabel(messages[i-1].at)!==dateLabel(m.at)&&<div className="hotel-chat-date">{dateLabel(m.at)}</div>}
   {m.handoff==='joined'&&<div className="hotel-chat-transfer">{staffName} подключилась к чату</div>}
   {m.handoff==='resumed'&&<div className="hotel-chat-transfer">Снова отвечает ИИ-помощник</div>}
   {(m.blocks||[m]).map((block,index)=><ResponseBlock key={index} block={block} message={m} last={index===(m.blocks?.length||1)-1}/>)}
  </div>)}
  {pending&&<div className="hotel-chat-typing" role="status">
   <span className="chat-typing-dots" aria-hidden="true"><i/><i/><i/></span>
   {waiting?'Ждём ответа сотрудника':c.responder==='staff'?staffName+' печатает':tripEditorialText("ПР-193", "Ассистент печатает", "Помощник печатает")}
  </div>}
 </main></MobileScroll>;
}

function Composer(){
 const c=useChat(),keyboard=useKeyboard();
 const prompts=c.responder==='staff'?[resumeAssistant,'Спасибо!']:['Позвать сотрудника',...(c.booking?
  ['Поздний выезд','Где парковка?','Условия завтрака','Как добраться?']:
  ['Условия завтрака','Как добраться?','Какие есть номера?'])];
 return <div className="hotel-chat-composer">
  {c.responder==='waiting'?<div className="hotel-chat-wait">Можно продолжать писать в чат</div>:
   <Carousel key={c.responder} ariaLabel="Быстрые вопросы" contentClassName="hotel-chat-prompts">
    {prompts.map(prompt=><button type="button" className="chat-prompt" key={prompt} onPointerDown={e=>e.preventDefault()} onClick={()=>c.send(prompt)}>{prompt}</button>)}
   </Carousel>}
  <form onSubmit={e=>{e.preventDefault();c.send();}}>
   <KeyboardInput aria-label="Сообщение отелю" placeholder="Сообщение" value={c.text} maxLength={1000} enterKeyHint="send" onChange={e=>c.setText(e.target.value)} onBlur={()=>keyboard.hide()}/>
   <button className="chat-send" type="submit" aria-label="Отправить сообщение" disabled={!c.text.trim()} onPointerDown={e=>e.preventDefault()}><Icon name="back" size={20} inheritColor/></button>
  </form>
  <p className="field-error" role={c.error?'alert':undefined}>{c.error}</p>
 </div>;
}
function chatScreen():FlowScreen{return {id:'hotel-chat',headerHeight:76,header:()=> <Header/>,footerHeight:142,footer:()=> <Composer/>,render:()=> <Messages/>};}
export function TripChat(props:Props){
 const hotelId=props.booking?.draft.hotelId||props.hotelId!,target={hotelId,bookingId:props.booking?.id},draftKey=props.actor+':'+(props.booking?.id||'hotel:'+hotelId),text=props.commerce.chatDrafts?.[draftKey]||'',[error,setError]=useState(''),keyboard=useKeyboard();
 const messages=threadMessages(props.commerce,props.actor,target);
 const setText=(value:string)=>{setError('');props.setCommerce(s=>({...s,chatDrafts:{...s.chatDrafts,[draftKey]:value}}));};
 const send=(preset?:string)=>{try{const message=preset??text,id=crypto.randomUUID();sendChatMessage(props.commerce,props.actor,target,message,id);props.setCommerce(s=>({...sendChatMessage(s,props.actor,target,message,id),chatDrafts:preset===undefined?{...s.chatDrafts,[draftKey]:''}:s.chatDrafts}));setError('');keyboard.hide();}catch(e){setError((e as Error).message);}};
 useEffect(()=>props.setCommerce(s=>{try{return readChat(s,props.actor,target);}catch{return s;}}),[props.actor,props.booking?.id,hotelId,messages.at(-1)?.id,props.setCommerce]);
 return <Context.Provider value={{...props,hotelId,messages,responder:chatResponder(messages),text,setText,send,error}}><div className="record-flow hotel-chat-flow hotel-dialog"><FlowStack initial={chatScreen()}/></div></Context.Provider>;
}
