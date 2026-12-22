import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import {catalog,initialCommerce,startDraft,previewBookingQuote,pricedBookingRates,searchError,type Commerce,type Search} from './model.ts';
import {roundToRubles} from './formatMoney.ts';
import {watchKey} from './priceWatch.ts';

export const INBOX='inbox';
export const SWIPE_LIST='swipe-picks';
export function saveSwipeLike(s:Commerce,owner:string,hotelId:string):Commerce{
 const lib=favoriteLibrary(s,owner);
 const list=lib.lists.find(l=>l.id===SWIPE_LIST)||lib.lists.find(l=>l.name.trim().toLocaleLowerCase('ru')==='подбор по свайпу');
 const next=list?s:saveFavoriteList(s,owner,SWIPE_LIST,'Подбор по свайпу');
 return setFavorite(next,owner,hotelId,list?.id||SWIPE_LIST);
}
// Т-0812: preserve the count and Russian plural forms (Т-0813–Т-0815).
export const favoriteCountLabel=(n:number)=>`${n} ${n%10===1&&n%100!==11?novemberEditorialText("Т-0813", 'отель', "место"):n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?novemberEditorialText("Т-0814", 'отеля', "места"):novemberEditorialText("Т-0815", 'отелей', "мест")}`;
export type FavoriteList={id:string;name:string;search:Search};
/** Only the system inbox label is editorial; stored/user-created names stay intact. */
export function favoriteListName(list:Pick<FavoriteList,'id'|'name'>){return list.id===INBOX?novemberEditorialText('Т-0816',list.name,'Без подборки'):list.name;}
type SavedPrice={key:string;lodgingMinor:number;cashDueMinor:number;demoBaseMinor?:number};
export type FavoriteLibrary={lists:FavoriteList[];assignment:Record<string,string>;notes:Record<string,string>;selectedId:string;returnTo:string;savedPrices?:Record<string,SavedPrice>};
const copySearch=(s:Search):Search=>({...s,childrenAges:[...s.childrenAges],withPet:false,businessTrip:false,byCar:false});
export function favoriteLibrary(s:Commerce,owner:string):FavoriteLibrary{
 const stored=s.favoriteLibraries?.[owner];
 const lists=stored?.lists||[{id:INBOX,name:'Без списка',search:copySearch(s.search)}];
 const ids=new Set(lists.map(l=>l.id)),assignment:Record<string,string>={};
 for(const id of s.savedHotels?.[owner]||[])assignment[id]=ids.has(stored?.assignment[id]||'')?stored!.assignment[id]:INBOX;
 return {lists,assignment,notes:stored?.notes||{},selectedId:ids.has(stored?.selectedId||'')?stored!.selectedId:INBOX,returnTo:stored?.returnTo||'find',savedPrices:stored?.savedPrices??{}};
}
// A favorite belongs to a list with its own dates and guests, independent of the current search.
function favoriteRate(s:Commerce,owner:string,hotelId:string,listSearch:Search){
 const h=catalog.hotels.find(h=>h.id===hotelId);
 if(!h)return;
 const search={...listSearch,city:h.city};
 const actor=owner==='guest'?null:owner;
 const best=pricedBookingRates({...s,search,searchFilters:[],collection:undefined},hotelId,actor,{fromSearch:true})[0];
 if(best)return {h,search,q:best.q,key:watchKey(actor,best.draft)};
}
function sameStay(a:Search,b:Search){
 return a.checkIn===b.checkIn&&a.checkOut===b.checkOut&&a.adults===b.adults&&
  [...a.childrenAges].sort().join() === [...b.childrenAges].sort().join();
}
function rememberPrices(s:Commerce,owner:string,lib:FavoriteLibrary,hotelIds:string[],search?:Search){
 const savedPrices={...lib.savedPrices};
 for(const hotelId of hotelIds){
  const offer=search&&favoriteRate(s,owner,hotelId,search);
  if(offer)savedPrices[hotelId]={key:offer.key,lodgingMinor:offer.q.lodgingMinor,cashDueMinor:offer.q.cashDueMinor};
  else delete savedPrices[hotelId];
 }
 return {...lib,savedPrices};
}

function homeFavoriteSearch(s:Commerce,lib:FavoriteLibrary,id:string,city:string){
 const list=lib.lists.find(l=>l.id===lib.assignment[id]);
 const savedSearch={...(list?.search??s.search),city};
 if(!searchError(savedSearch))return savedSearch;
 return {...(searchError(s.search)?initialCommerce().search:s.search),city};
}

