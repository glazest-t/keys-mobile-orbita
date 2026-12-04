import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,blankTraveler,decodeState} from '../app/src/state.ts';
import {initialCommerce,cancelBooking} from '../app/src/booking/model.ts';
import {activateTripScenario} from '../app/src/booking/demoTripScenarios.ts';
import {pastTrips,historyBooking,saveHistoryReview,historySummary} from '../app/src/profile/history.ts';
import {advanceSupportProgress,confirmSupportResolution,connectSupportEmployee,hasUnreadSupportReply,latestUnreadSupportReply,markSupportRead,replyToSupportMessage,requestSupportEmployee,sendSupportMessage,submitSupport,supportConversation,supportResponder} from '../app/src/profile/support.ts';
const owner='+79001234567',other='+79007654321';
function userState(){const s=initialState();s.activePhone=owner;for(const phone of [owner,other])s.users[phone]={phone,name:'Анна',travelers:[{...blankTraveler('primary'),primary:true,name:'Анна',surname:'Примерова',phone}]};return s;}
function completed(){return activateTripScenario(initialCommerce(),owner,'completed','past',Date.parse('2026-10-28T12:00:00Z'));}
test('История показывает только завершённые/отменённые доступные поездки, ищет отель и город',()=>{let s=completed();const b=s.bookings[0];s={...s,bookings:[b,{...b,id:'foreign',owner:other},{...b,id:'future',stay:undefined},{...b,id:'older',draft:{...b.draft,search:{...b.draft.search,checkIn:'2026-10-01'}}}]};assert.deepEqual(pastTrips(s,owner).map(b=>b.id),['past','older']);assert.equal(pastTrips(s,owner,'сочи').length,2);assert.equal(pastTrips(s,owner,'неизвестный').length,0);assert.equal(historyBooking(s,owner,'foreign'),undefined);assert.equal(historyBooking(s,owner,'future')?.id,'future');});
test('Редактирование отзыва истории сохраняет фотографии и не меняет финансы',()=>{let s=completed();const finance=structuredClone(s.payment);s=saveHistoryReview(s,owner,'past',5,'Всё понравилось');s.bookings[0].review.photos=['data:image/jpeg;base64,AAAA'];s.bookings[0].review.anonymous=true;const changed=saveHistoryReview(s,owner,'past',4,'Уточнила впечатления');assert.equal(changed.bookings[0].review.rating,4);assert.equal(changed.bookings[0].review.anonymous,true);assert.deepEqual(changed.bookings[0].review.photos,s.bookings[0].review.photos);assert.equal(changed.bookings[0].review.id,s.bookings[0].review.id);assert.deepEqual(changed.payment,finance);assert.throws(()=>saveHistoryReview(s,other,'past',5,''),/завершённую/);assert.throws(()=>saveHistoryReview(s,owner,'past',0,''),/оценку/);assert.throws(()=>saveHistoryReview(s,owner,'past',5,'a'.repeat(1501)),/1500/);});
test('Отменённая бронь показывает фактический возврат, отзыв недоступен',()=>{let s=activateTripScenario(initialCommerce(),owner,'upcoming','cancel');s=cancelBooking(s,owner,'cancel','2026-10-28T12:00:00Z');assert.equal(pastTrips(s,owner,'','Отменённые').length,1);assert.equal(pastTrips(s,owner,'','Завершённые').length,0);assert.match(historySummary(s.bookings[0]),/Возврат:/);assert.match(historySummary(s.bookings[0]),/Не является чеком/);assert.throws(()=>saveHistoryReview(s,owner,'cancel',5,''),/завершённую/);});
test('Поддержка валидирует сообщение и доступ к контексту, повтор не дублирует запрос',()=>{const s=userState(),c=completed(),input={topic:'Возврат',text:'Помогите проверить информацию о моей поездке',bookingId:'past'};const next=submitSupport(s,c,owner,'request-1',input);assert.equal(next.users[owner].supportRequests.length,1);assert.match(next.users[owner].supportRequests[0].tripLabel,/Mantera/);assert.equal(next.users[other].supportRequests,undefined);assert.deepEqual(submitSupport(next,c,owner,'request-1',input),next);assert.equal(decodeState(JSON.stringify(next)).users[owner].supportRequests[0].bookingId,'past');assert.throws(()=>submitSupport(s,c,owner,'request-2',{...input,text:'коротко'}),/10 до 2000/);assert.throws(()=>submitSupport(s,c,owner,'request-2',{...input,bookingId:'foreign'}),/недоступна/);assert.throws(()=>submitSupport(s,c,other,'request-3',input),/Войдите/);});

