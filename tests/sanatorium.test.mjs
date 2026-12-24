import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCommerce,ensureAccount,startDraft,quoteDraft,cancellationPreview,searchHotels,decodeCommerce} from '../app/src/booking/model.ts';
import {beginBookingPayment,completeBookingPayment} from '../app/src/booking/pendingPayment.ts';
import {resortPrograms,sourceCardOnly,setGuestProgram,guestPrograms,emptySpa,sourceId,spaSeats,spaBasket,spaGuestError,updateSpaSearch,spaPartyError} from '../app/src/booking/sanatorium.ts';
import {bookingVoucher} from '../app/src/booking/voucherData.ts';
import {selectRoomRate} from '../app/src/booking/roomOffers.ts';

const owner='+79990000001',now='2026-12-10T09:00:00Z';
const makeSearch=(n,childrenAges=[])=>({city:'Железноводск',adults:2,childrenAges,checkIn:'2026-12-22',checkOut:new Date(Date.parse('2026-12-22')+n*86400000).toISOString().slice(0,10)});
function makeDraft(n,choices,children=[]){
 const search=makeSearch(n,children);
 const s=startDraft({...ensureAccount(initialCommerce(),owner),search},sourceId,'demo',owner,now.slice(0,10));
 const seats=spaSeats(search);
 const spa=emptySpa();
 choices.forEach((v,i)=>spa.choices[seats[i].key]=v);
 spa.people['adult-1']={name:'Иван',surname:'Соколов'};
 if(children.length)spa.people[seats[2].key]={name:'Анна',surname:'Соколова'};
 Object.assign(s.draft,{spa,contact:{phone:owner,name:'Татьяна',surname:'Соколова',email:'guest@example.test'}});
 return s;
}
test('Списание включено для новой брони санатория и не включается повторно после ручного отказа',()=>{
 const state=makeDraft(7,['anti','rest']);
 assert.equal(state.draft.usePoints,true);
 const initial=quoteDraft(state,owner);
 assert.equal(initial.applied.pointsMinor,486000);
 assert.equal(initial.cashDueMinor,initial.orderTotalMinor-initial.applied.pointsMinor);
 state.draft.usePoints=false;
 const changed=selectRoomRate(state,owner,'istochnik-twin-stay');
 const restored=decodeCommerce(JSON.stringify(changed));
 assert.equal(restored.draft.usePoints,false);
 assert.equal(quoteDraft(restored,owner).applied.pointsMinor,0);
 assert.equal(quoteDraft(restored,owner).paymentSchedule.nowMinor,2200000);
 const next=startDraft(restored,sourceId,'next',owner,now.slice(0,10));
 assert.equal(next.draft.usePoints,true);
 next.payment.balances['keys:'+owner]=0;
 assert.equal(quoteDraft(next,owner).applied.pointsMinor,0);
});

