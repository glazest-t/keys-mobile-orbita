import {useSyncExternalStore} from 'react';
import {getPrototypeSelection,getPrototypeVariant,subscribePrototypeVariant} from './prototypeVariant';

export function usePrototypeSelection(){
 return useSyncExternalStore(subscribePrototypeVariant,getPrototypeSelection,()=>'current' as const);
}

/** Use this edition switch for November-specific product behavior. */
export function usePrototypeVariant() {
 return useSyncExternalStore(subscribePrototypeVariant, getPrototypeVariant, () => 'full' as const);
}

export function useNovember(){return usePrototypeVariant()==='november';}
