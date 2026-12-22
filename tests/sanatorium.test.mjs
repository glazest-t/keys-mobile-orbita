import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCommerce,ensureAccount,startDraft,quoteDraft,cancellationPreview,searchHotels,decodeCommerce} from '../app/src/booking/model.ts';
import {beginBookingPayment,completeBookingPayment} from '../app/src/booking/pendingPayment.ts';
import {setGuestProgram,guestPrograms,emptySpa,sourceId,spaSeats,spaBasket,spaGuestError,updateSpaSearch,spaPartyError} from '../app/src/booking/sanatorium.ts';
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
test('Две путёвки на одни сутки, без дополнительного начисления за номер',()=>{
 const s=makeDraft(1,['light','rest']);
 assert.equal(quoteDraft(s,owner).orderTotalMinor,1920000);
 assert.equal(quoteDraft(s,owner).paymentSchedule.nowMinor,1920000);
 assert.ok(searchHotels(s).some(h=>h.id===sourceId));
});
test('Разные программы за неделю, СБП, предоплата, подтверждение и отмена',()=>{
 const state=makeDraft(7,['anti','rest']);
 const s=selectRoomRate(state,owner,'istochnik-twin-stay');
 const q=quoteDraft(s,owner);
 assert.equal(q.orderTotalMinor,17700000);
 assert.deepEqual(q.paymentSchedule,{plan:'night',nowMinor:2200000,laterMinor:15500000});
 const pending=beginBookingPayment(s,owner,q,now);
 assert.equal(cancellationPreview(pending.bookings[0],now).penalty,0);
 const paid=completeBookingPayment(pending,owner,'demo','success',now);
 const b=decodeCommerce(JSON.stringify(paid)).bookings[0];
 assert.equal(b.operation.status,'confirmed');
 assert.equal(b.operation.dueAtHotelMinor,15500000);
 assert.equal(cancellationPreview(b,now).penalty,2200000);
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
 assert.equal(quoteDraft(s,owner).paymentSchedule.nowMinor,22686000);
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

import {voucherList,voucherServices,voucherCategory,sharedServices,initialVoucherFilters,toggleVoucherFilter} from '../app/src/booking/voucherOptions.ts';
import {essId,rusId,sunId} from '../app/src/booking/resortCatalog.ts';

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
 assert.deepEqual(vouchers(7,['board']),[['rest','anti'],[]]);
 assert.deepEqual(vouchers(7,['board','category','treatment']),[['anti'],[]]);
 assert.deepEqual(vouchers(10,['treatment'],rusId),[['rus-base','orvi','rus-lux'],[]]);
 assert.equal(voucherCategory(rusId),'Официальный сайт');
 assert.equal(voucherCategory(sourceId),'Другие путёвки');
 const d=makeDraft(7,['light','anti'],[8]).draft;
 const [first,,child]=spaSeats(d.search);
 assert.deepEqual(voucherList(d,first,['treatment']).available.map(p=>p.id),['anti']);
 assert.deepEqual(voucherList(d,child,[]).available.map(p=>p.id),['light','rest']);
 assert.equal(spaBasket(d).rows[0].program.id,'light');
 assert.deepEqual(toggleVoucherFilter(initialVoucherFilters({roomFilters:{meals:['Завтрак включён']}}),'board'),['board']);
});
test('Общие услуги учитывают особенности выбранной программы и санатория',()=>{
 const programs=spaBasket(makeDraft(10,['rest','balance']).draft).rows.map(r=>r.program);
 assert.deepEqual(sharedServices(sourceId,programs),['Акватермальный комплекс','Анимационные мероприятия']);
 assert.ok(voucherServices(sourceId,programs[1]).includes('Приём эндокринолога'));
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
 for(const name of ['Семейный отдых','Лёгкость движения','Детское оздоровление','Всё включено'])assert.ok(voucher.includes(name),name);
});
