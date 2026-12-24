import {sharedServices,voucherMeal} from './voucherOptions.ts';
import {spaBasket} from './sanatorium.ts';
import {bookingNumber} from './bookingNumber.ts';
import {bookingCancellationPolicy,cancellationTerms} from './bookingCancellation.ts';
import {catalog,guestLabel,type Booking} from './model.ts';
import {formatMoney,roundToRubles} from './formatMoney.ts';
import {includedRateServices,rateTitle} from './roomOffers.ts';
import {extraPaymentOptions} from './paymentOptions.ts';
import {tripFacts} from './trip.ts';

export const voucherMap='/assets/documents/azure-cape.png';
const hotel='Отель «Лазурный мыс»';
const address='г. Светломорск, Морская набережная, д. 17';
const guest='Кедрова Марина Ильинична';
const mail='marina.kedrova@example.test';
const serviceMail='stay@azure-cape.example';
const date=(iso:string)=>new Date(iso+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'}).replace(/ г\.$/,'');
const timestamp=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});

export type VoucherRow={
 kind:'cover'|'heading'|'label'|'text'|'notice'|'hotel'|'contact'|'stay'|'field'|'cost'|'total'|'balance'|'room'|'rule'|'map'|'footer';
 cells:string[];
};
const row=(kind:VoucherRow['kind'],...cells:string[]):VoucherRow=>({kind,cells});
const field=(key:string,value:string)=>row('field',key,value);
const contact=(key:string,value:string)=>row('contact',key,value);