test('Две путёвки на одни сутки, без дополнительного начисления за номер',()=>{
 const s=makeDraft(1,['light','rest']);
 assert.equal(quoteDraft(s,owner).orderTotalMinor,1920000);
 assert.equal(quoteDraft(s,owner).paymentSchedule.nowMinor,1920000-486000);
 assert.ok(searchHotels(s).some(h=>h.id===sourceId));
});
test('Разные программы за неделю, СБП, предоплата, подтверждение и отмена',()=>{
 const state=makeDraft(7,['anti','rest']);
 const s=selectRoomRate(state,owner,'istochnik-twin-stay');
 const q=quoteDraft(s,owner);
 assert.equal(q.orderTotalMinor,17700000);
 assert.deepEqual(q.paymentSchedule,{plan:'night',nowMinor:2200000-486000,laterMinor:15500000});
 const pending=beginBookingPayment(s,owner,q,now);
 assert.equal(cancellationPreview(pending.bookings[0],now).penalty,0);
 const paid=completeBookingPayment(pending,owner,'demo','success',now);
 const b=decodeCommerce(JSON.stringify(paid)).bookings[0];
 assert.equal(b.operation.status,'confirmed');
 assert.equal(b.operation.dueAtHotelMinor,15500000);
 assert.equal(cancellationPreview(b,now).penalty,0);
 assert.equal(cancellationPreview(b,'2026-12-21T12:00:00Z').penalty,1200000);
 assert.equal(cancellationPreview(b,'2026-12-22T01:00:00Z').penalty,2200000);
 assert.match(JSON.stringify(bookingVoucher(b)),/Антистресс/);
 assert.deepEqual(b.draft.spa.choices,{'adult-0':'anti','adult-1':'rest'});
});
test('Дополнительное место ребёнка и трансфер на всех',()=>{
 const s=makeDraft(7,['anti','rest','light'],[8]);
 assert.equal(spaBasket(s.draft).rows[2].price,4786000);
 assert.equal(quoteDraft(s,owner).orderTotalMinor,22486000);
 s.draft.services=['istochnik-transfer'];
 assert.equal(quoteDraft(s,owner).orderTotalMinor,22686000);
 s.draft.cardPaymentPlan='full';
 assert.equal(quoteDraft(s,owner).paymentSchedule.nowMinor,22686000-486000);
 s.draft.spa.people['child-8-0'].birth='01.01.2012';
 assert.match(spaGuestError(s.draft),/возраст/);
});
test('Смена срока и возраста сбрасывает только неподходящие назначения',()=>{
 const s=makeDraft(7,['anti','rest','light'],[8]);
 const d=updateSpaSearch(s.draft,makeSearch(4,[8]));
 assert.deepEqual(d.spa.choices,{'adult-1':'rest','child-8-0':'light'});
 assert.deepEqual(updateSpaSearch(d,makeSearch(4,[10])).spa.choices,{'adult-1':'rest'});
 assert.ok(spaPartyError(makeSearch(4,[2])));
 assert.equal(spaPartyError(makeSearch(4,[14])),'');
 assert.ok(spaPartyError(makeSearch(4,[18])));
 assert.equal(spaPartyError(makeSearch(4,[7,9])),'');
 assert.ok(spaPartyError(makeSearch(4,[7,9,15])));
 assert.equal(spaBasket(makeDraft(4,['reset','rest']).draft).total,7990000);
 assert.equal(spaBasket(makeDraft(10,['health','anti']).draft).total,22525000);
});
test('Нельзя подтвердить неполный или несовместимый набор программ',()=>{
 for(const s of [makeDraft(7,['anti']),makeDraft(7,['anti','reset']),makeDraft(7,['anti','rest','anti'],[8])]){
  assert.throws(()=>beginBookingPayment(s,owner,quoteDraft(s,owner),now),/Выберите путёвку/);
 }
});
test('При смене дат из программы выбор делается только для активного гостя',()=>{
 const s=makeDraft(7,['anti','rest']);
 const next=updateSpaSearch(s.draft,makeSearch(10),{key:'adult-1',id:'health'});
 assert.deepEqual(next.spa.choices,{'adult-0':'anti','adult-1':'health'});
 assert.equal(spaBasket(next).total,22525000);
 let last=0;
 for(let nights=1;nights<=11;nights++){
  const total=spaBasket(makeDraft(nights,['light','rest']).draft).total;
  assert.ok(total>last);
  last=total;
 }
});

test('Снятие выбора затрагивает только одного гостя и блокирует оформление до повторного выбора',()=>{
 const state=makeDraft(7,['anti','rest','light'],[8]);
 const draft=state.draft;
 const {rows,total}=spaBasket(draft);
 const first=rows[0],original=draft.spa;
 draft.spa=setGuestProgram(draft,first.seat.key);
 const changed=spaBasket(draft);
 assert.equal(original.choices[first.seat.key],'anti');
 assert.equal(changed.count,2);
 assert.equal(changed.complete,false);
 assert.equal(changed.total,total-first.price);
 assert.deepEqual(changed.rows.map(r=>r.program?.id),[undefined,'rest','light']);
 assert.equal(spaGuestError(draft),'Выберите путёвку для каждого гостя');
 assert.throws(()=>beginBookingPayment(state,owner,quoteDraft(state,owner),now),/путёвку для каждого гостя/);
 draft.spa=setGuestProgram(draft,first.seat.key,rows[1].program);
 assert.equal(spaBasket(draft).complete,true);
 assert.equal(spaBasket(draft).total,20986000);
 draft.spa=setGuestProgram(draft,first.seat.key,first.program);
 assert.equal(spaBasket(draft).total,total);
});

