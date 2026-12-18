import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,initialCommerce,ensureAccount,startDraft,quoteDraft,commitBooking,cancelBooking,decodeCommerce} from '../app/src/booking/model.ts';
import {bookingMealLabel} from '../app/src/booking/roomOffers.ts';
import {tripFacts} from '../app/src/booking/trip.ts';
import {stayBill} from '../app/src/booking/stayBill.ts';
import {settleTimeServiceAtHotel} from '../app/src/booking/serviceSettlement.ts';
import {amendmentInput,amendmentAddOns,amendmentServiceOptions,previewAmendment,commitAmendment,setAmendmentServiceCount} from '../app/src/booking/amendment.ts';
import {bookingCostLines} from '../app/src/booking/bookingPaymentView.ts';
import {bookingServiceLabel,maxServiceQuantity} from '../app/src/booking/bookingAddOns.ts';
import {tripDocument} from '../app/src/booking/documents.ts';
const owner='+79001234567',now='2026-10-22T12:00:00Z';
function fixture(method='online',points=true,services=[],hotelId='orbit-sea'){let s=ensureAccount(initialCommerce(),owner);s.search={...s.search,checkIn:'2026-11-13',checkOut:'2026-11-15',adults:2};s=startDraft(s,hotelId,'amend-test');s.draft={...s.draft,contact:{name:'Анна',surname:'Примерова',phone:owner,email:'anna@example.test'},method,usePoints:points,services,additionalGuest:{name:'Иван',surname:'Примеров'},stayWishes:{options:['Тихий номер'],note:'Подальше от лифта'}};return commitBooking(s,owner,quoteDraft(s,owner),'success',now);}
const input=(s,patch={})=>({search:{...s.bookings[0].draft.search,...patch},services:[...s.bookings[0].draft.services]});
test('Продление: предварительный расчёт не меняет бронь; отказ атомарен; повтор списывает только разницу один раз',()=>{
 const s=fixture(),before=structuredClone(s),p=previewAmendment(s,owner,'amend-test',input(s,{checkOut:'2026-11-16'}),now);
 assert.equal(p.extraPaid,1349000);assert.deepEqual(s,before);
 assert.throws(()=>commitAmendment(s,owner,p,'change-1','failure',now),/Исходная бронь/);assert.deepEqual(s,before);
 const next=commitAmendment(s,owner,p,'change-1','success',now),b=next.bookings[0];assert.equal(b.draft.search.checkOut,'2026-11-16');assert.equal(b.operation.paidCashMinor,s.bookings[0].operation.paidCashMinor+1349000);
 assert.deepEqual(next.payment.balances,s.payment.balances);assert.deepEqual(b.draft.stayWishes,s.bookings[0].draft.stayWishes);assert.deepEqual(b.draft.additionalGuest,s.bookings[0].draft.additionalGuest);
 assert.equal(commitAmendment(next,owner,p,'change-1','success',now),next);assert.throws(()=>commitAmendment(next,owner,p,'change-2','success',now),/уже изменилась/);
 assert.equal(decodeCommerce(JSON.stringify(next)).bookings[0].revision,1);
});
test('Сокращение поездки возвращает только разницу; последующая отмена возвращает остаток',()=>{
 const s=fixture(),p=previewAmendment(s,owner,'amend-test',input(s,{checkOut:'2026-11-14'}),now);assert.equal(p.refund,1349000);
 const next=commitAmendment(s,owner,p,'shorter','success',now),cancelled=cancelBooking(next,owner,'amend-test',now);
 assert.equal(cancelled.bookings[0].operation.refundCashMinor+p.refund,s.bookings[0].operation.paidCashMinor);
 assert.equal(cancelled.payment.balances['keys:'+owner],4860);assert.equal(cancelled.payment.balances['hotel:orbit-sea:'+owner],1240);
});
test('При оплате в отеле меняется остаток, бесплатная смена гостей не запускает оплату',()=>{
 const s=fixture('at_hotel'),p=previewAmendment(s,owner,'amend-test',input(s,{adults:1}),now);assert.equal(p.extraPaid,0);assert.equal(p.refund,0);
 const next=commitAmendment(s,owner,p,'guest','failure',now);assert.equal(next.bookings[0].operation.paidCashMinor,0);assert.equal(next.bookings[0].operation.dueAtHotelMinor,s.bookings[0].operation.dueAtHotelMinor);assert.equal(next.bookings[0].draft.additionalGuest,undefined);
 const longer=previewAmendment(next,owner,'amend-test',input(next,{checkOut:'2026-11-16'}),now);assert.equal(longer.extraPaid,0);assert.equal(longer.dueAtHotel,p.dueAtHotel+1349000);
});
test('Лишние баллы возвращаются в исходные кошельки, новые баллы не расходуются',()=>{
 let s=ensureAccount(initialCommerce(),owner);s.payment.balances['keys:'+owner]=50000;s.payment.balances['hotel:orbit-sea:'+owner]=20000;s.search={...s.search,checkIn:'2026-11-13',checkOut:'2026-11-15',adults:2};s=startDraft(s,'orbit-sea','points');s.draft={...s.draft,usePoints:true,contact:{name:'Анна',surname:'Примерова',phone:owner,email:'anna@example.test'}};s=commitBooking(s,owner,quoteDraft(s,owner),'success',now);
 const p=previewAmendment(s,owner,'points',input(s,{checkOut:'2026-11-14'}),now);assert.equal(p.refund,0);assert.equal(p.hotelReturn,6510);assert.equal(p.keysReturn,6980);
 const next=commitAmendment(s,owner,p,'points-back','success',now),cancelled=cancelBooking(next,owner,'points',now);assert.equal(cancelled.payment.balances['keys:'+owner],50000);assert.equal(cancelled.payment.balances['hotel:orbit-sea:'+owner],20000);
});
test('Проверяются владелец, статус, вместимость, даты, наличие; своя бронь не занимает дополнительное место',()=>{
 const s=fixture();assert.throws(()=>previewAmendment(s,'another','amend-test',input(s),now),/не найдена/);assert.throws(()=>previewAmendment(s,owner,'amend-test',input(s,{adults:3}),now),/недоступен/);assert.doesNotThrow(()=>previewAmendment(s,owner,'amend-test',input(s,{checkOut:'2026-11-20'}),now));
 const occupied={...s,bookings:[...s.bookings,{...s.bookings[0],id:'other1'},{...s.bookings[0],id:'other2'}]};assert.doesNotThrow(()=>previewAmendment(occupied,owner,'amend-test',input(s),now));
 occupied.bookings.push({...s.bookings[0],id:'other3'});assert.throws(()=>previewAmendment(occupied,owner,'amend-test',input(s),now),/недоступен/);
 assert.throws(()=>previewAmendment(cancelBooking(s,owner,'amend-test',now),owner,'amend-test',input(s),now),/Отменённую/);assert.throws(()=>previewAmendment(s,owner,'amend-test',input(s),'2026-11-13T12:00:00Z'),/начала заезда/);
});
test('Завтрак пересчитывается по гостям и ночам, ранний заезд включается в разницу; посторонний черновик не меняется',()=>{
 let s=fixture('online',true,['sea-breakfast']);
 const p=previewAmendment(s,owner,'amend-test',input(s,{adults:1}),now);assert.equal(p.quote.serviceTotalMinor,2*150000);
 s=fixture();s=startDraft(s,'pine-sochi','unrelated');
 const original=structuredClone(s.draft),i=input(s);i.services.push('sea-early');const next=commitAmendment(s,owner,previewAmendment(s,owner,'amend-test',i,now),'early','success',now);
 assert.deepEqual(next.draft,original);assert.equal(next.bookings[0].changes[0].paidMinor,250000);
});
test('FR сохраняет забронированный тариф и не подключает программу отеля при изменении',()=>{
 let s=ensureAccount(initialCommerce(),owner);s.accounts[owner].hotelierStatus='approved';s.search={...s.search,checkIn:'2026-11-13',checkOut:'2026-11-15',adults:2};s=startDraft(s,'orbit-sea','friendly');s.draft={...s.draft,rateId:'sea-friendly-rate',usePoints:true,contact:{name:'Анна',surname:'Примерова',phone:owner,email:'anna@example.test'}};s=commitBooking(s,owner,quoteDraft(s,owner),'success',now);s.accounts[owner].hotelierStatus='none';
 const p=previewAmendment(s,owner,'friendly',input(s,{checkOut:'2026-11-16'}),now);assert.equal(p.quote.hotelDiscountMinor,0);assert.equal(p.quote.applied.hotelPoints,0);assert.equal(p.extraPaid,923000);
 const next=commitAmendment(s,owner,p,'fr-extend','success',now);assert.equal(next.payment.balances['hotel:orbit-sea:'+owner],1240);
});
test('Бесплатная смена состава онлайн-брони не требует оплаты и не трогает деньги',()=>{
 const s=fixture(),p=previewAmendment(s,owner,'amend-test',input(s,{adults:1}),now);assert.equal(p.extraPaid,0);
 const next=commitAmendment(s,owner,p,'free-guest','failure',now);assert.equal(next.bookings[0].operation.paidCashMinor,s.bookings[0].operation.paidCashMinor);assert.deepEqual(next.payment.balances,s.payment.balances);
});