// On return to the research home, simulate one lower rate for the exact saved stay.
// Explicit price events and existing drops take precedence over the demonstration.
export function previewFavoriteDiscounts(s:Commerce,user:string|null):Commerce{
 const owner=user||'guest',lib=favoriteLibrary(s,owner);
 const savedPrices={...lib.savedPrices};
 let changed=false;
 for(const id of s.savedHotels?.[owner]??[]){
  const hotel=catalog.hotels.find(h=>h.id===id);
  if(!hotel)continue;
  const search=homeFavoriteSearch(s,lib,id,hotel.city);
  const offer=favoriteRate(s,owner,id,search);
  if(!offer||s.demoOfferPrices?.[offer.key]!==undefined)continue;
  const saved=savedPrices[id];
  if(saved&&s.demoOfferPrices?.[saved.key]!==undefined)continue;
  if(saved?.key===offer.key&&(saved.demoBaseMinor!==undefined||saved.lodgingMinor!==offer.q.lodgingMinor))continue;
  const {baseLodgingMinor,lodgingMinor,cashDueMinor}=offer.q;
  const demoBaseMinor=Math.round(baseLodgingMinor*0.9/100)*100;
  if(demoBaseMinor<100||demoBaseMinor>=baseLodgingMinor)continue;
  savedPrices[id]={key:offer.key,lodgingMinor,cashDueMinor,demoBaseMinor};
  changed=true;
 }
 return changed?write(s,owner,{...lib,savedPrices}):s;
}

type HomeFavorite={
 h:typeof catalog.hotels[number]; search:Search; q?:ReturnType<typeof previewBookingQuote>;
 previousPriceMinor?:number; savingMinor?:number;
};