test('Выбранная путёвка остаётся доступной для отмены после смены фильтра',()=>{
 const {draft}=makeDraft(7,['anti','rest']);
 draft.roomFilters={...draft.roomFilters,treatment:['Без лечения']};
 const {seat}=spaBasket(draft).rows[0];
 assert.equal(guestPrograms(draft,seat)[0].id,'anti');
 draft.spa=setGuestProgram(draft,seat.key);
 assert.deepEqual(guestPrograms(draft,seat).map(p=>p.id),['light','rest']);
});

import {formatVoucherPrice,visibleFeatureCount,voucherList,voucherServices,voucherMeal,sharedServices,initialVoucherFilters,toggleVoucherFilter} from '../app/src/booking/voucherOptions.ts';
import {essId,rusId,sunId,kazanId} from '../app/src/booking/resortCatalog.ts';

function vouchers(n,filters=[],hotelId=sourceId){
 const draft={...makeDraft(n,[]).draft,hotelId};
 const {available,later}=voucherList(draft,spaSeats(draft.search)[0],filters);
 return [available.map(p=>p.id),later.map(p=>p.id)];
}
test('Путёвки на другие даты идут после доступных в порядке формы, ровно 4 ночи скрываются после четвёртой',()=>{
 assert.deepEqual(vouchers(1),[['light','rest'],['health','women','anti','men','diabetes','reset','balance']]);
 assert.deepEqual(vouchers(4)[0],['light','rest','reset']);
 assert.deepEqual(vouchers(7),[['light','rest','anti'],['health','women','men','diabetes','balance']]);
 assert.equal(vouchers(10)[0].length,8);
 assert.deepEqual(vouchers(10)[1],[]);
 assert.deepEqual(vouchers(3,[],rusId),[['wellness'],['rus-base','rus-lux']]);
 assert.equal(vouchers(3,[],essId)[1][0],'ess-health');
 assert.equal(vouchers(3,[],sunId)[1][0],'formula');
});
test('Лечение учитывает другие даты, фильтр питания оставляет только доступные тарифы',()=>{
 assert.deepEqual(vouchers(1,['treatment'])[0],[]);
 assert.equal(vouchers(1,['treatment'])[1][0],'health');
 assert.deepEqual(vouchers(7,['buffet']),[['rest','anti'],[]]);
 assert.deepEqual(vouchers(7,['buffet','treatment']),[['anti'],[]]);
 assert.deepEqual(vouchers(10,['treatment'],rusId),[['rus-base','orvi','rus-lux'],[]]);
 assert.equal(voucherMeal(sourceId,{id:'light'}),'Питание не\u00a0включено');
 assert.equal(voucherMeal(sourceId,{id:'rest'}),'Полный пансион "Шведский стол"');
 const d=makeDraft(7,['light','anti'],[8]).draft;
 const [first,,child]=spaSeats(d.search);
 assert.deepEqual(voucherList(d,first,['treatment']).available.map(p=>p.id),['anti']);
 assert.deepEqual(voucherList(d,child,[]).available.map(p=>p.id),['light','rest']);
 assert.equal(spaBasket(d).rows[0].program.id,'light');
 assert.deepEqual(toggleVoucherFilter(initialVoucherFilters({roomFilters:{meals:['Завтрак включён']}}),'buffet'),[]);
});
test('Общие услуги учитывают особенности выбранной программы и санатория',()=>{
 const programs=spaBasket(makeDraft(10,['rest','balance']).draft).rows.map(r=>r.program);
 assert.deepEqual(sharedServices(sourceId,programs),['Акватермальный комплекс','Анимационные мероприятия']);
 assert.ok(voucherServices(sourceId,programs[1]).includes('Врач-эндокринолог'));
 assert.ok(!voucherServices(essId,{id:'diabetes'}).includes('Фитнес-зал'));
 assert.ok(voucherServices(essId,{id:'rest'}).includes('Фитнес-зал'));
});

import {availableBookingTravelers,selectResortTraveler} from '../app/src/booking/bookingGuestSelection.ts';
import {resortGuestPatch,bookingGuests} from '../app/src/booking/bookingParty.ts';

