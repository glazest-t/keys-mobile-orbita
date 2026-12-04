import type {State,User} from '../state.ts';
import {catalog,dateLabel,type Commerce} from '../booking/model.ts';
import {canManageBooking} from '../booking/bookingShare.ts';
import {getPrototypeText,selectPrototypeText} from '../prototypeText.ts';
import {travelersTitleCopy} from '../travelers/copy.ts';
export const supportTopics=['Бронирование','Возврат','Аккаунт и безопасность','Приложение','Другое'] as const;
export type SupportRequest={id:string;topic:string;text:string;createdAt:string;status:'new';bookingId?:string;tripLabel?:string};
export type SupportDraft={topic:string;text:string;bookingId?:string};
export type SupportResponder='assistant'|'employee';
export type SupportMessage={id:string;role:'guest'|'support'|'system';text:string;at:string;responder?:SupportResponder;pendingReply?:true;unread?:true};
export type SupportProgress={phase:'waiting'|'checking';dueAt:number}|{phase:'assistant'|'employee'|'confirmation'|'resolved'};
export const supportMessageLimit=2000;
export const demoSupportEmployee='Мария';
export const demoSupportEstimates={waiting:'2–5 минут',checking:'15–30 минут'};
const demoSupportDelay={waiting:4_000,checking:6_000};

export const supportQuickReplies=[
 {
  label:'Не вижу бронь',message:'Не вижу бронь в поездках',pattern:/не вижу брон|не могу найти брон|ваучер|добавить брон/i,
  answer:'В «Поездках» нажмите «У меня есть бронь». Номер и код брони указаны в ваучере.',
  followUp:'Если бронь по-прежнему не добавляется, пришлите её номер и текст ошибки. По ним смогу проверить, что произошло.',
 },
 {
  label:'Изменить бронь',message:'Как изменить бронь?',pattern:/измен|перенес|перенос|даты/i,
  answer:'Откройте нужную бронь в «Поездках» и нажмите «Изменить». Там можно проверить доступные даты и условия изменения.',
  followUp:'Перед подтверждением новых дат вы увидите итоговую сумму. Если кнопки «Изменить» нет, пришлите номер брони и нужные даты. Проверю, какие варианты есть.',
 },
 {
  label:'Где мой возврат',message:'Где посмотреть возврат?',pattern:/возврат|вернуть деньги/i,
  answer:'Условия и сумму возврата можно посмотреть в деталях отменённой брони. Деньги возвращаются тем же способом, которым вы платили.',
  followUp:'Откройте отменённую бронь в «Поездках» и проверьте сумму возврата. Если деньги ещё не поступили, пришлите номер брони и дату отмены.',
 },
 {
  label:'Проблема с приложением',message:'В приложении что-то не работает',pattern:/не работ|ошибк|приложени/i,
  answer:'Напишите, на каком экране возникла проблема, что вы нажали и что увидели после этого.',
 },
] as const;

function supportAnswer(text:string){
 return supportQuickReplies.find(option=>option.pattern.test(text));
}

export function supportResponder(user:User):SupportResponder{
 const phase=user.supportProgress?.phase;
 if(phase)return phase==='assistant'||phase==='waiting'||phase==='resolved'?'assistant':'employee';
 return user.supportMessages?.some(message=>message.responder==='employee')?'employee':'assistant';
}

export function supportConversation(user:User):SupportMessage[]{
 const previous=(user.supportRequests??[]).map(({id,text,createdAt}):SupportMessage=>({id:'request:'+id,role:'guest',text,at:createdAt}));
 return [...previous,...(user.supportMessages??[])].sort((a,b)=>a.at.localeCompare(b.at));
}

export function latestUnreadSupportReply(user:User){
 return user.supportMessages?.filter(message=>message.unread).at(-1)?.id;
}

export function hasUnreadSupportReply(user:User){
 return user.supportMessages?.some(message=>message.unread)??false;
}

export function markSupportRead(state:State,owner:string,replyId:string):State{
 const user=state.users[owner];
 if(!user||state.activePhone!==owner||latestUnreadSupportReply(user)!==replyId)return state;
 const supportMessages=user.supportMessages?.map(message=>message.unread?{...message,unread:undefined}:message);
 return {...state,users:{...state.users,[owner]:{...user,supportMessages}}};
}

