export const specialOffers=[
 {id:'special-discount',art:'discount',title:'Скидки до 50%',description:'На подборку отелей'},
 {id:'special-near-dates',art:'near-dates',title:'На ближайшие даты',description:'Скидки на отели'},
 {id:'special-long-stay',art:'long-stay',title:'Длительное проживание',description:'Скидки от 7 ночей'},
 {id:'special-seasonal',art:'seasonal',title:'Сезонные скидки',description:'Отели на этот сезон'},
] as const;

export function specialOffer(kind:string|undefined){
 return specialOffers.find(offer=>offer.id===kind);
}