test('Гость из профиля меняет только своё место, сохраняет путёвки и контакты основного гостя',()=>{
 const draft=makeDraft(7,['anti','rest','light'],[8]).draft;
 const self={...draft.contact,id:'me',primary:true};
 const ivan={id:'ivan',name:'Иван',surname:'Соколов'};
 const extra={id:'maria',name:'Мария',surname:'Орлова',citizenship:'Россия',phone:'',email:'',birthDate:'1993-03-05',patronymic:'Ивановна'};
 const user={phone:owner,travelers:[self,ivan,extra]};
 Object.assign(draft,resortGuestPatch(draft,user));
 assert.deepEqual(availableBookingTravelers(draft,user,0).map(p=>p.id),['ivan','maria']);
 const next={...draft,...selectResortTraveler(draft,user,1,extra)};
 assert.deepEqual(next.spa.people['adult-1'],{name:'Мария',surname:'Орлова',citizenship:'Россия'});
 assert.deepEqual(bookingGuests(next).map(p=>p.name),['Мария','Анна']);
 assert.deepEqual(next.contact,draft.contact);
 assert.deepEqual(next.spa.choices,draft.spa.choices);
 assert.equal(spaGuestError(next),'');
 assert.deepEqual(selectResortTraveler(next,user,2,extra),{});
 assert.deepEqual(availableBookingTravelers(next,user,'contact').map(p=>p.id),['me','ivan']);
 const primary={...draft,...selectResortTraveler(draft,user,0,extra)};
 assert.equal(primary.contact.name,'Мария');
 assert.equal(primary.contact.phone,owner);
 assert.equal(primary.guestTravelerId,'maria');
 assert.deepEqual(bookingGuests(primary),bookingGuests(draft));
 assert.deepEqual(primary.spa.choices,draft.spa.choices);
});

import {saveBookingCompanion} from '../app/src/booking/bookingGuestSelection.ts';
import {blankTraveler,decodeState,initialState} from '../app/src/state.ts';

test('В профиль попадают только отмеченные гости, включая ребёнка, без дублей и данных путёвок',()=>{
 const {draft}=makeDraft(7,['anti','rest','light'],[8]);
 const primary={...blankTraveler('owner'),...draft.contact,primary:true};
 const state={...initialState(),activePhone:owner,users:{[owner]:{name:primary.name,phone:owner,travelers:[primary]}}};
 const selected=[{name:'Иван',surname:'Соколов',citizenship:'Казахстан'},{name:'Анна',surname:'Соколова'}];
 const save=current=>selected.reduce((s,g,i)=>saveBookingCompanion(s,owner,g,'saved-'+i),current);
 const restored=decodeState(JSON.stringify(save(state)));
 assert.deepEqual(restored.users[owner].travelers.slice(1).map(t=>[t.name,t.citizenship,t.phone]),[['Иван','Казахстан',''],['Анна','','']]);
 assert.equal(save(restored),restored);
 const next=makeDraft(7,[],[8]).draft;
 assert.deepEqual(availableBookingTravelers(next,restored.users[owner],0).map(t=>t.name),['Иван','Анна']);
});

import {updateResortGuest} from '../app/src/booking/bookingParty.ts';

test('Добавление и удаление второго гостя не перемещает ребёнка на его путёвку',()=>{
 const draft=makeDraft(7,['anti','rest','light'],[8]).draft;
 draft.spa.people={};
 Object.assign(draft,resortGuestPatch(draft,null));
 assert.ok(spaGuestError(draft));
 const adult={name:'Михаил',surname:'Соколов',citizenship:'Россия'};
 const child={name:'Анна',surname:'Соколова',citizenship:'Россия'};
 const edit=(index,guest)=>Object.assign(draft,updateResortGuest(draft,index,guest));
 edit(0,adult);
 assert.match(spaGuestError(draft),/Ребёнок/);
 edit(1,child);
 assert.equal(spaGuestError(draft),'');
 const before=spaBasket(draft).total;
 edit(0,null);
 assert.match(spaGuestError(draft),/Взрослый 2/);
 assert.equal(bookingGuests(draft)[1].name,'Анна');
 assert.deepEqual(draft.spa.people['child-8-0'],child);
 edit(0,{...adult,name:'Иван'});
 assert.equal(spaGuestError(draft),'');
 assert.equal(spaBasket(draft).total,before);
 assert.deepEqual(spaBasket(draft).rows.map(r=>r.program.id),['anti','rest','light']);
});

