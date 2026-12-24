import {useSyncExternalStore} from 'react';
import {getAppTheme,subscribeAppTheme} from './appTheme';
export function useAppTheme(){return useSyncExternalStore(subscribeAppTheme,getAppTheme,()=> 'light' as const);}

function subscribeEffectiveTheme(notify:()=>void){
 const media=window.matchMedia('(prefers-color-scheme: dark)');
 const unsubscribe=subscribeAppTheme(notify);
 media.addEventListener('change',notify);
 return ()=>{unsubscribe();media.removeEventListener('change',notify);};
}
export function useDarkTheme(){
 return useSyncExternalStore(subscribeEffectiveTheme,()=>document.documentElement.dataset.appTheme==='dark',()=>false);
}