test('Чат поддержки принимает короткие сообщения и сохраняет старые обращения в переписке',()=>{
 const previous='Помогите проверить информацию о поездке';
 const state=submitSupport(userState(),completed(),owner,'legacy',{topic:'Приложение',text:previous},'2026-11-10T10:00:00Z');
 state.users[owner].supportDraft={topic:'Приложение',text:'Привет'};
 const queued=sendSupportMessage(state,owner,'message',' Привет ','2026-11-11T11:00:00Z');
 const sent=replyToSupportMessage(queued,owner,'guest:message','2026-11-11T11:00:01Z');
 const restored=decodeState(JSON.stringify(sent)),messages=supportConversation(restored.users[owner]);
 assert.deepEqual(messages.map(message=>message.role),['guest','guest','support']);
 assert.deepEqual(messages.slice(0,2).map(message=>message.text),[previous,'Привет']);
 assert.equal(restored.users[owner].supportDraft,undefined);
 assert.deepEqual(supportConversation(restored.users[other]),[]);
 assert.equal(sendSupportMessage(restored,owner,'message','Привет'),restored);
 assert.throws(()=>sendSupportMessage(restored,owner,'empty',' '),/Введите сообщение/);
 assert.throws(()=>sendSupportMessage(restored,other,'foreign','Привет'),/Войдите/);
});

test('Сотрудник подключается один раз и продолжает существующий диалог',()=>{
 const state=userState();
 const pending=sendSupportMessage(state,owner,'first','Не вижу бронь','2026-11-11T11:00:00Z');
 const first=replyToSupportMessage(pending,owner,'guest:first','2026-11-11T11:00:01Z');
 assert.equal(supportResponder(first.users[owner]),'assistant');
 const connected=connectSupportEmployee(first,owner,'2026-11-11T11:01:00Z');
 assert.equal(connectSupportEmployee(connected,owner),connected);
 assert.equal(connectSupportEmployee(connected,other),connected);
 const followUp=sendSupportMessage(connected,owner,'second','Уточню номер','2026-11-11T11:02:00Z');
 const dueAt=followUp.users[owner].supportProgress.dueAt;
 const second=advanceSupportProgress(followUp,owner,dueAt,Date.parse('2026-11-11T11:02:01Z'));
 const restored=decodeState(JSON.stringify(second));
 assert.equal(supportResponder(restored.users[owner]),'employee');
 assert.equal(supportResponder(restored.users[other]),'assistant');
 assert.deepEqual(supportConversation(restored.users[owner]).map(message=>message.responder),
  [undefined,'assistant','employee',undefined,'employee']);
});

test('Поддержка сохраняет очередь, проверку и решение после восстановления состояния',()=>{
 const pending=sendSupportMessage(userState(),owner,'change','Как изменить бронь?','2026-11-11T11:00:00Z');
 const answered=replyToSupportMessage(pending,owner,'guest:change','2026-11-11T11:00:01Z');
 assert.match(supportConversation(answered.users[owner]).at(-1).text,/«Изменить»/);
 const waiting=requestSupportEmployee(answered,owner,'2026-11-11T11:00:02Z');
 assert.equal(waiting.users[owner].supportProgress.phase,'waiting');
 const saved=decodeState(JSON.stringify(waiting));
 const assignedAt=saved.users[owner].supportProgress.dueAt;
 assert.equal(advanceSupportProgress(saved,owner,assignedAt,assignedAt-1),saved);
 const checking=advanceSupportProgress(saved,owner,assignedAt,assignedAt);
 assert.match(supportConversation(checking.users[owner]).at(-1).text,/Мария/);
 assert.equal(checking.users[owner].supportProgress.phase,'checking');
 const updateAt=checking.users[owner].supportProgress.dueAt;
 const updated=advanceSupportProgress(checking,owner,updateAt,updateAt);
 assert.equal(updated.users[owner].supportProgress.phase,'confirmation');
 assert.equal(advanceSupportProgress(updated,owner,updateAt,updateAt),updated);
 assert.equal(confirmSupportResolution(updated,owner,false).users[owner].supportProgress.phase,'employee');
 const resolved=confirmSupportResolution(updated,owner,true,new Date(updateAt+1000).toISOString());
 assert.equal(resolved.users[owner].supportProgress.phase,'resolved');
 const reopened=sendSupportMessage(resolved,owner,'refund','Где мой возврат?',new Date(updateAt+2000).toISOString());
 assert.equal(supportResponder(reopened.users[owner]),'assistant');
 assert.ok(supportConversation(reopened.users[owner]).some(message=>message.text==='Вопрос решён'));
});

test('Индикатор поддержки появляется на ответ, сохраняется и сбрасывается при прочтении',()=>{
 const pending=sendSupportMessage(userState(),owner,'ask','Где ваучер?','2026-11-11T11:00:00Z');
 assert.equal(hasUnreadSupportReply(pending.users[owner]),false);
 const saved=decodeState(JSON.stringify(pending));
 const replied=replyToSupportMessage(saved,owner,'guest:ask','2026-11-11T11:00:02Z');
 assert.equal(replyToSupportMessage(replied,owner,'guest:ask'),replied);
 assert.equal(hasUnreadSupportReply(replied.users[owner]),true);
 assert.equal(hasUnreadSupportReply(replied.users[other]),false);
 const latest=latestUnreadSupportReply(replied.users[owner]);
 assert.equal(markSupportRead(replied,owner,'older-reply'),replied);
 const read=markSupportRead(replied,owner,latest);
 assert.equal(hasUnreadSupportReply(decodeState(JSON.stringify(read)).users[owner]),false);
 assert.equal(supportConversation(read.users[owner]).length,2);
});
