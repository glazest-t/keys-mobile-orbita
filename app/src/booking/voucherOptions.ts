import type {Draft} from './model.ts';
import {essId,rusId,sunId,kazanId} from './resortCatalog.ts';
import {duration,guestPrograms,programMeal,resortIncluded,sourceId,treatment,validProgram,type Program,type SpaSeat} from './sanatorium.ts';

// TravelLine, заезд 22.12.2026. Список для других дат в форме имеет свой
// порядок, не совпадающий с сортировкой доступных путёвок по цене.
const alternateOrder:Record<string,string[]>={
 [sourceId]:['health','women','anti','men','diabetes','reset','balance'],
 [essId]:['ess-health','digestion','women','diabetes','men','joints','anti','immune','energy'],
 [rusId]:['rus-base','rus-lux'],
};
export const voucherCategory=(hotelId:string)=>hotelId===kazanId?'Путёвки санатория':hotelId===rusId?'Официальный сайт':'Другие путёвки';
export const fullBoard='Полный пансион «Шведский стол»';
export function voucherMeal(hotelId:string,p:Program){
 if(p.childOnly||p.meal)return programMeal(p);
 if(p.id==='light')return 'Завтрак «Шведский стол»';
 return fullBoard+(hotelId===sunId?' в зале «Гостиный двор»':'');
}
export function voucherServices(hotelId:string,p:Program){
 if(p.childOnly&&hotelId!==kazanId)return [];
 if(hotelId===sourceId&&p.id==='balance')return ['Акватермальный комплекс','Приём эндокринолога','Анимационные мероприятия'];
 if(hotelId===essId&&p.id==='diabetes')return resortIncluded(hotelId).filter(item=>item!=='Фитнес-зал');
 return resortIncluded(hotelId);
}
export function sharedServices(hotelId:string,programs:(Program|undefined)[]){
 const lists=programs.map(p=>p?voucherServices(hotelId,p):[]);
 return lists[0]?.filter(item=>lists.every(list=>list.includes(item)))??[];
}

export type VoucherFilter='category'|'board'|'treatment'|'breakfast';
export function initialVoucherFilters(d:Draft):VoucherFilter[]{
 const meals=d.roomFilters?.meals;
 if(meals?.length!==1)return [];
 return meals[0]==='Завтрак включён'?['breakfast']:['Полный пансион','Всё включено'].includes(meals[0])?['board']:[];
}
export function toggleVoucherFilter(filters:VoucherFilter[],key:VoucherFilter){
 if(filters.includes(key))return filters.filter(item=>item!==key);
 return [...filters.filter(item=>!(key==='board'&&item==='breakfast'||key==='breakfast'&&item==='board')),key];
}
export function voucherList(d:Draft,seat:SpaSeat,filters:VoucherFilter[]){
 const n=duration(d.search);
 const available:Program[]=[],later:Program[]=[];
 // У каждого из санаториев в форме только одна категория.
 const offers=guestPrograms({...d,roomFilters:undefined},seat);
 for(const p of offers){
  if(filters.includes('treatment')&&treatment(p)!=='С лечением')continue;
  const valid=validProgram(p,seat,n);
  // У предложений на другие даты в выдаче нет тарифа с питанием.
  if(filters.includes('board')&&(!valid||programMeal(p)==='Завтрак'))continue;
  if(filters.includes('breakfast')&&(!valid||programMeal(p)!=='Завтрак'))continue;
  if(valid)available.push(p);
  else if(p.showOnShortStay!==false)later.push(p);
 }
 const order=alternateOrder[d.hotelId];
 if(order){
  const rank=(p:Program)=>order.includes(p.id)?order.indexOf(p.id):order.length;
  later.sort((a,b)=>rank(a)-rank(b));
 }
 return {available,later};
}
