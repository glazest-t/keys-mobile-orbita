import type {discoveryOffers} from './offers.ts';

export type Offer=ReturnType<typeof discoveryOffers>[number];
const stories=[
 {hotelId:'terraces-sochi',title:'Закат на террасе у моря',author:'Аня Миронова'},
 {hotelId:'kazan-country',title:'Два дня в доме среди сосен',author:'Илья Громов'},
 {hotelId:'orbit-city',title:'Кофейное утро в Москве',author:'Лиза Ветрова'},
 {hotelId:'kazan-health',title:'В спа на целый день',author:'Маша Лесная'},
 {hotelId:'orbit-sea',title:'У бассейна с видом на море',author:'Антон и Юля'},
 {hotelId:'kazan-camp',title:'Ужин у воды под звёздами',author:'Даша Семёнова'},
];

export function availableTravelReels(offers:Offer[]){
 return stories.flatMap(story=>{
  const offer=offers.find(({h})=>h.id===story.hotelId);
  return offer?[{...story,offer}]:[];
 });
}
export type Reel=ReturnType<typeof availableTravelReels>[number];
