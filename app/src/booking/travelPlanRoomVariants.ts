import facets from '../../../spec/search-facets.json' with {type:'json'};
import type catalogue from '../../../spec/travel-plan-offers.json';

type Room=(typeof catalogue.rooms)[number];
type Layout={feature:string;equipment:string};
const layouts:Record<string,[Layout,Layout]>={
 family:[{feature:'с обеденной зоной',equipment:'Обеденный стол'},{feature:'с отдельной гостиной',equipment:'Гостиная'}],
 spa:[{feature:'с креслом для отдыха',equipment:'Кресло для отдыха'},{feature:'с тихой зоной отдыха',equipment:'Диван для отдыха'}],
 romantic:[{feature:'с кроватью «Queen size»',equipment:'Кровать «Queen size»'},{feature:'с зоной для ужина',equipment:'Обеденный стол'}],
 food:[{feature:'с кофемашиной',equipment:'Кофемашина'},{feature:'с обеденной зоной',equipment:'Обеденный стол'}],
 nature:[{feature:'с верандой',equipment:'Веранда'},{feature:'с панорамными окнами',equipment:'Панорамные окна'}],
 culture:[{feature:'с рабочим столом',equipment:'Рабочий стол'},{feature:'с гостиной',equipment:'Гостиная'}],
 active:[{feature:'со шкафом для экипировки',equipment:'Шкаф для экипировки'},{feature:'с сушильной зоной',equipment:'Сушилка для одежды'}],
 discover:[{feature:'с ремесленным декором',equipment:'Декор ручной работы'},{feature:'с авторской мебелью',equipment:'Авторская мебель'}],
};
const roomClasses:Record<string,[string,string]> = {
 'Квартира':['Студия','Апартаменты'],
 'Апарт-отель':['Студия','Апартаменты'],
 'Загородный дом':['Дом','Коттедж'],
 'База отдыха':['Домик','Коттедж'],
 'Хостел':['Отдельный номер','Улучшенный отдельный номер'],
};

export function travelPlanRoomVariants(room:Room,category:string){
 const roomLayouts=layouts[category];
 if(!roomLayouts)return [];
 const type=(facets.hotels as Record<string,{type:string}>)[room.hotelId]?.type;
 const labels=roomClasses[type]??['Улучшенный номер','Полулюкс'];
 const family=category==='family';
 const bedrooms=room.title.includes('тремя спальнями')?3:room.title.includes('двумя спальнями')?2:1;
 return roomLayouts.map(({feature,equipment},index)=>{
  const suite=index===1;
  const key=suite?'suite':'comfort';
  const label=family?(type==='Квартира'||type==='Апарт-отель'?'Семейные апартаменты':
   type==='Загородный дом'||type==='База отдыха'?'Семейный дом':suite?'Семейный полулюкс':'Семейный номер'):labels[index];
  const retained=family?room.equipment:room.equipment.filter(item=>!/кроват|односпальн|двуспальн/u.test(item.toLowerCase()));
  const bed=category==='romantic'?(suite?'Кровать «King size»':equipment):
   suite?'Кровать «Queen size»':'Две односпальные кровати';
  return {
   key,priceFactor:suite?1.18:1.06,
   room:{...room,id:`${room.id}-${key}`,title:`${label} ${feature}`,bedrooms,
    areaSquareMeters:room.areaSquareMeters+(suite?12:4),
    equipment:[...new Set([...(family?[]:[bed]),...retained,equipment,'Wi-Fi','Ванная комната'])]},
  };
 });
}
