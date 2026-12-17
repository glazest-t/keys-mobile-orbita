import {useEffect,useReducer,useRef,type Dispatch,type SetStateAction} from 'react';
import {COMMERCE_KEY,decodeCommerce,type Commerce} from './model';
import {reconcileCommerce} from './commerceStorage';

export function useCommerceStorage(seed:Commerce,commerce:Commerce,setCommerce:Dispatch<SetStateAction<Commerce>>,
 disabled:boolean,onFailure:()=>void,onConflict:()=>void){
 const previous=useRef(seed);
 const [revision,refresh]=useReducer(n=>n+1,0);
 useEffect(()=>{
  if(disabled)return;
  const changed=(e:StorageEvent)=>{if(e.key===COMMERCE_KEY)refresh();};
  window.addEventListener('storage',changed);
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',refresh);
  return()=>{
   window.removeEventListener('storage',changed);
   window.removeEventListener('focus',refresh);
   document.removeEventListener('visibilitychange',refresh);
  };
 },[disabled]);
 useEffect(()=>{
  if(disabled)return;
  try{
   // The storage event may not have arrived yet. Re-read before every write.
   const raw=localStorage.getItem(COMMERCE_KEY);
   const {current,saved,conflict}=raw===null
    ?{current:commerce,saved:commerce,conflict:false}
    :reconcileCommerce(previous.current,commerce,decodeCommerce(raw));
   const serialized=JSON.stringify(saved);
   if(serialized!==raw)localStorage.setItem(COMMERCE_KEY,serialized);
   previous.current=current;
   if(current!==commerce)setCommerce(current);
   if(conflict)onConflict();
  }catch{onFailure();}
 },[commerce,disabled,revision]);
}
