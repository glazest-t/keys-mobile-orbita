import {createContext,useContext,useEffect,useLayoutEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import {FlowStack,KeyboardInput,MobileScroll,useKeyboard,type FlowScreen} from '../mobile';
import {Icon,IconButton} from '../ui';
import type {State,User} from '../state';
import {interactionMotion} from '../interactions';
import {advanceSupportProgress,confirmSupportResolution,demoSupportEmployee,demoSupportEstimates,latestUnreadSupportReply,markSupportRead,replyToSupportMessage,requestSupportEmployee,sendSupportMessage,supportConversation,supportMessageLimit,supportQuickReplies,supportResponder,type SupportMessage,type SupportProgress,type SupportResponder} from './support';
import '../booking/trip-chat.css';
import './support.css';

const title='Поддержка «Ключей»';
const responderLabel:Record<SupportResponder,string>={assistant:'ИИ-помощник',employee:'Сотрудник'};
const time=new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit'});
const day=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'});
const dateLabel=(at:string)=>{
 const date=day.format(new Date(at));
 return date===day.format(new Date())?'Сегодня':date;
};

type Props={user:User;setState:Dispatch<SetStateAction<State>>;onBack:()=>void};
type Dialogue={messages:SupportMessage[];responder:SupportResponder;phase:SupportProgress['phase'];text:string;change:(value:string)=>void;send:(preset?:string)=>void;onBack:()=>void;onConnect:()=>void;onResolution:(resolved:boolean)=>void};
const SupportDialogue=createContext<Dialogue>(null!);

export function SupportReplies({user,setState}:Pick<Props,'user'|'setState'>){
 const owner=user.phone,pending=user.supportMessages?.find(message=>message.pendingReply)?.id;
 const progress=user.supportProgress,dueAt=progress&&'dueAt' in progress?progress.dueAt:undefined;
 useEffect(()=>{
  if(!pending)return;
  const timer=setTimeout(()=>setState(state=>replyToSupportMessage(state,owner,pending)),interactionMotion.chatReplyMs);
  return ()=>clearTimeout(timer);
 },[owner,pending,setState]);
 useEffect(()=>{
  if(dueAt===undefined)return;
  const timer=setTimeout(()=>setState(state=>advanceSupportProgress(state,owner,dueAt)),Math.max(1,dueAt-Date.now()+1));
  return ()=>clearTimeout(timer);
 },[owner,dueAt,setState]);
 return null;
}

function Header(){
 const {onBack,responder,phase}=useContext(SupportDialogue);
 const status=phase==='waiting'?'Ждём сотрудника':phase==='resolved'?'Вопрос решён':responder==='employee'?`${demoSupportEmployee} · Сотрудник`:responderLabel.assistant;
 return <div className="app-header support-chat-header">
  <IconButton name="back" label="Назад в профиль" onClick={onBack}/>
  <div className="support-chat-heading">
   <span className="header-title" role="heading" aria-level={1}>{title}</span>
   <span className="hotel-chat-assistant-label" role="status">{status}</span>
  </div>
  <span className="header-spacer" aria-hidden="true"/>
 </div>;
}

function ConversationActions(){
 const {messages,responder,phase,onConnect,onResolution,send}=useContext(SupportDialogue);
 const waiting=phase==='waiting',checking=phase==='checking',resolved=phase==='resolved';
 const showTopics=resolved||(!messages.some(message=>message.role==='guest')&&phase==='assistant');
 return <>
  {(waiting||checking)&&<div className="support-conversation-status" role="status">
   <strong>{waiting?`Сотрудник ответит примерно через ${demoSupportEstimates.waiting}`:'Проверяем ваш вопрос'}</strong>
   <p>{waiting?'Можете выйти из чата. Ответ появится здесь.':`Напишем сюда примерно через ${demoSupportEstimates.checking}.`}</p>
  </div>}
  {showTopics&&<div className="hotel-chat-prompts support-quick-replies" role="group" aria-label="Быстрые вопросы">
   {supportQuickReplies.map(option=><button type="button" key={option.label} onClick={()=>send(option.message)}>{option.label}</button>)}
  </div>}
  {responder==='assistant'&&!waiting&&!resolved&&<button type="button" className="chat-context-action support-chat-handoff" onClick={onConnect}>Позвать сотрудника</button>}
  {phase==='confirmation'&&<div className="support-resolution">
   <p>Удалось решить вопрос?</p>
   <div className="hotel-chat-prompts support-quick-replies" role="group" aria-label="Удалось решить вопрос">
    <button type="button" onClick={()=>onResolution(true)}>Да, помогло</button>
    <button type="button" onClick={()=>onResolution(false)}>Нужна ещё помощь</button>
   </div>
  </div>}
 </>;
}

function Messages(){
 const {messages,responder,phase}=useContext(SupportDialogue);
 const log=useRef<HTMLElement>(null);
 useLayoutEffect(()=>{
  const scroll=log.current?.closest('.mobile-scroll');
  if(scroll)scroll.scrollTop=scroll.scrollHeight;
 },[messages.length,phase]);
 return <MobileScroll className="record-scroll">
  <section ref={log} className="hotel-chat-messages" role="log" aria-label="Переписка с поддержкой" aria-live="polite">
   <article className="hotel-chat-message" aria-label={responderLabel.assistant}><p>Здравствуйте! Чем можем помочь?</p></article>
   {messages.map((message,index)=>{
    const date=dateLabel(message.at);
    const author=message.role==='guest'?'Вы':message.responder==='employee'?demoSupportEmployee:responderLabel.assistant;
    return <div className="hotel-chat-entry" key={message.id}>
     {(index===0||date!==dateLabel(messages[index-1].at))&&<div className="hotel-chat-date">{date}</div>}
     {message.role==='system'?<p className="hotel-chat-date support-system-message">{message.text}</p>:
     <article className={'hotel-chat-message '+message.role} aria-label={author}>
      {message.responder==='employee'&&<strong className="support-message-author">{author}</strong>}
      <p>{message.text}</p>
      <time dateTime={message.at}>{time.format(new Date(message.at))}</time>
     </article>}
    </div>;
   })}
   {messages.some(message=>message.pendingReply)&&<div className="hotel-chat-typing" role="status">
    <span className="chat-typing-dots" aria-hidden="true"><i/><i/><i/></span>{responder==='employee'?demoSupportEmployee:responderLabel.assistant} печатает
   </div>}
   <ConversationActions/>
  </section>
 </MobileScroll>;
}

function Composer(){
 const {text,change,send}=useContext(SupportDialogue);
 const keyboard=useKeyboard();
 return <div className="hotel-chat-composer">
  <form onSubmit={event=>{event.preventDefault();send();}}>
   <KeyboardInput aria-label="Сообщение в поддержку" placeholder="Сообщение" value={text} onChange={event=>change(event.target.value)} onBlur={()=>keyboard.hide()} maxLength={supportMessageLimit} enterKeyHint="send"/>
   <button className="chat-send" type="submit" aria-label="Отправить сообщение" disabled={!text.trim()} onPointerDown={event=>event.preventDefault()}>
    <Icon name="back" size={20} inheritColor/>
   </button>
  </form>
 </div>;
}

const screen:FlowScreen={id:'support-chat',headerHeight:58,header:()=> <Header/>,footerHeight:72,footer:()=> <Composer/>,render:()=> <Messages/>};

export function SupportChat({user,setState,onBack}:Props){
 const owner=user.phone;
 const keyboard=useKeyboard();
 const [text,setText]=useState(user.supportDraft?.text.slice(0,supportMessageLimit)??'');
 const replyId=latestUnreadSupportReply(user);
 useEffect(()=>{
  if(!replyId)return;
  const read=()=>{if(document.visibilityState==='visible')setState(state=>markSupportRead(state,owner,replyId));};
  read();
  document.addEventListener('visibilitychange',read);
  return ()=>document.removeEventListener('visibilitychange',read);
 },[owner,replyId,setState]);
 function change(value:string){
  setText(value);
  setState(state=>{
   const current=state.users[owner];
   if(!current||state.activePhone!==owner)return state;
   return {...state,users:{...state.users,[owner]:{...current,supportDraft:value?{topic:'Приложение',text:value}:undefined}}};
  });
 }
 function send(preset?:string){
  const value=(preset??text).trim();
  if(!value||value.length>supportMessageLimit)return;
  const id=crypto.randomUUID(),at=new Date().toISOString();
  setState(state=>state.users[owner]&&state.activePhone===owner?sendSupportMessage(state,owner,id,value,at,preset!==undefined):state);
  if(preset===undefined)setText('');
  keyboard.hide();
 }
 function connect(){
  const at=new Date().toISOString();
  setState(state=>requestSupportEmployee(state,owner,at));
  keyboard.hide();
 }
 const responder=supportResponder(user),phase=user.supportProgress?.phase??responder;
 return <SupportDialogue.Provider value={{messages:supportConversation(user),responder,phase,text,change,send,onConnect:connect,onBack:()=>{keyboard.hide();onBack();},onResolution:resolved=>{
  const at=new Date().toISOString();
  setState(state=>confirmSupportResolution(state,owner,resolved,at));
 }}}>
  <div className="record-flow hotel-chat-flow support-chat-flow"><FlowStack initial={screen}/></div>
 </SupportDialogue.Provider>;
}