test('Номер и тариф: только тот же отель, доступный тариф и атомарная доплата',()=>{
 const s=fixture(),before=structuredClone(s),base=input(s),nextRate={...base,roomId:'sea-deluxe',rateId:'sea-deluxe-flex'};
 // Pick an available public alternative from the same local catalogue.
 const rates=catalog.rates.filter(r=>r.hotelId===s.bookings[0].draft.hotelId&&r.kind==='standard'&&r.id!==s.bookings[0].draft.rateId);
 const rate=rates.find(r=>{try{previewAmendment(s,owner,'amend-test',{...base,roomId:r.roomId,rateId:r.id},now);return true;}catch{return false;}});
 assert.ok(rate);Object.assign(nextRate,{roomId:rate.roomId,rateId:rate.id});
 const p=previewAmendment(s,owner,'amend-test',nextRate,now);assert.deepEqual(s,before);
 assert.equal(p.quote.rateId,rate.id);
 const next=commitAmendment(s,owner,p,'room-change','success',now);
 assert.equal(next.bookings[0].draft.roomId,rate.roomId);assert.equal(next.bookings[0].draft.rateId,rate.id);
 assert.deepEqual(next.bookings[0].changes[0].previousDraft,before.bookings[0].draft);
 assert.throws(()=>previewAmendment(s,owner,'amend-test',{...base,roomId:'unknown',rateId:rate.id},now),/этого отеля/);
 assert.throws(()=>previewAmendment(s,owner,'amend-test',{...base,rateId:'sea-friendly-rate'},now),/недоступен/);
});
test('Данные гостей и пожелания применяются вместе, не меняют деньги и не трогают профиль',()=>{
 const s=fixture(),before=structuredClone(s),i={...input(s),contact:{...s.bookings[0].draft.contact,name:'Мария'},guests:[{name:'Павел',surname:'Тестовый'}],wishes:'Номер подальше от лифта'};
 const p=previewAmendment(s,owner,'amend-test',i,now);assert.equal(p.extraPaid,0);assert.equal(p.refund,0);assert.deepEqual(s,before);
 const next=commitAmendment(s,owner,p,'people-change','success',now);assert.equal(next.bookings[0].draft.contact.name,'Мария');assert.equal(next.bookings[0].draft.additionalGuest.name,'Павел');assert.equal(next.bookings[0].draft.stayWishes.note,i.wishes);assert.deepEqual(next.accounts,s.accounts);assert.deepEqual(next.payment.balances,s.payment.balances);
 assert.throws(()=>previewAmendment(s,owner,'amend-test',{...i,contact:{...i.contact,email:'invalid'}},now),/Проверьте/);
 assert.throws(()=>previewAmendment(s,owner,'amend-test',{...i,guests:[{name:'Павел',surname:''}]},now),/фамилию/);
 assert.throws(()=>previewAmendment(s,owner,'amend-test',{...i,wishes:'а'.repeat(501)},now),/500/);
});
test('Подтверждение защищено от устаревшей версии и сохраняет черновик при неудачной доплате',()=>{
 const s=fixture(),i={...input(s,{checkOut:'2026-11-16'}),contact:{...s.bookings[0].draft.contact,name:'Мария'}},p=previewAmendment(s,owner,'amend-test',i,now),before=structuredClone(s);
 assert.throws(()=>commitAmendment(s,owner,p,'atomic','failure',now),/Исходная бронь/);assert.deepEqual(s,before);
 const revised={...s,bookings:s.bookings.map(b=>({...b,revision:2}))};assert.throws(()=>commitAmendment(revised,owner,p,'stale','success',now),/уже изменилась/);
 const next=commitAmendment(s,owner,p,'atomic','success',now);assert.equal(next.bookings[0].draft.contact.name,'Мария');assert.equal(next.bookings[0].draft.search.checkOut,'2026-11-16');assert.equal(commitAmendment(next,owner,p,'atomic','success',now),next);
});
test('Услуги добавляются вместе только после подтверждения, без повторного списания и потери скидок',()=>{
 const s=fixture('online',true,['sea-transfer']),b=s.bookings[0],before=structuredClone(s);
 const i=input(s);
 i.services.push('sea-breakfast','sea-spa','sea-breakfast');
 const p=previewAmendment(s,owner,b.id,i,now);
 assert.deepEqual(p.input.services,['sea-transfer','sea-breakfast','sea-spa']);
 assert.equal(p.extraPaid,2*2*150000+480000);
 assert.equal(p.quote.lodgingMinor,b.quote.lodgingMinor);
 assert.deepEqual(p.quote.applied,b.quote.applied);
 assert.deepEqual(p.quote.discountSteps,b.quote.discountSteps);
 assert.throws(()=>commitAmendment(s,owner,p,'extras','failure',now),/Доплата не прошла/);
 assert.deepEqual(s,before);
 const changed=commitAmendment(s,owner,p,'extras','success',now);
 const saved=decodeCommerce(JSON.stringify(changed)).bookings[0];
 assert.deepEqual(saved.draft.services,p.input.services);
 assert.equal(saved.operation.paidCashMinor,b.operation.paidCashMinor+p.extraPaid);
 assert.deepEqual(amendmentAddOns(saved).map(item=>item.id),['sea-dinner','add-on-orbit-sea-cosmetics','add-on-orbit-sea-spa','add-on-orbit-sea-bouquet']);
 assert.equal(bookingMealLabel(catalog.rates.find(r=>r.id===saved.draft.rateId),saved.draft.services),'Добавлен завтрак');
 assert.equal(commitAmendment(changed,owner,p,'extras','success',now),changed);
});
test('Количество услуг в черновике, доплате, деталях и документах совпадает, повторный заказ оплачивается по разнице',()=>{
 const state=fixture(),booking=state.bookings[0],initial=amendmentInput(booking);
 const kit='add-on-orbit-sea-cosmetics',massage='add-on-orbit-sea-spa',bouquet='add-on-orbit-sea-bouquet';
 const withKits=setAmendmentServiceCount(initial,kit,2);
 assert.deepEqual(setAmendmentServiceCount(withKits,kit,0),initial);
 assert.equal(previewAmendment(state,owner,booking.id,setAmendmentServiceCount(withKits,kit,1),now).extraPaid,45000);
 let form=setAmendmentServiceCount(withKits,massage,3);
 form=setAmendmentServiceCount(form,bouquet,2);
 form=setAmendmentServiceCount(form,'sea-breakfast',1);
 const preview=previewAmendment(state,owner,booking.id,form,now);
 assert.equal(preview.extraPaid,2*45000+3*320000+2*250000+4*150000);
 assert.deepEqual(booking.draft.services,[]);
 assert.throws(()=>commitAmendment(state,owner,preview,'count','failure',now),/Доплата не прошла/);
 const changed=decodeCommerce(JSON.stringify(commitAmendment(state,owner,preview,'count','success',now)));
 const saved=changed.bookings[0],reopened=amendmentInput(saved);
 assert.deepEqual(reopened.serviceQuantities,{[kit]:2,[massage]:3,[bouquet]:2});
 assert.equal(previewAmendment(changed,owner,saved.id,reopened,now).extraPaid,0);
 assert.equal(previewAmendment(changed,owner,saved.id,input(changed),now).extraPaid,0);
 assert.deepEqual(bookingCostLines(saved.draft,saved.quote).services.map(s=>s.amount),[90000,960000,500000,600000]);
 assert.equal(bookingServiceLabel(massage,reopened.serviceQuantities),'Расслабляющий массаж × 3');
 const docs=tripDocument(saved,'confirmation');
 assert.ok(docs.sections.find(s=>s.title==='Услуги в брони').rows.some(([,label])=>label==='Букет цветов × 2'));
 const another=previewAmendment(changed,owner,saved.id,setAmendmentServiceCount(reopened,kit,3),now);
 assert.equal(another.extraPaid,45000);
 assert.throws(()=>previewAmendment(changed,owner,saved.id,setAmendmentServiceCount(reopened,kit,1),now),/уменьшить/);
 assert.throws(()=>previewAmendment(changed,owner,saved.id,setAmendmentServiceCount(reopened,kit,0),now),/услуги/i);
});
test('Количество проверяется, услуги с фиксированной ценой и автоматические завтраки нельзя умножить вручную',()=>{
 const state=fixture('at_hotel',false),booking=state.bookings[0],initial=amendmentInput(booking);
 const kit='add-on-orbit-sea-cosmetics';
 const preview=(services,serviceQuantities)=>previewAmendment(state,owner,booking.id,{...initial,services,serviceQuantities},now);
 for(const count of [0,-1,1.5,NaN,maxServiceQuantity+1])assert.throws(()=>preview([kit],{[kit]:count}),/количество/);
 for(const id of ['sea-spa','sea-breakfast'])assert.throws(()=>preview([id],{[id]:2}),/количество/);
 assert.throws(()=>preview([],{[kit]:2}),/количество/);
 const p=preview([kit,kit],{[kit]:3});
 assert.equal(p.extraPaid,0);
 assert.equal(p.dueAtHotel,booking.operation.dueAtHotelMinor+3*45000);
});
test('Для каждого объекта видны причины недоступности услуг даже после заказа всех дополнений',()=>{
 for(const hotel of catalog.hotels){
  const rate=catalog.rates.find(r=>r.hotelId===hotel.id);
  assert.ok(rate,hotel.id);
  const draft={hotelId:hotel.id,rateId:rate.id,services:[],search:{adults:2,childrenAges:[]}};
  const {available,locked}=amendmentServiceOptions({draft});
  assert.equal(locked.length,2,hotel.id);
  assert.ok(locked.every(item=>item.unavailableReason.trim()&&!available.some(s=>s.id===item.id)),hotel.id);
  draft.services=catalog.services.filter(s=>s.hotelId===hotel.id).map(s=>s.id);
  const allBooked=amendmentServiceOptions({draft});
  assert.equal(allBooked.available.length,0);
  assert.equal(allBooked.locked.length,2);
  assert.ok(allBooked.locked.every(item=>!draft.services.includes(item.id)),hotel.id);
 }
});
test('В обычной брони на двоих можно добавить ужин, а закрытые услуги не попадают в расчёт',()=>{
 const s=fixture(),b=s.bookings[0],{available,locked}=amendmentServiceOptions(b);
 assert.ok(available.some(item=>item.id==='sea-dinner'));
 assert.ok(locked.some(item=>item.id==='sea-transfer'));
 for(const {id} of locked){
  assert.throws(()=>previewAmendment(s,owner,b.id,{...input(s),services:[id]},now),/Услуга недоступна/);
 }
});
test('В изменении брони доступны услуги выбранного объекта, в том числе с оплатой при заезде',()=>{
 const s=fixture('at_hotel',false,[],'pine-sochi'),b=s.bookings[0];
 const service=amendmentAddOns(b).find(item=>item.id==='add-on-pine-sochi-guide');
 const p=previewAmendment(s,owner,b.id,{...input(s),services:[service.id]},now);
 assert.equal(p.extraPaid,0);
 assert.equal(p.dueAtHotel,b.operation.dueAtHotelMinor+service.unitPriceMinor);
 assert.throws(()=>previewAmendment(s,owner,b.id,{...input(s),services:['sea-spa']},now),/Услуга недоступна/);
});
test('Нельзя удалить оплаченную услугу или добавить завтрак поверх тарифа и отдельного заказа',()=>{
 const s=fixture('online',false,['sea-transfer']),b=s.bookings[0];
 const rateId='sea-standard-breakfast',i={...input(s),services:['sea-transfer','sea-breakfast']};
 assert.ok(!amendmentAddOns(b,rateId).some(item=>item.id==='sea-breakfast'));
 assert.throws(()=>previewAmendment(s,owner,b.id,{...i,rateId},now),/Услуга недоступна/);
 assert.throws(()=>previewAmendment(s,owner,b.id,{...i,services:[]},now),/услуги/i);
 b.serviceRequests=[{kind:'breakfast',mode:'buffet',date:'2026-11-14',status:'confirmed',settlement:'at_hotel'}];
 assert.throws(()=>previewAmendment(s,owner,b.id,i,now),/Услуга недоступна/);
 b.serviceRequests[0].status='cancelled';
 assert.doesNotThrow(()=>previewAmendment(s,owner,b.id,i,now));
});
function previewTimes(s,arrival,departure,extra={}){
 const b=s.bookings[0];
 return previewAmendment(s,owner,b.id,{...amendmentInput(b),stayTimes:{arrival,departure},...extra},now);
}
test('Бесплатные часы сохраняются вместе с датами и не меняют оплату или список услуг',()=>{
 const s=fixture('online',true,['sea-breakfast']),b=s.bookings[0];
 const p=previewTimes(s,'17:00','11:00',{search:{...b.draft.search,checkIn:'2026-11-14',checkOut:'2026-11-16'}});
 assert.equal(p.extraPaid,0);assert.equal(p.totalMinor,b.quote.orderTotalMinor);
 const changed=commitAmendment(s,owner,p,'time-free','success',now);
 const saved=decodeCommerce(JSON.stringify(changed)).bookings[0];
 assert.equal(saved.draft.search.checkIn,'2026-11-14');
 assert.equal(tripFacts(saved).checkInTime,'17:00');
 assert.equal(tripFacts(saved).checkOutTime,'11:00');
 assert.deepEqual(saved.draft.services,['sea-breakfast']);
 assert.equal(stayBill(saved).due,0);
});
test('Ранний заезд и поздний выезд оплачиваются на месте, остальные услуги сохраняются одной операцией',()=>{
 const s=fixture(),original=structuredClone(s);
 const p=previewTimes(s,'10:00','18:00',{services:['sea-spa']});
 assert.equal(p.extraPaid,480000);
 assert.equal(p.totalMinor,p.previousTotalMinor+480000+250000+600000);
 assert.throws(()=>commitAmendment(s,owner,p,'combined','failure',now),/Доплата не прошла/);
 assert.deepEqual(s,original);
 const amended=commitAmendment(s,owner,p,'combined','success',now);
 assert.equal(commitAmendment(amended,owner,p,'combined','success',now),amended);
 const b=amended.bookings[0];
 assert.equal(tripFacts(b).checkInTime,'10:00');assert.equal(tripFacts(b).checkOutTime,'18:00');
 assert.equal(stayBill(b).due,850000);assert.equal(stayBill(b).total,p.totalMinor);
 assert.deepEqual(b.draft.services,['sea-spa']);
 assert.deepEqual(amendmentInput(b).stayTimes,{arrival:'10:00',departure:'18:00'});
 const second=previewTimes(amended,'09:00','12:00');
 assert.equal(second.previousTotalMinor,p.totalMinor);assert.equal(second.totalMinor,p.totalMinor-600000);
 const moved=commitAmendment(amended,owner,second,'move','success',now).bookings[0];
 assert.equal(stayBill(moved).due,250000);assert.equal(stayBill(moved).charges.length,1);
 assert.equal(tripFacts(moved).checkInTime,'09:00');assert.equal(tripFacts(moved).checkOutTime,'12:00');
});
test('Нельзя выбрать недоступный час или перезаписать оплаченный в отеле заказ',()=>{
 const s=fixture();
 assert.throws(()=>previewTimes(s,'03:00','12:00'),/время заезда/);
 assert.throws(()=>previewTimes(s,'15:00','17:00'),/время выезда/);
 const early=previewTimes(s,'09:00','12:00');
 const next=commitAmendment(s,owner,early,'early-order','success',now);
 const paid=settleTimeServiceAtHotel(next,owner,'amend-test',next.bookings[0].serviceRequests[0].id);
 assert.throws(()=>previewTimes(paid,'15:00','12:00'),/время заезда/);
 s.bookings[0].timeServiceAvailability={arrival:false};
 assert.throws(()=>commitAmendment(s,owner,early,'changed-options','success',now),/время заезда/);
});
test('Время из исходной брони редактируется без второго заказа, при возврате к стандартному есть перерасчёт',()=>{
 const s=fixture('online',false,['sea-early','sea-late','sea-transfer']);
 const p=previewTimes(s,'11:00','16:00');
 assert.equal(p.extraPaid,0);assert.equal(p.timeOrders.length,0);
 const moved=commitAmendment(s,owner,p,'new-hours','success',now);
 assert.equal(tripFacts(moved.bookings[0]).checkOutTime,'16:00');
 const restored=previewTimes(moved,'15:00','12:00');
 assert.equal(restored.refund,550000);
 const saved=commitAmendment(moved,owner,restored,'restore-hours','success',now).bookings[0];
 assert.deepEqual(saved.draft.services,['sea-transfer']);
 assert.equal(tripFacts(saved).checkInTime,'15:00');assert.equal(tripFacts(saved).checkOutTime,'12:00');
});
