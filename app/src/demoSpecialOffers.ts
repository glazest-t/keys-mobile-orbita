import {useSyncExternalStore} from 'react';

export type SpecialOffersMode='four-types'|'variant-2';
const storageKey='keys-orbita-demo-special-offers';
const queryKey='specialOffers';
const eventName='keys-demo-special-offers-change';
const defaultMode:SpecialOffersMode='four-types';
const valid=(value:string|null):value is SpecialOffersMode=>value==='four-types'||value==='variant-2';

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

export function useSpecialOffersMode(){return useSyncExternalStore(subscribe,getSpecialOffersMode,()=>defaultMode);}
