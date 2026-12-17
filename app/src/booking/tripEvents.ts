import type {Booking} from './model.ts';
import {stayNow} from './stay.ts';
import {tripFacts} from './trip.ts';

const programme=[
 {id:'pizza',title:'Пицца своими руками',time:'16:00',venue:'Мастерская, −1 этаж',
  description:'Вместе с шеф-поваром замесим тесто, выберем начинку и испечём пиццу в печи. Приходите всей семьёй.'},
 {id:'jazz',title:'Вечер саксофона',time:'20:00',venue:'Лобби-бар',
  description:'Саксофонист сыграет джазовые стандарты и мелодии из любимых фильмов. Выбирайте столик у сцены или устраивайтесь в креслах у окна.'},
 {id:'cinema',title:'Кино в лобби',time:'21:10',venue:'Лобби-бар',
  description:'Смотрим фильм «Дополнительное время» на большом экране. Приходите чуть раньше, чтобы выбрать места рядом.'},
 {id:'cookies',title:'Роспись пряников',time:'10:00',venue:'Мастерская, −1 этаж',
  description:'На детском мастер-классе украсим имбирные пряники цветной глазурью. Готовые пряники можно забрать с собой. Всё для занятия выдадим на месте.'},
] as const;

export const editedEventCopy:Record<typeof programme[number]['id'],{title?:string;description:string}>={
 pizza:{
  description:'Вместе с шеф‑поваром вы приготовите пиццу с начинкой на свой вкус. На мастер‑класс можно прийти всей семьёй',
 },
 jazz:{
  description:'Саксофонист сыграет джаз и мелодии из фильмов',
 },
 cinema:{
  title:'Фильм «Дополнительное время»',
  description:'Фильм покажут на большом экране. Если хотите сесть рядом, приходите чуть раньше',
 },
 cookies:{
  title:'Роспись пряников для детей',
  description:'На мастер‑классе дети украсят пряники цветной глазурью и заберут их с собой. Ничего приносить не нужно',
 },
};

const hotelTime=(day:string,time:string)=>Date.parse(day+'T'+time+':00+03:00');
const hotelDay=(ms:number)=>new Date(ms).toLocaleDateString('en-CA',{timeZone:'Europe/Moscow'});

/** The prototype repeats the programme daily. Show only the next session of each event during the stay. */
export function tripEvents(booking:Booking,now=Date.now()){
 const {checkIn,checkOut}=booking.draft.search;
 const {checkInTime,checkOutTime}=tripFacts(booking);
 const start=Math.max(hotelTime(checkIn,checkInTime),booking.stay?stayNow(booking,now):0);
 const end=hotelTime(checkOut,checkOutTime);
 if(!(start<end))return [];
 const day=hotelDay(start);
 return programme.map(event=>{
  const today=hotelTime(day,event.time);
  const at=today<start?today+86_400_000:today;
  return {...event,at,day:hotelDay(at)};
 }).filter(event=>event.at<end).sort((a,b)=>a.at-b.at);
}

export type TripEvent=ReturnType<typeof tripEvents>[number];
