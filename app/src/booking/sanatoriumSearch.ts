import {extraResorts,kazanHotel} from './resortCatalog.ts';
import {groupValues,normalizeFilters,token} from './filterSchema.ts';
import {stayPrograms,programKey,duration,nightText,programMealFilter,isResort,resortPrograms,sourceId,sourceHotel,spaPrice,spaSeats,validProgram,type Program} from './sanatorium.ts';
import type {Search} from './model.ts';

export const resortType=token('Тип размещения','Санаторий');
export const profileGroup='Профиль лечения',programGroup='Программы';
export const profiles=[
 {name:'Стресс и сон',ids:['anti','reset','kazan-sleep']},
 {name:'Общее оздоровление',ids:['health','reset','ess-health','energy','wellness','rus-base','rus-lux','formula','longevity','kazan-course']},
 {name:'Эндокринология',ids:['diabetes','balance']},
 {name:'Пищеварение',ids:['digestion','rus-base']},
 {name:'Суставы и позвоночник',ids:['joints','spine','kazan-motion']},
 {name:'Органы дыхания',ids:['breath','orvi']},
 {name:'Иммунитет',ids:['immune','strong','orvi']},
 {name:'Гинекология',ids:['women']},
 {name:'Урология',ids:['men']},
];
export const resortMode=(values:string[]=[])=>{
 const types=groupValues(values,'Тип размещения');
 return types.length===1&&types[0]==='Санаторий';
};
export const isProgramFilter=(v:string)=>[profileGroup,programGroup].some(group=>v.startsWith(group+': '));
export const resortHotels=[sourceHotel,...extraResorts.map(r=>r.hotel),kazanHotel];
// Общие категории фильтра объединяют путёвки нескольких санаториев. Заголовки тарифов остаются у поставщика.
const categories:Record<string,string>={
 light:'Отдых Лайт',rest:'Отдых',health:'Здоровье',anti:'Антистресс',reset:'Перезагрузка',
 women:'Женское здоровье',men:'Мужское здоровье',diabetes:'Лечение сахарного диабета',balance:'Гормональный баланс',
};
export const programCategory=(p:Program)=>categories[programKey(p)]??p.name;
const listings=resortHotels.flatMap(h=>resortPrograms(h.id).filter(p=>!p.childOnly).map(p=>({p,hotel:h})));
const uniquePrograms=listings.filter(({p},index)=>listings.findIndex(v=>programCategory(v.p)===programCategory(p))===index).map(v=>v.p);
export const hotelProfiles=(id:string)=>profiles.filter(group=>resortPrograms(id).some(p=>group.ids.includes(p.id)));
export function programVariants(program:Program,search:Search){
 return listings.filter(({p,hotel})=>programCategory(p)===programCategory(program)&&(!search.city||search.city==='Любой город'||search.city===hotel.city||search.city===hotel.name))
  .map(item=>item.hotel.id===sourceId?{...item,p:stayPrograms({hotelId:sourceId,search}).find(p=>programKey(p)===item.p.id)??item.p}:item);
}
export function resortCriteria(filters:string[]=[],hotelId?:string){
 const selected=groupValues(filters,profileGroup),names=groupValues(filters,programGroup);
 const ids=profiles.filter(p=>selected.includes(p.name)).flatMap(p=>p.ids);
 const options=(hotelId?resortPrograms(hotelId):uniquePrograms).filter(p=>!p.childOnly&&(!selected.length||ids.includes(p.id)));
 const matches=options.filter(p=>!names.length||names.includes(programCategory(p)));
 return {selected,names,options,matches,filtered:!!(selected.length||names.length)};
}
export function toggleResortFilter(filters:string[],key:string){
 const next=filters.includes(key)?filters.filter(f=>f!==key):[...filters,key];
 if(!resortMode(next))return next.filter(v=>!isProgramFilter(v));
 if(!key.startsWith(profileGroup+': '))return next;
 const {options}=resortCriteria(next);
 return next.filter(v=>!v.startsWith(programGroup+': ')||options.some(p=>token(programGroup,programCategory(p))===v));
}
export function resortMatches(filters:string[]=[],search:Search,hotelId=sourceId){
 const {matches}=resortCriteria(filters,hotelId);
 const meals=groupValues(filters,'Питание'),seat=spaSeats(search)[0],n=duration(search);
 return matches.filter(p=>validProgram(p,seat,n)&&(!meals.length||meals.includes(programMealFilter(p))))
  .sort((a,b)=>spaPrice(a,seat,n)-spaPrice(b,seat,n));
}
export function resortSuggestions(filters:string[]=[],search:Search,hotelId=sourceId){
 if(!filters.some(isProgramFilter)&&!groupValues(filters,'Питание').length)return [];
 return resortMatches(filters,search,hotelId).map(p=>p.id);
}
export function matchesResortSearch(filters:string[]=[],search:Search,hotelId:string){
 if(!filters.some(isProgramFilter))return true;
 return isResort(hotelId)&&!!resortMatches(filters,search,hotelId).length;
}
export function proposedStay(filters:string[],search:Search){
 const {filtered,matches}=resortCriteria(filters);
 if(!filtered||!matches.length)return;
 const n=duration(search);
 const variants=matches.flatMap(p=>programVariants(p,search).map(v=>v.p));
 if(variants.some(p=>validProgram(p,spaSeats(search)[0],n)))return;
 const closest=variants
  .sort((a,b)=>Math.abs(a.min-n)-Math.abs(b.min-n))[0];
 if(!closest||!Number.isFinite(n))return;
 return {...search,checkOut:new Date(Date.parse(search.checkIn)+closest.min*86400000).toISOString().slice(0,10)};
}
export const programTerm=(p:Program)=>p.exact?'Ровно '+nightText(p.min):'От '+p.min+(p.min===1?' ночи':' ночей');
export function resortFilterSummary(filters:string[]=[]){
 const {names,selected}=resortCriteria(normalizeFilters(filters));
 const values=names.length?names:selected;
 return values.length?values[0]+(values.length>1?' +'+(values.length-1):''):'Санатории';
}