test('Данные детей можно внести до второго взрослого и в обратном порядке',()=>{
 const draft=makeDraft(7,['anti','rest','light','rest'],[5,15]).draft;
 draft.spa.people={};
 Object.assign(draft,resortGuestPatch(draft,null));
 const rows=spaBasket(draft).rows;
 assert.deepEqual(rows.slice(1).map(r=>r.seat.addLabel),['Добавить второго взрослого','Добавить ребёнка · 5 лет','Добавить ребёнка · 15 лет']);
 const save=(index,name)=>Object.assign(draft,updateResortGuest(draft,index,{name,surname:'Лесных'}));
 save(2,'Ирина');
 assert.deepEqual(bookingGuests(draft).map(g=>g.name),['','','Ирина']);
 save(1,'Саша');
 save(0,'Андрей');
 assert.deepEqual(bookingGuests(draft).map(g=>g.name),['Андрей','Саша','Ирина']);
 assert.equal(spaGuestError(draft),'');
 assert.deepEqual(spaBasket(draft).rows.slice(2).map(({seat,program})=>[seat.label,draft.spa.people[seat.key].name,program.id]),[
  ['Ребёнок 5 лет','Саша','light'],['Ребёнок 15 лет','Ирина','rest']
 ]);
});

test('Одногодок различаем по номеру ребёнка в поиске, включая проверку незаполненных данных',()=>{
 const draft=makeDraft(7,['anti','rest','light','rest'],[5,5]).draft;
 const [first,second]=spaSeats(draft.search).slice(2);
 assert.notEqual(first.key,second.key);
 assert.notEqual(first.shortLabel,second.shortLabel);
 assert.notEqual(first.addLabel,second.addLabel);
 assert.equal(first.label,'Ребёнок 1 · 5 лет');
 assert.match(spaGuestError(draft),/Ребёнок 2 · 5 лет/);
 assert.equal(spaSeats({...draft.search,childrenAges:[0]})[2].label,'Ребёнок до года');
});

test('Равновесие · детская путёвка, отдельные программы в подтверждении и смена срока',()=>{
 const search={...makeSearch(7,[8]),city:'Казань'};
 const state=startDraft({...ensureAccount(initialCommerce(),owner),search},'kazan-health','demo',owner,now.slice(0,10));
 const d=state.draft;
 const seats=spaSeats(search);
 assert.equal(guestPrograms(d,seats[0]).some(p=>p.childOnly),false);
 assert.deepEqual(guestPrograms(d,seats[2]).map(p=>p.id),['kazan-rest','kazan-course','kazan-kids']);
 d.spa.choices={'adult-0':'kazan-rest','adult-1':'kazan-motion','child-8-0':'kazan-kids'};
 d.spa.people={'adult-1':{name:'Иван',surname:'Соколов'},'child-8-0':{name:'Анна',surname:'Соколова'}};
 d.contact={phone:owner,name:'Татьяна',surname:'Соколова',email:'guest@example.test'};
 assert.deepEqual(updateSpaSearch(d,{...search,checkOut:'2026-12-25'}).spa.choices,{'adult-0':'kazan-rest'});
 const pending=beginBookingPayment(state,owner,quoteDraft(state,owner),now);
 const paid=completeBookingPayment(pending,owner,'demo','success',now);
 const b=decodeCommerce(JSON.stringify(paid)).bookings[0];
 assert.deepEqual(b.draft.spa.choices,d.spa.choices);
 const voucher=JSON.stringify(bookingVoucher(b));
 for(const name of ['Семейный отдых','Лёгкость движения','Детское оздоровление','Полный пансион «Шведский стол»'])assert.ok(voucher.includes(name),name);
});

