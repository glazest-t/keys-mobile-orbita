import {severnayaImage,severnayaRestaurant} from './severnaya.ts';
import {houseImage,prechistenkaRestaurant} from './prechistenka.ts';
import {mirasImage} from './miras.ts';
import {photosForHotel} from './hotelFacilityPhotos.ts';
import {MANTERA_LOBBY} from './manteraPhotos.ts';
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

export function severnayaAnswer(question:string,breakfast?:ChatBlock):AgentAnswer|undefined{
 const dining=[{src:severnayaImage('breakfast'),label:'Бриошь с лососем'},{src:severnayaImage('restaurant'),label:severnayaRestaurant}];
 if(breakfast)return {...breakfast,photos:dining};
 if(/лобби|вестибюл/.test(question))return {text:'Стойка регистрации у парадной лестницы работает круглосуточно. Здесь можно оставить багаж и взять зонт для прогулки.',photos:[{src:severnayaImage('lobby'),label:'Парадная лестница'}]};
 const spa:ChatBlock={title:'Бассейн и хаммам',text:'Бассейн длиной 16 м открыт с 07:00 до 22:00, хаммам — с 09:00 до 22:00. Вход на цокольном этаже. Для гостей отеля посещение бесплатное.',photos:[{src:severnayaImage('pool'),label:'Крытый бассейн'},{src:severnayaImage('hammam'),label:'Хаммам'}]};
 if(/провести утро|заняться утром|планы на утро/.test(question))return {text:'Можно начать утро в бассейне, а потом позавтракать у окна с видом на Мойку.',blocks:[spa,{title:'Завтрак в ресторане «Камертон»',text:'С 07:00 до 11:00 на первом этаже. Бриошь с яйцом пашот и лососем приготовят по заказу.',photos:dining,action:'breakfast'}]};
 if(/бассейн|хам+ам|\bspa\b|спа(?:$|[ ,.?-])/.test(question))return spa;
 if(/концерт|роял|музык|вечер у|вечера у/.test(question))return {text:'По пятницам и субботам в 19:00 на втором этаже проходят вечера у рояля. Концерт длится 45 минут. Вход для гостей бесплатный, места можно заранее попросить у консьержа.',photos:[{src:severnayaImage('piano'),label:'Музыкальная гостиная'}]};
 if(/катер|по реке|по воде/.test(question))return {text:'С мая по сентябрь можно заказать часовую прогулку на катере по Мойке для компании до четырёх человек. О стоимости и погоде на день выхода подскажет консьерж.',photos:[{src:severnayaImage('boat'),label:'Прогулка по Мойке'}]};
 if(/террас|чаепити|чай(?:$|[ ,.?-])/.test(question))return {text:'С 15:00 до 17:00 в музыкальной гостиной подают чай с тарталетками за отдельную плату. С мая по сентябрь в хорошую погоду открыта терраса в саду.',photos:[{src:severnayaImage('tea'),label:'Чаепитие'},{src:severnayaImage('courtyard'),label:'Терраса в саду'}]};
 if(/ужин|ресторан/.test(question))return {text:'Ресторан «Камертон» на первом этаже открыт до 23:00. Есть детское меню. В полупансион входят завтрак и ужин.',photos:[{src:severnayaImage('dinner'),label:'Форель с молодым картофелем'}]};
 if(/парков|паркинг/.test(question))return {text:'Во дворе есть бесплатная парковка для гостей. Мест немного, поэтому до поездки сообщите номер машины и даты проживания, чтобы мы проверили наличие.'};
}

export function houseAnswer(question:string,breakfast?:ChatBlock):AgentAnswer|undefined{
 const dining=[{src:houseImage('breakfast'),label:'Сырники и блины'},{src:houseImage('restaurant'),label:prechistenkaRestaurant}];
 if(breakfast)return {...breakfast,photos:dining};
 if(/лобби|вестибюл/.test(question))return {text:'В лобби у парадной лестницы находится стойка регистрации. Здесь можно оставить багаж до заселения и после выезда.',photos:[{src:houseImage('lobby'),label:'Лобби отеля'}]};
 const spa:ChatBlock={title:'Бассейн и сауна',text:'Бассейн длиной 18 м открыт с 07:00 до 22:00, финская сауна — с 09:00 до 22:00. Для гостей вход бесплатный.',photos:[{src:houseImage('pool'),label:'Бассейн'},{src:houseImage('sauna'),label:'Финская сауна'}]};
 if(/провести утро|заняться утром|планы на утро/.test(question))return {text:'Можно поплавать до завтрака, а затем пройтись по переулкам Пречистенки.',blocks:[spa,{title:'Завтрак в ресторане «Ирис»',text:'С 07:00 до 11:00 на первом этаже. К блинам подают сметану и красную икру.',photos:dining,action:'breakfast'}]};
 if(/бассейн|саун|\bspa\b|спа(?:$|[ ,.?-])/.test(question))return spa;
 if(/террас|крыш/.test(question))return {text:'На четвёртом этаже с мая по сентябрь работает терраса. В хорошую погоду ждём вас с 16:00 до 22:00.',photos:[{src:houseImage('terrace'),label:'Терраса на крыше'}]};
 if(/парков|паркинг/.test(question))return {text:'Для гостей парковка бесплатная, въезд через ворота со стороны переулка. Напишите номер машины заранее, чтобы мы проверили наличие мест.'};
}

export function mirasAnswer(question:string,breakfast?:ChatBlock):AgentAnswer|undefined{
 const dining=[{src:mirasImage('breakfast'),label:'Завтрак'},{src:mirasImage('restaurant'),label:'Ресторан «Яр»'}];
 if(breakfast)return {...breakfast,photos:dining};
 if(/лобби|вестибюл/.test(question))return {text:'Здесь находится стойка регистрации. Вещи можно оставить в камере хранения даже после выезда.',photos:[{src:mirasImage('lobby'),label:'Лобби отеля «Сияние Казанки»'}]};
 const spa:ChatBlock={title:'Бассейн и хаммам',text:'Бассейн открыт с 07:00 до 22:00, хаммам — с 09:00 до 22:00. Для гостей вход бесплатный. Полотенца выдаём у бассейна.',photos:[{src:mirasImage('pool'),label:'Крытый бассейн'},{src:mirasImage('hammam'),label:'Хаммам'}]};
 if(/провести утро|заняться утром|планы на утро/.test(question))return {text:'До завтрака можно поплавать, а после него прогуляться вдоль Казанки.',blocks:[spa,{title:'Завтрак в ресторане «Яр»',text:'С 07:00 до 11:00 на первом этаже. Попробуйте горячие эчпочмаки из нашей пекарни.',photos:dining,action:'breakfast'}]};
 if(/бассейн|хаммам|\bspa\b|спа(?:$|[ ,.?-])/.test(question))return spa;
 if(/парков|паркинг/.test(question))return {text:'Для гостей парковка бесплатная. Въезд с улицы Сибгата Хакима. С подземного этажа можно подняться на лифте прямо в лобби.'};
}

/** These examples describe the facilities of the Mantera demo booking only. */
export function manteraAnswer(question:string,breakfast?:ChatBlock):AgentAnswer|undefined{
 const photos=photosForHotel('orbit-sea');
 if(/лобби|вестибюл/.test(question)){
  return {text:'Так выглядит лобби. Рядом со стойкой регистрации можно отдохнуть с дороги.',
   photos:[{src:MANTERA_LOBBY,label:'Лобби отеля Mantera Resort & Congress'}]};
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
