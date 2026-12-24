import {cataloguePhoto} from './cataloguePhotos.ts';
import {sourceAllowsSbp,sourceProgramContent} from './sourceVouchers.ts';
import {sourceOffers} from './sourceOffers.ts';
import {kazanUpgrade} from './travelPlanCatalog.ts';
import {sourceId,sourcePhotos,extraRoom,resortDetails} from './resortCatalog.ts';
import type {Draft,Search} from './model.ts';

// TravelLine 23199, «Джуниор» с видом на Бештау. Снимки формы от 22.12.2026.
// 1/7 ночей — 22 декабря, 4/10 — раннее бронирование на 1 февраля.
// Цены в копейках, уже со скидкой. Между снимками — демо, не запрос к поставщику.
export {sourceId,sourceHotel,sourcePhotos,sourceRooms,sourceRates} from './resortCatalog.ts';
export const sourceVisual={
 styles:['Спа','С детьми'],location:'Железноводск',address:'ул. Ленина, 22',distance:'У горы Железной',
 stars:5,rating:5,reviews:1135,amenities:['Бассейн','Спа','Wi-Fi','Ресторан','Фитнес-центр'],
 photos:['cover.jpg','pool.webp','double.webp','twin.webp'].map(p=>sourcePhotos+p).concat(cataloguePhoto(sourceId)),
 description:'Санаторий в Железноводске с медицинским центром, бассейном и термальным комплексом. В одном номере можно отдыхать по разным программам.',
};
export const sourceFacets={type:'Санаторий',district:'Железноводск',network:'Источник',bonuses:[],amenities:sourceVisual.amenities,booking:['Можно с детьми'],parking:[],payment:['Онлайн','Оплата картой']};
export const sourceRoomFacets=(id:string)=>({beds:id.endsWith('family')?['Одна двуспальная','Диван-кровать']:[id.endsWith('twin')?'Две односпальные':'Одна двуспальная'],bedrooms:id.endsWith('family')?2:1,bedCount:id.endsWith('double')?1:2,bathrooms:1,area:id.endsWith('family')?45:36,kitchen:false,amenities:['Wi-Fi','Ванная комната в номере','Меню подушек','Весы','Фанкойл']});

