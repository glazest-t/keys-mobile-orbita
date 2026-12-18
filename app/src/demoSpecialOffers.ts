import {useSyncExternalStore} from 'react';
import {usePrototypeSelection} from './usePrototypeVariant';

export const specialOffersModes=[
 ['four-types','4 типа спецухи'],
 ['variant-2','Идеи для поездки'],
 ['variant-3','v3*'],
] as const;
export type SpecialOffersMode=typeof specialOffersModes[number][0];
const storageKey='keys-orbita-demo-special-offers';
const queryKey='specialOffers';
const eventName='keys-demo-special-offers-change';
const defaultMode:SpecialOffersMode='four-types';
const valid=(value:string|null):value is SpecialOffersMode=>specialOffersModes.some(([mode])=>value===mode);

function getSpecialOffersMode():SpecialOffersMode{
 if(typeof location==='undefined')return defaultMode;
 const queryValue=new URL(location.href).searchParams.get(queryKey);
 if(valid(queryValue))return queryValue;
 try{
  const saved=localStorage.getItem(storageKey);
  if(valid(saved))return saved;
 }catch{/* The setting remains usable through the URL. */}
 return defaultMode;
}

export function setSpecialOffersMode(value:SpecialOffersMode){
 const url=new URL(location.href);
 url.searchParams.set(queryKey,value);
 history.replaceState(history.state,'',url);
 try{localStorage.setItem(storageKey,value);}catch{/* The URL retains the selection. */}
 window.dispatchEvent(new Event(eventName));
}

function subscribe(listener:()=>void){
 window.addEventListener(eventName,listener);
 window.addEventListener('popstate',listener);
 window.addEventListener('storage',listener);
 return()=>{
  window.removeEventListener(eventName,listener);
  window.removeEventListener('popstate',listener);
  window.removeEventListener('storage',listener);
 };
}

export function useSpecialOffersMode(){
 const variant=usePrototypeSelection();
 const mode=useSyncExternalStore(subscribe,getSpecialOffersMode,()=>defaultMode);
 return variant==='research'?'variant-2':mode;
}
