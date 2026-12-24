import {formatMoney} from './formatMoney.ts';
import {sourceVouchers} from './sourceVouchers.ts';
import type {Draft} from './model.ts';
import {essId,rusId,sunId,kazanId} from './resortCatalog.ts';
import {duration,guestPrograms,programMeal,resortIncluded,sourceId,treatment,validProgram,type Program,type SpaSeat} from './sanatorium.ts';

const priceWithKopecks=new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB'});
export function formatVoucherPrice(minor:number){
 return minor%100?priceWithKopecks.format(minor/100):formatMoney(minor);
}

// TravelLine, заезд 22.12.2026. Список для других дат в форме имеет свой
// порядок, не совпадающий с сортировкой доступных путёвок по цене.
const alternateOrder:Record<string,string[]>={
 [sourceId]:['health','women','anti','men','diabetes','reset','balance'],
 [essId]:['ess-health','digestion','women','diabetes','men','joints','anti','immune','energy'],
 [rusId]:['rus-base','rus-lux'],
};
export function hasBuffet(hotelId:string,p:Program){
 return programMeal(p)!=='Без питания'&&(!p.childOnly||hotelId===kazanId);
}
export function voucherMeal(hotelId:string,p:Program){
 if(hotelId===sourceId)return (p.source??sourceVouchers[p.id]).meal;
 const meal=programMeal(p);
 if(meal==='Без питания')return 'Питание не включено';
 if(!hasBuffet(hotelId,p))return meal;
 return 'Полный пансион «Шведский стол»'+(hotelId===sunId?' в зале «Гостиный двор»':'');
}
export function voucherServices(hotelId:string,p:Program){
 if(p.id==='kazan-spa')return ['Спа-зона','Бассейн','Фитнес-центр'];
 if(p.childOnly&&hotelId!==kazanId)return [];
 if(hotelId===sourceId)return (p.source??sourceVouchers[p.id]).services;
 if(hotelId===essId&&p.id==='diabetes')return resortIncluded(hotelId).filter(item=>item!=='Фитнес-зал');
 return resortIncluded(hotelId);
}
export function sharedServices(hotelId:string,programs:(Program|undefined)[]){
 const lists=programs.map(p=>p?voucherServices(hotelId,p):[]);
 return lists[0]?.filter(item=>lists.every(list=>list.includes(item)))??[];
}

export type VoucherFilter='buffet'|'treatment';
export function initialVoucherFilters(d:Draft):VoucherFilter[]{
 const meals=d.roomFilters?.meals;
 return meals?.length===1&&['Завтрак включён','Полный пансион','Всё включено'].includes(meals[0])?['buffet']:[];
}
export function toggleVoucherFilter(filters:VoucherFilter[],key:VoucherFilter){
 return filters.includes(key)?filters.filter(item=>item!==key):[...filters,key];
}
export function voucherList(d:Draft,seat:SpaSeat,filters:VoucherFilter[]){
 const n=duration(d.search);
 const available:Program[]=[],later:Program[]=[];
 const offers=guestPrograms({...d,roomFilters:undefined},seat);
 for(const p of offers){
  if(filters.includes('treatment')&&treatment(p)!=='С лечением')continue;
  const valid=validProgram(p,seat,n);
  // У предложений на другие даты в выдаче нет тарифа с питанием.
  if(filters.includes('buffet')&&(!valid||!hasBuffet(d.hotelId,p)))continue;
  if(valid)available.push(p);
  else if(!p.offer?.early&&p.showOnShortStay!==false)later.push(p);
 }
 const order=alternateOrder[d.hotelId];
 if(order){
  const rank=(p:Program)=>order.includes(p.id)?order.indexOf(p.id):order.length;
  later.sort((a,b)=>rank(a)-rank(b));
 }
 return {available,later};
}

// Keep the original order and reserve space for +N only when a third row is needed.
export function visibleFeatureCount(widths:number[],limit:number,gap:number,moreWidth:number){
 let row=1,used=0,withMore=0;
 for(let i=0;i<widths.length;i++){
  const width=widths[i];
  if(width>limit)return withMore;
  if(used&&used+gap+width>limit){row++;used=0}
  if(row>2)return withMore;
  used+=width+(used?gap:0);
  if(row===1||used+gap+moreWidth<=limit)withMore=i+1;
 }
 return widths.length;
}
