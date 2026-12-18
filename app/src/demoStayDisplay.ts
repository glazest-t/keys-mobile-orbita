import {useSyncExternalStore} from 'react';
import {usePrototypeSelection} from './usePrototypeVariant';

export const stayDisplayModes=[
 ['facilities','Удобства в отеле'],
 ['events','Интересное у нас'],
] as const;
type StayDisplay=typeof stayDisplayModes[number][0];
const storageKey='keys-orbita-demo-stay-display';
const changeEvent='keys-demo-stay-display-change';
const valid=(value:string|null):value is StayDisplay=>stayDisplayModes.some(([key])=>key===value);

function getStayDisplay():StayDisplay{
 const query=new URLSearchParams(location.search).get('stayDisplay');
 if(valid(query))return query;
 try{
  const saved=localStorage.getItem(storageKey);
  if(valid(saved))return saved;
 }catch{/* The setting is still available through the URL. */}
 return 'events';
}

export function setStayDisplay(value:StayDisplay){
 const url=new URL(location.href);
 url.searchParams.set('stayDisplay',value);
 history.replaceState(history.state,'',url);
 try{localStorage.setItem(storageKey,value);}catch{/* The URL retains the selection. */}
 window.dispatchEvent(new Event(changeEvent));
}

function subscribe(listener:()=>void){
 const events=[changeEvent,'popstate','storage'];
 events.forEach(event=>window.addEventListener(event,listener));
 return()=>events.forEach(event=>window.removeEventListener(event,listener));
}

export function useStayDisplay(){
 return useSyncExternalStore(subscribe,getStayDisplay,()=> 'events' as const);
}

export function useTripExperienceMode(){
 const variant=usePrototypeSelection();
 const mode=useStayDisplay();
 return variant==='current'?null:mode;
}