export function sendSupportMessage(state:State,owner:string,id:string,value:string,at=new Date().toISOString(),keepDraft=false):State{
 const user=state.users[owner];
 if(!user||state.activePhone!==owner)throw Error('Войдите в профиль');
 const messages=user.supportMessages??[];
 const messageId='guest:'+id;
 if(messages.some(message=>message.id===messageId))return state;
 const text=value.trim();
 if(!id||!text||text.length>supportMessageLimit)throw Error('Введите сообщение до 2 000 символов');
 const phase=user.supportProgress?.phase;
 const pendingReply=phase==='waiting'||phase==='checking'?undefined:true;
 const supportMessages:SupportMessage[]=[...messages,{id:messageId,role:'guest',text,at,pendingReply}];
 const supportProgress:SupportProgress|undefined=phase==='resolved'?{phase:'assistant'}:user.supportProgress;
 return {...state,users:{...state.users,[owner]:{...user,supportDraft:keepDraft?user.supportDraft:undefined,supportMessages,supportProgress}}};
}

export function replyToSupportMessage(state:State,owner:string,messageId:string,at=new Date().toISOString()):State{
 const user=state.users[owner],messages=user?.supportMessages??[];
 const message=messages.find(item=>item.id===messageId&&item.pendingReply);
 if(!user||state.activePhone!==owner||!message)return state;
 const responder=supportResponder(user);
 const reply=responder==='employee'?'Возьму вопрос в работу. Напишу сюда, когда будет результат.':
  supportAnswer(message.text)?.answer||'Расскажите, пожалуйста, подробнее. Если вопрос о брони, укажите её номер.';
 const supportMessages:SupportMessage[]=[
  ...messages.map(item=>(item===message||responder==='employee')&&item.pendingReply?{...item,pendingReply:undefined}:item),
  {id:'support:'+messageId,text:reply,role:'support',at,responder,unread:true},
 ];
 const supportProgress:SupportProgress|undefined=responder==='employee'?{phase:'checking',dueAt:Date.parse(at)+demoSupportDelay.checking}:user.supportProgress;
 return {...state,users:{...state.users,[owner]:{...user,supportMessages,supportProgress}}};
}

export function requestSupportEmployee(state:State,owner:string,at=new Date().toISOString()):State{
 const user=state.users[owner];
 if(!user||state.activePhone!==owner||user.supportProgress?.phase==='waiting'||supportResponder(user)==='employee')return state;
 const supportMessages:SupportMessage[]=[
  ...(user.supportMessages??[]).map(message=>message.pendingReply?{...message,pendingReply:undefined}:message),
  {id:'support-wait:'+at,role:'system',text:'Передали диалог сотруднику',at},
 ];
 return {...state,users:{...state.users,[owner]:{...user,supportMessages,supportProgress:{phase:'waiting',dueAt:Date.parse(at)+demoSupportDelay.waiting}}}};
}

export function connectSupportEmployee(state:State,owner:string,at=new Date().toISOString()):State{
 const user=state.users[owner];
 if(!user||state.activePhone!==owner||supportResponder(user)==='employee')return state;
 const messages=user.supportMessages??[],hasQuestion=messages.some(message=>message.role==='guest');
 const supportProgress:SupportProgress=hasQuestion?{phase:'checking',dueAt:Date.parse(at)+demoSupportDelay.checking}:{phase:'employee'};
 const welcome:SupportMessage={
  id:'employee-connected:'+at,role:'support',responder:'employee',
  text:hasQuestion?`Здравствуйте! Я ${demoSupportEmployee}, подключилась к диалогу. Возьму вопрос в работу и напишу сюда, когда будет результат.`:
   `Здравствуйте! Я ${demoSupportEmployee} из поддержки «Ключей». Расскажите, с чем помочь.`,
  at,unread:true,
 };
 return {...state,users:{...state.users,[owner]:{...user,supportProgress,supportMessages:[...messages,welcome]}}};
}

export function advanceSupportProgress(state:State,owner:string,dueAt:number,now=Date.now()):State{
 const user=state.users[owner],progress=user?.supportProgress;
 if(!user||state.activePhone!==owner||!progress||!('dueAt' in progress)||progress.dueAt!==dueAt||dueAt>now)return state;
 const at=new Date(now).toISOString();
 if(progress.phase==='waiting')return connectSupportEmployee(state,owner,at);
 const messages=user.supportMessages??[];
 const answer=messages.filter(message=>message.role==='guest').map(message=>supportAnswer(message.text)).filter(Boolean).at(-1);
 const followUp=answer&&'followUp' in answer?answer.followUp:undefined;
 const update:SupportMessage={
  id:'employee-update:'+dueAt,role:'support',responder:'employee',at,unread:true,
  text:followUp||'Мне нужно уточнить детали. Напишите, пожалуйста, что произошло и на каком шаге.',
 };
 const phase=followUp?'confirmation':'employee';
 return {...state,users:{...state.users,[owner]:{...user,supportMessages:[...messages,update],supportProgress:{phase}}}};
}