import {resortCancellationLabel,sourceCancellationTerms} from '../app/src/booking/bookingCancellation.ts';
test('Равновесие · питание и лечение фильтруются независимо, одинаковые сроки отмены суммируются',()=>{
 const search={...makeSearch(7),city:'Казань'};
 const state=startDraft({...ensureAccount(initialCommerce(),owner),search},'kazan-health','demo',owner,now.slice(0,10));
 const d=state.draft,seat=spaSeats(search)[0];
 const list=filters=>voucherList(d,seat,filters).available;
 assert.deepEqual(list(['buffet']).map(p=>p.id),['kazan-rest','kazan-course','kazan-sleep','kazan-motion']);
 assert.deepEqual(list(['treatment','buffet']).map(p=>p.id),['kazan-course','kazan-sleep','kazan-motion']);
 const spa=list([]).find(p=>p.id==='kazan-spa');
 assert.equal(voucherMeal(d.hotelId,spa),'Питание не включено');
 assert.equal(voucherMeal(d.hotelId,list([])[0]),'Полный пансион «Шведский стол»');
 assert.ok(!list(['treatment']).includes(spa));
 assert.equal(resortCancellationLabel(d.hotelId,search.checkIn,Date.parse(now)),'Бесплатная отмена до 21 декабря, 14:00');
 assert.equal(resortCancellationLabel(d.hotelId,search.checkIn,Date.parse('2026-12-21T11:01:00Z')),'Отмена со штрафом');
 d.spa.choices={'adult-0':'kazan-spa','adult-1':'kazan-course'};
 d.spa.people={'adult-1':{name:'Иван',surname:'Соколов'}};
 d.contact={phone:owner,name:'Татьяна',surname:'Соколова',email:'guest@example.test'};
 const pending=beginBookingPayment(state,owner,quoteDraft(state,owner),now);
 const b=completeBookingPayment(pending,owner,'demo','success',now).bookings[0];
 assert.equal(cancellationPreview(b,'2026-12-21T10:59:00Z').penalty,0);
 assert.equal(cancellationPreview(b,'2026-12-21T11:01:00Z').penalty,1250000);
 assert.match(JSON.stringify(bookingVoucher(b)),/Питание не включено/);
});

test('Карта нужна только гостям, выбравшим лечение',()=>{
 const requirements=choices=>spaBasket(makeDraft(7,choices).draft).rows.map(row=>row.needsSpaCard);
 assert.deepEqual(requirements(['light','rest']),[false,false]);
 assert.deepEqual(requirements(['anti','rest']),[true,false]);
 assert.deepEqual(requirements(['anti','anti']),[true,true]);
 assert.deepEqual(requirements(['rest']),[false,undefined]);
});

test('Отмена номера с разными сроками по путёвкам учитывает первые сутки каждого гостя отдельно',()=>{
 const search={...makeSearch(7),city:'Казань'};
 const state=startDraft({...ensureAccount(initialCommerce(),owner),search},'kazan-health','demo',owner,now.slice(0,10));
 const d=state.draft;
 d.spa.choices={'adult-0':'kazan-rest','adult-1':'kazan-sleep'};
 d.spa.people={'adult-1':{name:'Иван',surname:'Соколов'}};
 d.contact={phone:owner,name:'Татьяна',surname:'Соколова',email:'guest@example.test'};
 const pending=beginBookingPayment(state,owner,quoteDraft(state,owner),now);
 const b=completeBookingPayment(pending,owner,'demo','success',now).bookings[0];
 const voucher=JSON.stringify(bookingVoucher(b));
 assert.match(voucher,/Взрослый 1 · Семейный отдых — бесплатная отмена до 21 декабря, 00:00/);
 assert.match(voucher,/Взрослый 2 · Спокойный сон — бесплатная отмена до 20 декабря, 14:00/);
 const early=cancellationPreview(b,'2026-12-20T11:00:00Z');
 assert.equal(early.penalty,0);
 const partial=cancellationPreview(b,'2026-12-20T11:01:00Z');
 assert.equal(partial.penalty,710000);
 assert.equal(partial.pointsReturn,4860);
 assert.equal(partial.cashReturn,550000-486000);
 assert.equal(cancellationPreview(b,'2026-12-20T21:01:00Z').penalty,1260000);
});

test('Особенности путёвки занимают два ряда и уступают место счётчику только при переполнении',()=>{
 const count=widths=>visibleFeatureCount(widths,100,6,24);
 assert.equal(count([]),0);
 assert.equal(count([40,40]),2);
 assert.equal(count([54,40,44,50]),4); // Оба ряда заполнены в точности.
 assert.equal(count([54,40,44,50,12]),3); // Вторая строка должна вместить и +2.
 assert.equal(count([100,70,30]),2); // Счётчик помещается вплотную.
 assert.equal(count([100,71,30]),1);
 assert.equal(count([101,20]),0);
});