// Keep the rail useful before the first price change, including for older saved lists.
export function homeFavorites(s:Commerce,user:string|null){
 const owner=user||'guest',lib=favoriteLibrary(s,owner);
 const favorites:HomeFavorite[]=[],drops:(NonNullable<ReturnType<typeof favoriteRate>>&{previousPriceMinor:number;savingMinor:number})[]=[];
 for(const id of s.savedHotels?.[owner]??[]){
  const h=catalog.hotels.find(h=>h.id===id);
  if(!h)continue;
  const search=homeFavoriteSearch(s,lib,id,h.city);
  const offer=favoriteRate(s,owner,id,search);
  favorites.push({h,search,q:offer?.q});
  const saved=lib.savedPrices?.[id];
  // Compare only the same stay and rate, independently of the points balance.
  if(!offer||!saved||offer.key!==saved.key)continue;
  const savingMinor=(roundToRubles(saved.lodgingMinor)-roundToRubles(offer.q.lodgingMinor))*100;
  if(savingMinor>0)drops.push({...offer,previousPriceMinor:saved.lodgingMinor,savingMinor});
 }
 drops.sort((a,b)=>b.savingMinor-a.savingMinor);
 return {drops,offers:drops.length?drops:favorites};
}
export function favoritePriceDrops(s:Commerce,user:string|null){
 return homeFavorites(s,user).drops;
}
function write(s:Commerce,owner:string,library:FavoriteLibrary):Commerce{return {...s,favoriteLibraries:{...s.favoriteLibraries,[owner]:library}};}
export function favoriteNavigation(s:Commerce,owner:string,patch:Partial<Pick<FavoriteLibrary,'selectedId'|'returnTo'>>){return write(s,owner,{...favoriteLibrary(s,owner),...patch});}
export function favoriteItems(s:Commerce,owner:string,listId:string){const lib=favoriteLibrary(s,owner);return (s.savedHotels?.[owner]||[]).filter(id=>lib.assignment[id]===listId);}
export function setFavorite(s:Commerce,owner:string,hotelId:string,listId:string|null):Commerce{
 if(!catalog.hotels.some(h=>h.id===hotelId))throw Error(novemberEditorialText("Т-0817", 'Отель не найден', "Не нашли этот вариант"));
 const lib=favoriteLibrary(s,owner),ids=s.savedHotels?.[owner]||[];
 if(listId!==null&&!lib.lists.some(l=>l.id===listId))throw Error(novemberEditorialText("Т-0818", 'Список не найден', "Не нашли подборку"));
 const assignment={...lib.assignment},notes={...lib.notes};
 if(listId===null){delete assignment[hotelId];delete notes[hotelId];}else assignment[hotelId]=listId;
 const before=lib.lists.find(l=>l.id===lib.assignment[hotelId]),after=lib.lists.find(l=>l.id===listId);
 const priced=lib.savedPrices?.[hotelId]&&before&&after&&sameStay(before.search,after.search)?lib:rememberPrices(s,owner,lib,[hotelId],after?.search);
 return write({...s,savedHotels:{...s.savedHotels,[owner]:listId===null?ids.filter(id=>id!==hotelId):[...new Set([...ids,hotelId])]}},owner,{...priced,assignment,notes});
}
export function saveFavoriteList(s:Commerce,owner:string,id:string,name:string,search=s.search):Commerce{
 const lib=favoriteLibrary(s,owner),clean=name.trim().replace(/\s+/g,' ');
 if(!clean||clean.length>60)throw Error('Введите название до 60 символов');
 if(id===INBOX)throw Error(novemberEditorialText("Т-0820", 'Этот список нельзя переименовать', "Нельзя переименовать подборку"));
 if(lib.lists.some(l=>l.id!==id&&l.name.toLocaleLowerCase('ru')===clean.toLocaleLowerCase('ru')))throw Error(novemberEditorialText("Т-0821", 'Список с таким названием уже есть', "Уже есть подборка с таким названием"));
 const existing=lib.lists.some(l=>l.id===id);
 return write(s,owner,{...lib,lists:existing?lib.lists.map(l=>l.id===id?{...l,name:clean}:l):[...lib.lists,{id,name:clean,search:copySearch(search)}]});
}
export function deleteFavoriteList(s:Commerce,owner:string,id:string):Commerce{
 if(id===INBOX)throw Error(novemberEditorialText("Т-0822", 'Этот список нельзя удалить', "Нельзя удалить подборку"));
 const lib=favoriteLibrary(s,owner),before=lib.lists.find(l=>l.id===id),inbox=lib.lists.find(l=>l.id===INBOX);
 const hotels=favoriteItems(s,owner,id);
 const priced=before&&inbox&&!sameStay(before.search,inbox.search)?rememberPrices(s,owner,lib,hotels,inbox.search):lib;
 const assignment={...lib.assignment};
 for(const hotel of hotels)assignment[hotel]=INBOX;
 return write(s,owner,{...priced,lists:lib.lists.filter(l=>l.id!==id),assignment,selectedId:lib.selectedId===id?INBOX:lib.selectedId});
}
export function saveFavoriteNote(s:Commerce,owner:string,hotelId:string,note:string):Commerce{
 if(!s.savedHotels?.[owner]?.includes(hotelId))throw Error(novemberEditorialText("Т-0823", 'Отель больше не в избранном', "Этого места больше нет в избранном"));
 if(note.length>1000)throw Error(novemberEditorialText("Т-0824", 'Не больше 1000 символов', "Не больше 1 000 символов"));
 const lib=favoriteLibrary(s,owner),notes={...lib.notes};
 if(note.trim())notes[hotelId]=note.trim();else delete notes[hotelId];
 return write(s,owner,{...lib,notes});
}
export function saveFavoriteSearch(s:Commerce,owner:string,listId:string,search:Search):Commerce{
 const error=searchError(search);if(error)throw Error(error);
 const lib=favoriteLibrary(s,owner),list=lib.lists.find(l=>l.id===listId);
 if(!list)throw Error(novemberEditorialText("Т-0825", 'Список не найден', "Не нашли подборку"));
 const nextSearch=copySearch(search);
 const priced=sameStay(list.search,nextSearch)?lib:rememberPrices(s,owner,lib,favoriteItems(s,owner,listId),nextSearch);
 return write(s,owner,{...priced,lists:lib.lists.map(l=>l.id===listId?{...l,search:nextSearch}:l)});
}
export function startFavoriteBooking(s:Commerce,owner:string,listId:string,hotelId:string,id:string):Commerce{
 const lib=favoriteLibrary(s,owner),list=lib.lists.find(l=>l.id===listId);
 if(!list||!favoriteItems(s,owner,listId).includes(hotelId))throw Error(novemberEditorialText("Т-0826", 'Отель не найден в списке', "Не нашли в подборке"));
 const hotel=catalog.hotels.find(h=>h.id===hotelId);if(!hotel)throw Error(novemberEditorialText("Т-0827", 'Отель не найден', "Не нашли этот вариант"));
 const next=startDraft({...s,search:{...list.search,city:hotel.city},searchFilters:[]},hotelId,id,owner);
 return {...next,search:s.search,searchFilters:s.searchFilters,draft:{...next.draft!,returnTo:'favorite-list',favoriteListId:listId}};
}
export function favoriteOffers(s:Commerce,owner:string,listId:string){return favoriteItems(s,owner,listId).flatMap<{hotel:typeof catalog.hotels[number];quote:ReturnType<typeof previewBookingQuote>|null}>(id=>{
 const hotel=catalog.hotels.find(h=>h.id===id);if(!hotel)return [];
 try{return [{hotel,quote:previewBookingQuote(startFavoriteBooking(s,owner,listId,id,'preview'),owner)}];}
 catch{return [{hotel,quote:null}];}
});}