// Only the prototype's public booking facts belong here. Never use contacts,
// other guest names, free-text requests, provider links or payment identifiers.
export function bookingVoucher(b:Booking):VoucherRow[][]{
 const {draft,quote,operation}=b;
 const {search}=draft;
 const {checkIn,checkOut}=search;
 const facts=tripFacts(b);
 const number=bookingNumber(b);
 const room=catalog.rooms.find(r=>r.id===draft.roomId)!;
 const rate=catalog.rates.find(r=>r.id===draft.rateId)!;
 const tariff=draft.spa?spaBasket(draft).rows.map(({seat,program})=>seat.label+' — '+program?.name).join(', '):rateTitle(rate);
 const guests=search.adults+search.childrenAges.length;
 const created=timestamp.format(new Date(b.createdAt)).replace(/ г\. в /,', ')+' (мск)';
 const cancelled=operation.status==='cancelled';
 const pending=operation.status==='awaiting_payment';
 const paid=operation.paidCashMinor;
 const due=cancelled?operation.penaltyDueMinor||0:pending?quote.cashDueMinor:operation.dueAtHotelMinor;
 const payment=draft.method==='at_hotel'?'В отеле':draft.paymentOption==='sbp'?'СБП':
  extraPaymentOptions.find(o=>o.id===draft.paymentOption)?.label||'Банковская карта';
 const terms=cancellationTerms(checkIn,bookingCancellationPolicy(b)).join(' ');
 const status=cancelled?'Бронь отменена':pending?'Ожидает оплаты':paid?'Платёж прошёл успешно':due?'Оплата при заселении':'Оплачено баллами';
 const guide=cancelled?'Бронь отменена. Сведения о возврате есть в подтверждении отмены.':
  pending?'Чтобы оплатить бронь, откройте детали поездки в «Ключах».':
  b.stay?.status==='checked_out'?'Поездка завершена. Документы доступны в истории поездок.':
  'Чтобы изменить даты, номер, контакты или отменить бронь, откройте детали поездки в «Ключах». Возможность изменений зависит от тарифа.';
 const reference=[contact('Служебный номер',number),contact('Код доступа','K7M4Q2')];
 const spaGuests=draft.spa?spaBasket(draft).rows:undefined;
 const included=spaGuests?[...sharedServices(draft.hotelId,spaGuests.map(row=>row.program)),...spaGuests.map(({seat,program})=>seat.label+' — '+voucherMeal(draft.hotelId,program!))]:includedRateServices(rate).map(service=>service.title);
 const nights=quote.nights;
 const lodging=roundToRubles(quote.lodgingMinor);
 const perNight=Math.floor(lodging/nights);
 const priceBreakdown:VoucherRow[]=[];
 // Distribute whole-ruble remainders without changing the displayed total.
 const extra=lodging%nights;
 for(const [from,to,price] of [[0,extra,perNight+1],[extra,nights,perNight]]){
  if(to<=from)continue;
  const day=(offset:number)=>date(new Date(Date.parse(checkIn)+offset*86400000).toISOString().slice(0,10));
  priceBreakdown.push(row('cost',day(from)+' – '+day(to),price.toLocaleString('ru-RU')+' ₽ × '+(to-from),formatMoney(price*100*(to-from))));
 }
 return [
  [
   row('cover',cancelled?'Бронирование отменено':pending?'Бронь ожидает оплаты':'Подтверждение бронирования','Бронь № '+number,
    'Дата и время бронирования: '+created,'Забронировано в «Ключах» · '+hotel),
   row('label','Управление бронированием'),
   row('text',guide),
   ...reference,
   row('notice','Вход в отель со стороны набережной. Если приедете после 22:00, позвоните на стойку регистрации.'),
   row('rule'),
   row('hotel',hotel),
   contact('Адрес',address),
   contact('Телефон','+7 (000) 555-04-17 · круглосуточно'),
   contact('Email',serviceMail),
   row('rule'),
   row('heading','Детали бронирования'),
   row('stay','Заезд\n'+date(checkIn)+'\nпосле '+facts.checkInTime,'Выезд\n'+date(checkOut)+'\nдо '+facts.checkOutTime,'Ночей\n'+nights,'Гостей\n'+guests,'Номеров\n1'),
   row('label','Данные заказчика'),
   field('ФИО',guest),
   field('Телефон','+7 (000) 294-58-16'),
   field('Email',mail),
   field('Подписка на рассылку','Нет'),
   row('rule'),
   row('heading','Стоимость бронирования'),
   field('Тариф',tariff),
   field('Условия отмены',terms),
   row('room','№ 1 · '+room.title,formatMoney(quote.lodgingMinor)),
  ],
  [
   row('cost','Проживание',guestLabel(search),formatMoney(quote.lodgingMinor)),
   ...(quote.serviceTotalMinor?[row('cost','Услуги','За весь срок',formatMoney(quote.serviceTotalMinor))]:[]),
   row('total','Общая стоимость',formatMoney(quote.orderTotalMinor)),
   row('balance','Способ оплаты',payment),
   ...(operation.pointsMinor?[row('balance','Списано баллами',formatMoney(operation.pointsMinor))]:[]),
   row('balance','Внесена предоплата',formatMoney(paid)),
   ...(cancelled?[row('balance','Возврат',formatMoney(operation.refundCashMinor||0))]:[]),
   row('balance','К оплате гостем',formatMoney(due)),
   row('label','Детали платежа'),
   ...(paid?[
    field('Дата платежа',created),
    field('Сумма платежа',formatMoney(paid)),
    field('Номер заказа','738254691'),
    field('ID транзакции','460183752'),
    field('RRN','391072684523'),
    field('Банк','Банк «Янтарный берег»'),
    ...(payment==='Банковская карта'?[field('Номер карты','•••• •••• •••• 1842'),field('Тип карты','Мир')]:[]),
   ]:[]),
   field('Состояние операции',status),
   row('text','Подпись ______________________     М. П.'),
   row('label','Описание тарифа'),
   row('notice',tariff),
   row('text','В стоимость включено:\n'+included.map(item=>'•  '+item).join('\n')),
   row('notice','Условия отмены'),
   row('text',terms),
   row('label','Управление бронированием'),
   row('text',guide),
   ...reference,
  ],
  [
   row('room','№ 1 · '+room.title),
   field('Количество гостей',String(guests)),
   field('Основной гость',guest),
   field('Гражданство','Российская Федерация'),
   row('label','Детализация цены'),
   ...priceBreakdown,
   row('balance','Стоимость проживания',formatMoney(quote.lodgingMinor)),
   row('rule'),
   row('heading','Местоположение отеля «Лазурный мыс»'),
   contact('Адрес',address),
   contact('Ориентир','Напротив причала, у Липового парка'),
   row('map','Схема проезда к отелю на Морской набережной'),
   row('rule'),
   row('heading','Дополнительная информация'),
   row('text','Парковка для гостей находится во внутреннем дворе. Въезд с улицы Маячной. Чтобы открыть шлагбаум, назовите номер брони администратору.'),
   row('rule'),
   row('text','Документы, подтверждающие проживание и оплату услуг, можно получить на стойке регистрации при выезде.'),
   row('footer',hotel,address,serviceMail,'Подтверждение сформировано в «Ключах»'),
  ],
 ];
}
