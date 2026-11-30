const servicesByPlan:Record<string,readonly string[]>={
 spa:['sea-spa'],
 romantic:['sea-dinner'],
 food:['sea-dinner','sea-breakfast'],
 family:['sea-breakfast','sea-transfer'],
};

export function prioritizeBookingServices<T extends {id:string}>(services:readonly T[],themes:readonly string[]=[]){
 const ids=[...new Set(themes.flatMap(theme=>servicesByPlan[theme]||[]))];
 const priority=new Map(ids.map((id,index)=>[id,index]));
 const preferred=services.filter(service=>priority.has(service.id))
  .sort((a,b)=>priority.get(a.id)!-priority.get(b.id)!);
 return {preferred,other:services.filter(service=>!priority.has(service.id))};
}
