import {photosForHotel} from './hotelFacilityPhotos.ts';
import {MANTERA_COVER} from './presentation.ts';
import type {ChatAction,TripMessage} from './trip.ts';

export const agentExamples=[
 {id:'text',label:'Только текст',question:'Как подключиться к Wi-Fi?'},
 {id:'photo',label:'Текст и одно фото',question:'Как выглядит лобби отеля?'},
 {id:'gallery',label:'Текст и несколько фото',question:'Покажите бассейн и спа'},
 {id:'action',label:'Текст, фото и кнопка',question:'Где проходит завтрак? Покажите фото'},
 {id:'blocks',label:'Несколько блоков с кнопками',question:'Как провести утро в отеле?'},
 {id:'staff',label:'Передача сотруднику',question:'Можно оставить багаж после выезда? Позовите сотрудника'},
] as const;

export type ChatPhoto={src:string;label:string};
export type ChatBlock={title?:string;text:string;photos?:ChatPhoto[];action?:ChatAction};
export type AgentAnswer=ChatBlock & {blocks?:ChatBlock[];handoff?:'waiting'|'joined'|'resumed'};

const images=(sources:string[],label:string)=>sources.map(src=>({src,label}));

/** These examples describe the facilities of the Mantera demo booking only. */
export function manteraAnswer(question:string,breakfast?:ChatBlock):AgentAnswer|undefined{
 const photos=photosForHotel('orbit-sea');
 if(/лобби|вестибюл/.test(question)){
  return {text:'Так выглядит лобби. Рядом со стойкой регистрации можно отдохнуть с дороги.',
   photos:[{src:MANTERA_COVER,label:'Лобби отеля Mantera Resort & Congress'}]};
 }
 if(/провести утро|заняться утром|планы на утро/.test(question)){
  return {
   text:'Можно начать утро с завтрака, а потом отдохнуть в спа.',
   blocks:[
    {title:'Завтрак в «Гренадине»',text:'На первом этаже с 7:00 до 11:00 накрывают шведский стол. Есть детское меню.',
     photos:images(photos.breakfast,'Шведский стол'),action:'breakfast'},
    {title:'Бассейн и спа',text:'Поплавайте в тёплом бассейне или сходите в хаммам. Спа-программу можно выбрать в услугах отеля.',
     photos:[{src:photos.pool[0],label:'Крытый бассейн'},{src:photos.spa[0],label:'Хаммам'}],action:'services'},
   ],
  };
 }
 if(/бассейн|аквазон|аква-зон/.test(question)){
  return {text:'В отеле есть крытый бассейн с подогревом. После плавания можно заглянуть в хаммам или сауну.',
   photos:[...images(photos.pool,'Крытый бассейн'),{src:photos.spa[0],label:'Хаммам'},{src:photos.spa[1],label:'Сауна'}]};
 }
 if(breakfast&&/завтрак/.test(question))return {...breakfast,photos:[{src:photos.restaurant[0],label:'Зал ресторана'},...images(photos.breakfast,'Шведский стол')]};
}

export const staffName='Анна';
export const resumeAssistant='Вернуться к ИИ-помощнику';
export const requestsStaff=(text:string)=>/сотрудник|оператор|администратор|(?:позовите|позвать|подключите) человека|с человеком/i.test(text);
export const waitingForStaff=(question:string):AgentAnswer=>({
 text:/багаж|чемодан/i.test(question)
  ?'Позову администратора. Передам нашу переписку, чтобы вам не пришлось повторять вопрос про багаж.'
  :'Запрос на подключение сотрудника создан. Сотрудник увидит нашу переписку и ответит здесь.',
 handoff:'waiting',
});

export function chatResponder(messages:TripMessage[]){
 let status:TripMessage['handoff'];
 for(let i=messages.length-1;i>=0&&!status;i--)status=messages[i].handoff;
 return status==='joined'?'staff':status==='waiting'?'waiting':'assistant';
}

/** The handoff has two distinct events. No reply is attributed to staff while waiting. */
export function answerMessages(messages:TripMessage[],id:string,at:string,answer:(text:string)=>AgentAnswer){
 const pending=messages.find(m=>m.id===id);
 if(!pending||pending.replyState!=='pending'||messages.some(m=>m.replyTo===id))return messages;
 const responder=chatResponder(messages);
 const joining=pending.handoff==='waiting';
 if(responder==='waiting'&&!joining)return messages;
 const resume=responder==='staff'&&pending.text===resumeAssistant;
 const staff=joining||responder==='staff'&&!resume;
 let content:AgentAnswer;
 if(joining){
  const question=messages.find(m=>m.id===pending.replyTo)?.text||'';
  content={handoff:'joined',text:/багаж|чемодан/i.test(question)
   ?'Здравствуйте! Да, после выезда можно оставить багаж в камере хранения до конца дня. Подойдите к стойке регистрации, я помогу.'
   :'Здравствуйте! Я Анна, администратор отеля. Вижу вашу переписку и готова помочь.'};
 }else if(resume){
  content={handoff:'resumed',text:'Я снова на связи. Что ещё подсказать об отеле?'};
 }else if(staff){
  const text=/спасибо|благодарю/i.test(pending.text)?'Пожалуйста! Если появятся вопросы, пишите сюда.'
   :/багаж|чемодан|хранени/i.test(pending.text)?'Багаж можно оставить у стойки регистрации до конца дня. Мы выдадим вам номерок.'
   :'Спасибо, уточню детали и напишу вам в этом чате.';
  content={text};
 }else{
  content=answer(pending.text);
 }
 const role=staff?'staff':'assistant';
 const reply:TripMessage={id:role+':'+id,role,replyTo:id,at,...content};
 if(content.handoff==='waiting')reply.replyState='pending';
 return [...messages.map(m=>m.id===id?{...m,replyState:'answered' as const}:m),reply];
}
