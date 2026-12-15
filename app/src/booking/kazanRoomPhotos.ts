import type {RoomPhoto} from './roomVisuals.ts';

// Третий элемент — суффикс готового кадра из галереи отеля.
// Остальные снимки лежат в rooms/ и названы по типу интерьера.
const shots={
 standard:['Двуспальная кровать','Спальня'],
 twin:['Две односпальные кровати','Спальня'],
 deluxe:['Спальня и зона отдыха','Интерьер'],
 tea:['Уголок у окна','Интерьер'],
 coffee:['Две кровати и кофемашина','Спальня'],
 breakfast:['Обеденная зона в номере','Интерьер'],
 family:['Семейное размещение','Интерьер'],
 bunk:['Двухъярусная кровать','Спальня'],
 triple:['Три спальных места','Спальня'],
 studio:['Студия с кухней','Интерьер'],
 suite:['Гостиная и отдельная спальня','Интерьер'],
 terrace:['Спальня с выходом на террасу','Спальня'],
 kitchen:['Кухня и обеденный стол','Кухня'],
 room:['Спальня','Спальня','-room'],
 bedroom:['Двуспальная кровать','Спальня','-bedroom'],
 cabin:['Спальня с видом на воду','Спальня','-cabin'],
 cover:['Интерьер номера','Интерьер',''],
 lounge:['Гостиная','Интерьер','-lounge'],
 garden:['Сад','Территория','-garden'],
 bathroom:['Ванная комната','Ванная','-bathroom'],
 dining:['Кухня и обеденная зона','Кухня','-kitchen'],
} as const;
type Shot=keyof typeof shots;
type Gallery=[Shot,Shot,...Shot[]];
type PlanGalleries=[base:Gallery,comfort:Gallery,suite:Gallery];

const galleries=new Map<string,RoomPhoto[]>();
function property(id:string,base:Gallery,extra:Record<string,Gallery>,plans:Record<string,PlanGalleries>){
 const hotel='kazan-'+id;
 function photo(shot:Shot):RoomPhoto{
  const [label,category,suffix]=shots[shot];
  const file=suffix===undefined?'rooms/'+hotel+'-'+shot:hotel+suffix;
  return {src:'/assets/hotels/kazan/'+file+'.webp',label,category};
 }
 galleries.set(hotel+'-room',base.map(photo));
 for(const [key,shots] of Object.entries(extra))galleries.set('demo-'+hotel+'-'+key+'-room',shots.map(photo));
 for(const [theme,[regular,comfort,suite]] of Object.entries(plans)){
  const key='plan-'+hotel+'-'+theme+'-room';
  galleries.set(key,regular.map(photo));
  galleries.set(key+'-comfort',comfort.map(photo));
  galleries.set(key+'-suite',suite.map(photo));
 }
}

const twin:Gallery=['twin','tea'];
const deluxe:Gallery=['deluxe','tea'];
const hotelRooms={comfort:twin,deluxe};
const double:Gallery=['room','tea'];
const hotelPlan:PlanGalleries=[double,twin,deluxe];
const diningPlan=(base:Gallery):PlanGalleries=>[base,['coffee','tea'],['breakfast','tea']];
const active:PlanGalleries=[twin,['tea','twin'],deluxe];

property('city',['standard','tea'],hotelRooms,{
 spa:hotelPlan,food:diningPlan(['standard','tea']),active,
});
property('health',['family','tea'],hotelRooms,{
 family:[['room','family','tea'],['twin','room','tea'],['deluxe','twin','tea']],
 spa:hotelPlan,food:diningPlan(['tea','room']),
});
property('style-kaban',['family','tea'],hotelRooms,{
 family:[['family','twin','tea'],['tea','room','twin'],['deluxe','twin','tea']],
 spa:hotelPlan,food:diningPlan(['tea','room']),culture:hotelPlan,
});
property('style-river',['family','tea'],hotelRooms,{
 family:[['family','tea'],['tea','family'],deluxe],
 spa:[['cover','tea'],twin,deluxe],active,
});
property('guest',['family','twin','tea'],hotelRooms,{
 family:[['family','twin','tea'],['tea','bedroom','twin'],['deluxe','twin','tea']],
 food:[['bedroom','tea'],twin,deluxe],
 nature:[['deluxe','garden'],['twin','garden'],['bedroom','garden']],
});
property('hostel',['bunk','tea'],{twin,triple:['triple','tea']},{
 food:[['tea','twin'],twin,double],
 culture:[['tea','room'],twin,double],
 discover:[double,twin,['tea','room']],
});

const apartment:Gallery=['family','bedroom','dining'];
const studio:Gallery=['studio','dining'];
const suite:Gallery=['suite','bedroom','dining'];
property('apartment',apartment,{studio,'one-bedroom':suite},{
 family:[apartment,['dining','cover','bedroom'],suite],
 romantic:[studio,['bedroom','cover','dining'],suite],
 discover:[studio,['twin','dining'],suite],
});
const apartFamily:Gallery=['family','bathroom'];
const apartStudio:Gallery=['studio','bathroom'];
const apartSuite:Gallery=['suite','bathroom'];
property('apart',apartFamily,{studio:apartStudio,'one-bedroom':apartSuite},{
 family:[apartFamily,['cover','family','bathroom'],apartSuite],
 romantic:[['cover','bathroom'],apartStudio,apartSuite],
 food:[apartStudio,['twin','bathroom'],apartSuite],
});

const terrace:Gallery=['terrace','kitchen'];
const cabinTwin:Gallery=['twin','kitchen'];
const cabinActive:PlanGalleries=[cabinTwin,['kitchen','twin'],terrace];
const house:Gallery=['family','bedroom','twin','kitchen'];
property('country',house,{terrace,'two-bedroom':['twin','bedroom','lounge','kitchen']},{
 family:[house,['kitchen','bedroom','twin','lounge'],['lounge','bedroom','twin','kitchen']],
 nature:[terrace,cabinTwin,['bedroom','lounge','kitchen']],active:cabinActive,
});
const cabin:Gallery=['family','twin','kitchen'];
property('camp',cabin,{terrace,'two-bedroom':['twin','cabin','kitchen']},{
 family:[cabin,['kitchen','family','twin'],['cabin','family','twin','kitchen']],
 spa:[terrace,cabinTwin,['cabin','kitchen']],active:cabinActive,
});

export const kazanRoomPhotos=(id:string)=>galleries.get(id);