export type Program={source?:ReturnType<typeof sourceProgramContent>['source'];offer?:{baseId:string;early:boolean;fullPayment:boolean;discount:number;childDiscount:number};cancellation?:{daysBefore:number;time:string;afterPayment?:boolean};features?:string[];meal?:'Всё включено'|'Без питания';showOnShortStay?:boolean;photo?:string;short?:number;childOnly?:boolean;childNight?:number;childShort?:number;childMin?:number;childMax?:number;upgrade?:number;leisure?:boolean;id:string;name:string;min:number;exact?:boolean;night:number;week?:number;first?:number;childWeek?:number;description:string;restriction?:string};
export const programs:Program[]=[
 {...sourceProgramContent('light'),min:1,night:892500,first:920000,week:7500000,childWeek:4786000},
 {...sourceProgramContent('rest'),min:1,night:977500,first:1000000,week:8100000,childWeek:5166000},
 {...sourceProgramContent('anti'),min:7,night:1190000,first:1200000,week:9600000},
 {...sourceProgramContent('reset'),min:4,exact:true,night:1020000},
 {...sourceProgramContent('health'),min:10,night:1062500},
 {...sourceProgramContent('women'),min:10,night:1147500,restriction:'Для женщин от 18 лет'},
 {...sourceProgramContent('men'),min:10,night:1147500,restriction:'Для мужчин от 18 лет'},
 {...sourceProgramContent('diabetes'),min:10,night:1147500,restriction:'От 18 лет'},
 {...sourceProgramContent('balance'),min:10,night:1317500},
];
export const programKey=(p:Program)=>p.offer?.baseId??p.id;
export const programMeal=(p:Program)=>p.meal??(programKey(p)==='light'?'Без питания':'Полный пансион');
export const included=['Акватермальный комплекс','Врач-терапевт','Фитобар','Анимационные мероприятия'];
export type SpaPerson={name?:string;surname?:string;patronymic?:string;birth?:string;citizenship?:string};
export type SpaState={suggestions?:string[];choices:Record<string,string>;people:Record<string,SpaPerson>};
export function sourceCardOnly(d:Pick<Draft,'hotelId'|'spa'>){
 return d.hotelId===sourceId&&!!d.spa&&!sourceAllowsSbp(d.spa.choices);
}
export const emptySpa=():SpaState=>({choices:{},people:{}});
export const isResort=(id:string)=>id===sourceId||!!resortDetails(id);
export const resortPrograms=(id?:string)=>resortDetails(id)?.programs??programs;
export function stayPrograms(d:{hotelId?:string;roomId?:string;search:Search}):Program[]{
 return d.hotelId===sourceId?sourceOffers(programs,d.search,d.roomId):resortPrograms(d.hotelId);
}
export const resortIncluded=(id:string)=>resortDetails(id)?.included??included;
export const programPhoto=(p:Program)=>p.photo??sourcePhotos+programKey(p)+'.jpg';
export function spaPartyError(search:Search,hotelId=sourceId){
 const resort=resortDetails(hotelId);
 if(resort){
  if(search.childrenAges.some(age=>age<resort.minAge))return 'В этом санатории принимают детей от 1 года';
  if(duration(search)<resort.programs[0].min)return 'Минимальный срок — '+nightText(resort.programs[0].min);
 }else if(search.childrenAges.some(age=>age<3))return 'В «Источнике» принимают детей с 3 лет';
 if(search.childrenAges.some(age=>age>17))return 'Гостей от 18 лет укажите как взрослых';
 if(search.adults+search.childrenAges.length>4)return 'В одном номере можно разместить до 4 гостей';
 return '';
}
export function spaSeats(s:Search){
 const ages=s.childrenAges;
 return Array.from({length:s.adults+ages.length},(_,i)=>{
  const age=ages[i-s.adults],child=age!==undefined;
  const childIndex=i-s.adults;
  const sameAgeBefore=child?ages.slice(0,childIndex).filter(a=>a===age).length:0;
  const key=child?'child-'+age+'-'+sameAgeBefore:'adult-'+i;
  const numbered=child&&ages.indexOf(age)!==ages.lastIndexOf(age);
  const number=numbered?' '+(childIndex+1):'';
  const years=!child?'':age===0?'до года':age+(age===1?' год':age>1&&age<5?' года':' лет');
  const label=child?'Ребёнок'+number+(numbered?' · ':' ')+years:s.adults===1?'Взрослый':'Взрослый '+(i+1);
  const shortLabel=child?(numbered?'№'+(childIndex+1)+' · ':'')+years:label.replace('Взрослый','Взр.');
  const guestTitle=child?label:['Первый','Второй','Третий','Четвёртый'][i]+' взрослый';
  const addLabel=child?'Добавить ребёнка'+number+' · '+years:
   'Добавить '+['первого','второго','третьего','четвёртого'][i]+' взрослого';
  return {key,child,age,adultRate:!child||age>=14,label,shortLabel,guestTitle,addLabel,place:i<2?'Основное место':'Дополнительное место'};
 });
}
export type SpaSeat=ReturnType<typeof spaSeats>[number];
export const duration=(s:Search)=>Math.round((Date.parse(s.checkOut)-Date.parse(s.checkIn))/86400000);
export const nightText=(n:number)=>n+' '+(n===1||n===21?'ночь':n>=2&&n<=4||n>=22&&n<=24?'ночи':'ночей');
export const fitsGuest=(p:Program,seat:SpaSeat)=>!seat.adultRate?
 (p.childWeek!==undefined||p.childNight!==undefined)&&seat.age>=(p.childMin??0)&&seat.age<=(p.childMax??13):!p.childOnly&&(!seat.child||!p.restriction);