test('У путёвок есть особенности, а в подарке перечислены услуги выбранного санатория',()=>{
 for(const id of [sourceId,essId,rusId,sunId,kazanId]){
  for(const p of resortPrograms(id)){
   assert.ok(p.features?.length,p.name);
   assert.equal(new Set(p.features).size,p.features.length,p.name);
  }
 }
 const light=resortPrograms(sourceId).find(p=>p.id==='light');
 assert.deepEqual(light.features,['Завтрак "шведский стол"','Прием врача-терапевта','Фитотерапия','Кислородный коктейль','Лечебное плавание']);
 assert.deepEqual(voucherServices(sourceId,light),['Акватермальный комплекс','Врач-терапевт','Фитобар','Анимационные мероприятия']);
 assert.deepEqual(voucherServices(kazanId,{id:'kazan-spa'}),['Спа-зона','Бассейн','Фитнес-центр']);
});

function sourceExample(days,childrenAges=[],roomId='istochnik-double',checkIn='2027-02-01'){
 const search={...makeSearch(days,childrenAges),checkIn,checkOut:new Date(Date.parse(checkIn)+days*86400000).toISOString().slice(0,10)};
 const state=startDraft({...ensureAccount(initialCommerce(),owner),search},sourceId,'source-sample',owner,now.slice(0,10));
 return selectRoomRate(state,owner,roomId+'-stay');
}
test('Источник · 1–11 февраля, обычные и ранние тарифы из формы 23199',()=>{
 const state=sourceExample(10),d=state.draft;
 const {available}=voucherList(d,spaSeats(d.search)[0],[]);
 assert.equal(available.length,16);
 assert.equal(spaBasket(d).minimum,17850000);
 assert.deepEqual(available.filter(p=>p.offer.baseId==='light').map(p=>p.night),[892500,945000]);
 assert.deepEqual(voucherServices(sourceId,available.find(p=>p.id==='early-light')),[]);
 assert.deepEqual(voucherServices(sourceId,available.find(p=>p.id==='early-balance')),['Акватермальный комплекс','Врач-эндокринолог','Фитобар']);
 d.spa.choices={'adult-0':'early-health','adult-1':'anti'};
 d.spa.people={'adult-1':{name:'Иван',surname:'Соколов'}};
 d.contact={phone:owner,name:'Татьяна',surname:'Соколова',email:'guest@example.test'};
 assert.deepEqual(spaBasket(d).rows.map(r=>r.price),[10625000,12600000]);
 const quote=quoteDraft(state,owner);
 assert.equal(quote.orderTotalMinor,23225000);
 assert.equal(quote.paymentSchedule.nowMinor,23225000-486000);
 const pending=beginBookingPayment(state,owner,quote,now);
 const b=completeBookingPayment(pending,owner,d.id,'success',now).bookings[0];
 assert.equal(cancellationPreview(b,'2027-01-31T12:00:00Z').penalty,1260000);
 assert.equal(cancellationPreview(b,'2027-01-31T22:00:00Z').penalty,2322500);
 const names=spaBasket(d).rows.map(r=>r.program.name);
 assert.deepEqual(names,['-15% Раннее бронирование санаторно-курортной путевки "Источник Здоровье"','Специализированная программа "Источник-Антистресс"']);
 const fields=bookingVoucher(b).flat().flatMap(row=>row.cells);
 for(const name of names)assert.ok(fields.some(value=>value.includes(name)));
});
test('Источник · названия из формы 23199 сохраняют авторские пробелы, регистр и орфографию',()=>{
 const d=sourceExample(4).draft;
 const {available}=voucherList(d,spaSeats(d.search)[0],[]);
 const byId=Object.fromEntries(available.map(p=>[p.id,p.name]));
 assert.equal(byId['light'],'Санаторно-курортная путевка "Источник-Отдых Лайт" (питание - Завтрак)');
 assert.equal(byId['early-light'],'-15 % Раннее бронирование "Источник Отдых Лайт" (питание "завтрак")');
 assert.equal(byId['reset'],'Лечебно-диагностическая программа "Источник- Перезагрузка"');
 assert.equal(byId['early-reset'],'-15 % Ранее бронирование лечебно-диагностической программы "Источник Перезагрузка"');
});
test('Источник · цены на троих, пересчёт при смене номера и возраста',()=>{
 const d=sourceExample(10,[8]).draft;
 assert.equal(spaBasket(d).minimum,23880000);
 const children=guestPrograms(d,spaSeats(d.search)[2]);
 assert.deepEqual(children.map(p=>p.childNight),[603000,623900,660600,670000,677450,717300]);
 d.spa.choices={'adult-0':'early-light','adult-1':'early-light','child-8-0':'light'};
 assert.equal(spaBasket(d).total,23880000);
 assert.equal(spaBasket({...d,roomId:'istochnik-family'}).minimum,32708000);
 assert.equal(spaBasket(sourceExample(7,[8]).draft).minimum,16716000);
 assert.equal(spaBasket(sourceExample(7,[8],'istochnik-family').draft).minimum,22895600);
 const january=sourceExample(10,[8],'istochnik-twin','2027-01-11').draft;
 assert.equal(spaBasket(january).minimum,24930000);
 assert.deepEqual(updateSpaSearch(d,january.search).spa.choices,{'child-8-0':'light'});
 assert.deepEqual(updateSpaSearch(d,{...d.search,childrenAges:[6]}).spa.choices,{});
});
test('Источник · на 4 ночи две цены Перезагрузки, на 7 ночей программа недоступна',()=>{
 const d=sourceExample(4).draft;
 const rates=guestPrograms(d,spaSeats(d.search)[0]).filter(p=>p.offer.baseId==='reset');
 assert.deepEqual(rates.map(p=>p.night*4),[4080000,4320000]);
 assert.deepEqual(rates.map(p=>p.cancellation.daysBefore),[0,1]);
 assert.ok(!guestPrograms(sourceExample(7).draft,spaSeats(d.search)[0]).some(p=>p.offer.baseId==='reset'));
});