export function confirmSupportResolution(state:State,owner:string,resolved:boolean,at=new Date().toISOString()):State{
 const user=state.users[owner];
 if(!user||state.activePhone!==owner||user.supportProgress?.phase!=='confirmation')return state;
 const message:SupportMessage=resolved
  ?{id:'support-resolved:'+at,role:'system',text:'Вопрос решён',at}
  :{id:'employee-continues:'+at,role:'support',responder:'employee',text:'Продолжим. Расскажите, что не получилось.',at,unread:true};
 return {...state,users:{...state.users,[owner]:{...user,supportMessages:[...(user.supportMessages??[]),message],supportProgress:{phase:resolved?'resolved':'employee'}}}};
}

export function submitSupport(s:State,c:Commerce,owner:string,id:string,input:SupportDraft,now=new Date().toISOString()):State{
 const user=s.users[owner];if(!user||s.activePhone!==owner)throw Error('Войдите в профиль');
 if(user.supportRequests?.some(r=>r.id===id))return s;
 if(!id||!supportTopics.includes(input.topic as typeof supportTopics[number]))throw Error('Выберите тему');
 const text=input.text.trim();if(text.length<10||text.length>2000)throw Error('Опишите вопрос: от 10 до 2000 символов');
 const booking=input.bookingId?c.bookings.find(b=>b.id===input.bookingId&&canManageBooking(c,owner,b)):undefined;
 if(input.bookingId&&!booking)throw Error('Поездка недоступна. Выберите другую');
 const request:SupportRequest={id,topic:input.topic,text,createdAt:now,status:'new',...(booking?{bookingId:booking.id,tripLabel:`${catalog.hotels.find(h=>h.id===booking.draft.hotelId)?.name} · ${dateLabel(booking.draft.search)}`}:{})};
 return {...s,users:{...s.users,[owner]:{...user,supportDraft:undefined,supportRequests:[request,...(user.supportRequests||[])]}}};
}
export const helpArticles=[
 {id:'change',category:'Бронирование',title:'Как изменить или отменить бронь',text:'Откройте детали брони в «Поездках». Там можно изменить даты и гостей или отменить бронирование. Перед подтверждением будут показаны новый итог, возврат или удержание. Бесплатная отмена проживания доступна за 3 дня до заезда; позже удерживается стоимость одной ночи.',action:'К поездкам',route:'trips'},
 {id:'door',category:'Проживание',title:'Как открыть дверь номера',text:'Цифровой ключ появляется после заселения. Нажмите «Открыть дверь» и дождитесь результата. Если открытие не удалось, повторите попытку или обратитесь к сотруднику отеля.',action:'К поездкам',route:'trips'},
 {id:'points',category:'Баллы',title:'Чем отличаются баллы отеля и «Ключей»',text:'Баллы «Ключей» и отеля хранятся раздельно. При бронировании можно списать максимум доступного в пределах стоимости заказа или сохранить баллы. Баллы отеля действуют только в его программе. С Friendly Rate можно использовать баллы «Ключей», а программа отеля не суммируется.',action:'Мои выгоды',route:'rewards'},
 {id:'refund',category:'Бронирование',title:'Где посмотреть возврат',text:'Результат отмены проживания доступен в деталях брони и истории поездок. Денежная часть возвращается исходным способом, а баллы — в тот кошелёк, из которого они были списаны. Возврат за услуги зависит от условий конкретной услуги отеля.',action:'История поездок',route:'profile-history'},
 {id:'traveler',category:'Аккаунт',get title(){return selectPrototypeText(getPrototypeText(),'Как добавить путешественника','Как добавить данные гостя');},get text(){return `В профиле откройте «${this.action}» и добавьте человека. Имя, фамилия и телефон обязательны. Эти данные можно использовать для будущих бронирований. Добавление человека не выдаёт ему доступ к вашим поездкам и ключам.`;},get action(){return selectPrototypeText(getPrototypeText(),...travelersTitleCopy);},route:'travelers'},
 {id:'notifications',category:'Аккаунт',title:'Как настроить уведомления',text:'В профиле можно выбрать каналы и темы уведомлений, а также тихие часы. Для писем укажите почту основного путешественника. История уведомлений доступна по колокольчику; важная информация о поездке остаётся в приложении.',action:'Настроить уведомления',route:'profile-notifications'},
 {id:'times',category:'Проживание',title:'Как изменить время заезда и выезда',text:'При оформлении брони выберите время в блоке «Заезд и выезд» — итог обновится. После бронирования доступные варианты можно добавить к поездке. Стоимость раннего заезда оплачивается при заселении, позднего выезда — при выезде.',action:'К поездкам',route:'trips'},
 {id:'access',category:'Аккаунт',title:'Не узнаю устройство в списке',text:'Откройте «Безопасность и доступ», проверьте список устройств и завершите незнакомый сеанс.',action:'Устройства и сеансы',route:'profile-sessions'},
];