export const validProgram=(p:Program,seat:SpaSeat,n:number)=>fitsGuest(p,seat)&&(p.exact?n===p.min:n>=p.min);
export function spaPrice(p:Program,seat:SpaSeat,n:number,roomId?:string){
 const supplement=roomId?kazanUpgrade(roomId):0;
 if(supplement)return ((seat.adultRate?p.night:p.childNight??0)+supplement)*n;
 const upgrade=extraRoom(roomId)?.upgrade?p.upgrade??0:0;
 if(!seat.adultRate&&p.childNight!==undefined){
  const childRate=n===3?p.childShort??p.childNight:p.childNight;
  return Math.round((childRate+(p.night?upgrade*childRate/p.night:0))*n);
 }
 if(p.short!==undefined||upgrade)return ((n===3?p.short??p.night:p.night)+upgrade)*n;
 if(!seat.adultRate)return Math.round((p.childWeek??0)*n/700)*100;
 // Interpolate between sampled stays so adding a night never lowers the total.
 if(!p.week||n>=10)return p.night*n;
 const [start,end,offset]=n>7?[p.week,p.night*10,n-7]:
   n>4?[p.night*4,p.week,n-4]:[p.first??p.night,p.night*4,n-1];
 return Math.round((start+(end-start)*offset/3)/100)*100;
}
export const includesTreatment=(p:Program)=>p.source?p.source.treatment==='Лечение':!(p.leisure??(p.min===1));
export const treatment=(p:Program)=>includesTreatment(p)?'С лечением':'Без лечения';
export const programMealFilter=programMeal;
function matchesProgramFilters(p:Program,filters:Draft['roomFilters']){
 return (!filters?.meals.length||filters.meals.includes(programMealFilter(p)))&&
  (!filters?.treatment?.length||filters.treatment.includes(treatment(p)));
}
export function spaBasket(d:Pick<Draft,'spa'|'search'|'roomFilters'>&Partial<Pick<Draft,'hotelId'|'roomId'>>){
 const programs=stayPrograms(d);
 const n=duration(d.search);
 const rows=spaSeats(d.search).map(seat=>{
  const program=programs.find(p=>p.id===d.spa?.choices[seat.key]&&validProgram(p,seat,n));
  const price=program?spaPrice(program,seat,n,d.roomId):0;
  const eligible=programs.filter(p=>validProgram(p,seat,n));
  if(d.hotelId===sourceId)eligible.sort((a,b)=>spaPrice(a,seat,n)-spaPrice(b,seat,n));
  const match=eligible.find(p=>matchesProgramFilters(p,d.roomFilters));
  const base=match??eligible[0]??programs[0];
  const first=n===7&&seat.adultRate?program?.first:undefined;
  return {seat,program,price,base,needsSpaCard:program?includesTreatment(program):undefined,matched:!!match,first:first??Math.round(price/n)};
 });
 const firstSeat=rows[0]?.seat;
 const suggested=programs.filter(p=>d.spa?.suggestions?.includes(programKey(p))&&firstSeat&&validProgram(p,firstSeat,n)&&matchesProgramFilters(p,d.roomFilters))
  .sort((a,b)=>spaPrice(a,firstSeat,n,d.roomId)-spaPrice(b,firstSeat,n,d.roomId));
 const count=rows.filter(r=>r.program).length;
 return {rows,count,suggested,fullPayment:rows.some(r=>r.program?.offer?.fullPayment),complete:count===rows.length,total:rows.reduce((sum,r)=>sum+r.price,0),
  minimum:rows.reduce((sum,r)=>sum+spaPrice(r.seat===firstSeat&&suggested.length?suggested[0]:r.base,r.seat,n,d.roomId),0),
  first:rows.reduce((sum,r)=>sum+r.first,0)};
}
export function setGuestProgram(d:Draft,key:string,program?:Program,all=false):SpaState{
 const spa=d.spa!,choices={...spa.choices};
 if(!program)delete choices[key];
 else for(const seat of spaSeats(d.search)){
  if((all||seat.key===key)&&validProgram(program,seat,duration(d.search)))choices[seat.key]=program.id;
 }
 return {...spa,choices};
}
export function guestPrograms(d:Draft,seat:SpaSeat){
 const n=duration(d.search),preferred=d.spa?.suggestions??[];
 const priority=(p:Program)=>!validProgram(p,seat,n)?3:p.id===d.spa?.choices[seat.key]?0:preferred.includes(programKey(p))?1:2;
 return stayPrograms(d).filter(p=>fitsGuest(p,seat)&&(!p.exact||n<=p.min)&&(matchesProgramFilters(p,d.roomFilters)||priority(p)===0))
  .sort((a,b)=>priority(a)-priority(b)||spaPrice(a,seat,n,d.roomId)-spaPrice(b,seat,n,d.roomId));
}
export function updateSpaSearch(d:Draft,search:Search,pick?:{key:string;id:string}):Draft{
 const spa=emptySpa();
 if(d.spa?.suggestions)spa.suggestions=d.spa.suggestions;
 for(const {seat,program} of spaBasket({...d,search}).rows){
  const selected=pick?.key===seat.key?stayPrograms({...d,search}).find(p=>p.id===pick.id&&validProgram(p,seat,duration(search))):undefined;
  if(selected||program)spa.choices[seat.key]=(selected??program)!.id;
  const person=d.spa?.people[seat.key];
  if(person)spa.people[seat.key]=person;
 }
 return {...d,search,spa,paymentOption:sourceCardOnly({hotelId:d.hotelId,spa})?'card':d.paymentOption,additionalGuest:undefined,otherGuests:[],cardPaymentPlan:duration(search)===1?'full':d.cardPaymentPlan};
}
export function spaGuestError(d:Draft){
 const cart=spaBasket(d);
 if(!cart.complete)return 'Выберите путёвку для каждого гостя';
 for(const [index,{seat,program}] of cart.rows.entries()){
  const person=d.spa?.people[seat.key];
  if(index&&(!person?.name?.trim()||!person?.surname?.trim()))return seat.label+' — укажите имя и фамилию';
  if(!person?.birth)continue;
  const [day,month,year]=person.birth.split('.');
  const iso=[year,month,day].join('-');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||!Number.isFinite(Date.parse(iso))||new Date(iso).toISOString().slice(0,10)!==iso||iso>=d.search.checkIn||+year<1900)return seat.label+' — проверьте дату рождения';
  const age=Number(d.search.checkIn.slice(0,4))-Number(year)-Number(d.search.checkIn.slice(5)<iso.slice(5));
  if(seat.child?age!==seat.age:age<14)return seat.label+' — возраст не совпадает с поиском';
  if(program?.restriction&&age<18)return seat.label+' — программа доступна с 18 лет';
 }
 return '';
}
