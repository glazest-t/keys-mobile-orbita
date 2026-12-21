import type {FamiliarFeature} from './stayRecommendations.ts';

// Describe the hotels the guest booked, without inferring what they used or liked.
const locations=[
 ['У моря','у моря'],['В горах','в горах'],['В центре','в центре города'],
 ['На природе','на природе'],['Тихое место','в тихом месте'],['Парк рядом','рядом с парком'],
 ['Рядом с достопримечательностями','рядом с достопримечательностями'],['Историческое здание','в историческом здании'],
] as const;
const amenities=[
 ['Спа','спа'],['Бассейн','бассейном'],['Завтрак','завтраками'],['Дизайн','необычным интерьером'],
 ['С детьми','удобствами для детей'],['Ресторан','рестораном'],['Сауна','сауной'],
 ['Вид из окна','красивым видом из окна'],['Кухня','кухней'],
] as const;
const list=new Intl.ListFormat('ru',{type:'conjunction'});

export function familiarProfileParts(features:ReadonlySet<FamiliarFeature>,multiple:boolean,maxAmenities:number){
 const place=locations.find(([key])=>features.has(key))?.[1];
 const extras=amenities.filter(([key])=>features.has(key)).slice(0,maxAmenities).map(([,label])=>label);
 const intro=multiple?'Вы бронировали отели':'Вы бронировали отель';
 const details:string[]=place?[place]:[];
 if(extras.length)details.push((extras[0]==='спа'?'со ':'с ')+list.format(extras).replace(' и ',' и '));
 if(details.length)return {intro,highlight:details.join(' ')};
 if(features.has('Можно с питомцем'))return {intro:intro+',',highlight:'где можно остановиться с питомцем'};
 return {intro:'Нашли отели, похожие на те, что вы бронировали',highlight:''};
}

export function familiarProfile(features:ReadonlySet<FamiliarFeature>,multiple:boolean){
 const {intro,highlight}=familiarProfileParts(features,multiple,3);
 return highlight?intro+' '+highlight:intro;
}

const reasons:Record<FamiliarFeature,string>={
 'Спа':'После прогулки можно заглянуть в спа прямо в отеле',
 'Завтрак':'Утром можно позавтракать прямо в отеле',
 'Дизайн':'Номера с необычным интерьером',
 'У моря':'Море рядом — можно гулять по берегу',
 'Бассейн':'День можно начать с заплыва в бассейне',
 'Тихое место':'Здесь можно отдохнуть от шума',
 'В центре':'Вы будете жить в самом центре города',
 'В горах':'Можно отдохнуть в горах',
 'С детьми':'Здесь удобно отдыхать всей семьёй',
 'На природе':'Можно провести выходные на природе',
 'Можно с питомцем':'Можно взять с собой питомца',
 'Ресторан':'На ужин можно заглянуть в ресторан отеля',
 'Сауна':'После прогулки можно согреться в сауне',
 'Вид из окна':'Из окон открывается красивый вид',
 'Парк рядом':'Рядом с отелем есть парк для прогулок',
 'Кухня':'Есть кухня, где можно готовить самостоятельно',
 'Историческое здание':'Отель расположен в историческом здании',
 'Рядом с достопримечательностями':'До достопримечательностей недалеко',
};

export function familiarComparisonTitle(source:{id:string;name:string}){
 if(source.id==='orbit-sea')return 'Что общего с Mantera в Сочи';
 const name=source.name.replace(/^Отель\s+/iu,'');
 const quoted=name.startsWith('«')?name:`«${name}»`;
 const location=source.id==='spb-style-garden'?'в Петербурге':source.id==='altai-style-river'?'на Алтае':'';
 if(location)return 'Что общего с отелем '+quoted.replaceAll(' ',' ')+' '+location;
 return 'Что общего с отелем '+quoted;
}

export function familiarReason({feature,shared}:{feature:FamiliarFeature;shared:readonly FamiliarFeature[]}){
 const has=(key:FamiliarFeature)=>shared.includes(key);
 if(feature==='Спа'&&has('Бассейн'))return has('Парк рядом')
  ?'В отеле есть спа и бассейн, а рядом — парк для прогулок'
  :'Можно поплавать в бассейне и отдохнуть в спа';
 if(feature==='Парк рядом'&&has('Спа'))return 'После прогулки по парку можно отдохнуть в спа';
 if(feature==='Завтрак'&&has('Ресторан'))return 'Утром можно позавтракать в ресторане отеля';
 if(feature==='Ресторан'&&has('Завтрак'))return 'В отеле есть свой ресторан. Здесь же можно позавтракать';
 if(feature==='У моря'&&has('Завтрак'))return 'После завтрака можно прогуляться к морю';
 if(feature==='С детьми'&&has('Завтрак'))return 'Можно позавтракать всей семьёй прямо в отеле';
 if(feature==='Тихое место'&&has('Завтрак'))return 'Здесь тихо, а по утрам в отеле подают завтрак';
 if(feature==='На природе'&&has('Тихое место'))return 'Здесь тоже можно отдохнуть на природе вдали от шума';
 if(feature==='Дизайн'&&has('В центре'))return 'Стильные номера в самом центре города';
 return reasons[feature];
}