test('Источник · условия и исходные особенности каждого тарифа сохраняются раздельно',()=>{
 const d=sourceExample(10).draft,seat=spaSeats(d.search)[0];
 const all=voucherList(d,seat,[]).available;
 const get=id=>all.find(p=>p.id===id);
 const buffet=voucherList(d,seat,['buffet']).available;
 assert.equal(buffet.length,14);
 assert.deepEqual(all.filter(p=>!buffet.some(b=>b.id===p.id)).map(p=>p.id),['early-light','light']);
 assert.equal(get('early-light').source.treatment,'Лечение не\u00a0включено');
 assert.equal(get('early-light').features[1],'Питание завтрак шведский стол');
 assert.equal(get('early-rest').features[2],'При условии 100 % оплаты');
 assert.equal(get('early-health').features[2],'При условии 100% оплаты');
 assert.notEqual(get('early-health').description,get('health').description);
 assert.ok(get('early-health').description.includes('\n\n'));
 assert.equal(get('early-health').source.payment,'Нужна предоплата');
 assert.equal(resortCancellationLabel(sourceId,d.search.checkIn,Date.parse(now),get('early-women')),'Бесплатная отмена до\u00a031 января, 14:00');
 assert.equal(resortCancellationLabel(sourceId,d.search.checkIn,Date.parse(now),get('women')),'Бесплатная отмена до\u00a01 февраля, 00:00');
 assert.ok(sourceCancellationTerms(d.search.checkIn,get('women')).includes('01.02.2027 0:00 (UTC +03:00)'));
 const short=sourceExample(4).draft;
 assert.equal(voucherList(short,seat,['buffet']).available.length,4);
});

test('Источник · семь ночей в Семейном, цена раннего тарифа с копейками',()=>{
 const d=sourceExample(7,[],'istochnik-family').draft;
 d.spa.choices={'adult-0':'early-rest'};
 const {price}=spaBasket(d).rows[0];
 assert.equal(price,9490250);
 assert.equal(formatVoucherPrice(price).replace(/\s/g,' '),'94 902,50 ₽');
});

test('Источник · совместная оплата зависит от способов у каждого гостя',()=>{
 const draft=sourceExample(10).draft;
 draft.spa.choices={'adult-0':'anti','adult-1':'early-health'};
 assert.equal(sourceCardOnly(draft),false);
 draft.spa.choices['adult-0']='early-anti';
 assert.equal(sourceCardOnly(draft),true);
 assert.equal(updateSpaSearch(draft,draft.search).paymentOption,'card');
 const [anti,health]=spaBasket(draft).rows.map(r=>r.program.source);
 assert.equal(anti.paymentMethods.some(s=>s.includes('СБП')),false);
 assert.equal(health.paymentMethods.some(s=>s.includes('СБП')),true);
});
