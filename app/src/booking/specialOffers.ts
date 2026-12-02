export const nearOfferDays=7;
export const minimumLongStayNights=7;
export const minimumEarlyBookingDays=14;
export const earlyBookingLabel='Раннее бронирование';

export const specialOffers=[
 {id:'special-discount',art:'discount',title:'Скидки до 50%',badgeLabel:'Скидка на проживание',compactBadgeLabel:'Скидка на отель',description:'На подборку отелей',details:'От обычной цены проживания'},
 {id:'special-near-dates',art:'near-dates',title:'На ближайшие даты',badgeLabel:'Скидка на ближайшие даты',compactBadgeLabel:'Ближайшие даты',description:'Скидки на отели',details:`Заезд в ближайшие ${nearOfferDays} дней`},
 {id:'special-long-stay',art:'long-stay',title:'Длительное проживание',badgeLabel:`Скидка за проживание от ${minimumLongStayNights} ночей`,compactBadgeLabel:`От ${minimumLongStayNights} ночей`,description:`Скидки от ${minimumLongStayNights} ночей`,details:`При бронировании от ${minimumLongStayNights} ночей`},
 {id:'special-early-booking',art:'seasonal',title:earlyBookingLabel,badgeLabel:'Скидка за раннее бронирование',compactBadgeLabel:'Ранняя бронь',description:`От ${minimumEarlyBookingDays} дней до заезда`,details:`Заезд через ${minimumEarlyBookingDays} дней или позже`},
] as const;
export type SpecialOffer=typeof specialOffers[number];

export function specialOffer(kind:string|undefined){
 const id=kind==='special-seasonal'?'special-early-booking':kind;
 return specialOffers.find(offer=>offer.id===id);
}

export function specialOfferArtwork(art:typeof specialOffers[number]['art']){
 return `/brand/illustrations/special-offers/${art}.png`;
}

function daysUntilCheckIn(checkIn:string){
 const today=new Date().toLocaleDateString('en-CA');
 return (Date.parse(checkIn)-Date.parse(today))/86400000;
}

export function isNearOfferCheckIn(checkIn:string){
 const days=daysUntilCheckIn(checkIn);
 return days>=0&&days<nearOfferDays;
}

export function isEarlyOfferCheckIn(checkIn:string){
 return daysUntilCheckIn(checkIn)>=minimumEarlyBookingDays;
}
