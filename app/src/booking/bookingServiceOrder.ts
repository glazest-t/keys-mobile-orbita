import {bookingAddOnDetails,type BookingAddOnKind} from './bookingAddOns.ts';

const servicesByPlan:Record<string,readonly BookingAddOnKind[]>={
 spa:['spa','fitness'],
 romantic:['dinner','bouquet','spa'],
 food:['dinner','breakfast','groceries'],
 family:['breakfast','games','transfer'],
 nature:['picnic'],
 culture:['guide'],
 active:['fitness','picnic'],
 discover:['guide'],
};

export function prioritizeBookingServices<T extends {id:string}>(services:readonly T[],themes:readonly string[]=[]){
 const kinds=[...new Set(themes.flatMap(theme=>servicesByPlan[theme]||[]))];
 const priority=new Map(kinds.map((kind,index)=>[kind,index]));
 const preferred:{service:T;rank:number}[]=[],other:T[]=[];
 for(const service of services){
  const details=bookingAddOnDetails(service.id);
  const rank=details&&priority.get(details.kind);
  if(rank===undefined)other.push(service);
  else preferred.push({service,rank});
 }
 return {preferred:preferred.sort((a,b)=>a.rank-b.rank).map(({service})=>service),other};
}
