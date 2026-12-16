import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {initialCommerce,decodeCommerce,ensureAccount} from '../app/src/booking/model.ts';
import {activateTripScenario} from '../app/src/booking/demoTripScenarios.ts';
import {agentExamples,chatResponder,resumeAssistant} from '../app/src/booking/hotelAgent.ts';
import {sendChatMessage,replyToChat,threadMessages,readChat,unreadChat} from '../app/src/booking/chatThreads.ts';

const actor='+79001234567',trip={hotelId:'orbit-sea',bookingId:'demo'};
const fixture=()=>activateTripScenario(initialCommerce(),actor,'upcoming',trip.bookingId);
const send=(s,t,q,id)=>sendChatMessage(s,actor,t,q,id);
const reply=(s,t,id)=>replyToChat(s,actor,t,id);
const messages=(s,t)=>threadMessages(s,actor,t);

test('ИИ-агент показывает шесть форматов в чате без изменения брони',()=>{
 const state=fixture();
 const examples={};
 for(const {id,question} of agentExamples){
  const next=reply(send(state,trip,question,id),trip,id);
  const thread=messages(next,trip);
  assert.equal(thread.length,2);
  assert.equal(thread[1].role,'assistant');
  assert.equal(reply(next,trip,id),next);
  assert.equal(next.bookings,state.bookings);
  assert.equal(next.payment,state.payment);
  examples[id]=thread[1];
  for(const block of thread[1].blocks||[thread[1]]){
   assert.ok(block.text);
   for(const photo of block.photos||[]){
    assert.ok(photo.label);
    assert.ok(existsSync(new URL('../app/public'+photo.src,import.meta.url)),photo.src);
   }
  }
 }
 assert.equal(examples.text.photos,undefined);
 assert.equal(examples.text.action,undefined);
 assert.equal(examples.photo.photos.length,1);
 assert.equal(examples.photo.action,undefined);
 assert.equal(examples.gallery.photos.length,4);
 assert.equal(examples.gallery.action,undefined);
 assert.equal(examples.action.action,'breakfast');
 assert.ok(examples.action.photos.length>1);
 assert.deepEqual(examples.blocks.blocks.map(b=>b.action),['breakfast','services']);
 assert.ok(examples.blocks.blocks.every(b=>b.photos.length&&b.title));
 assert.equal(examples.staff.handoff,'waiting');
});

for(const target of [trip,{hotelId:'orbit-sea'}]){
 test('Сотрудник подключается после ожидания, видит новые сообщения и передаёт чат обратно ИИ '+(target.bookingId?'с бронью':'без брони'),()=>{
  let s=target.bookingId?fixture():ensureAccount(initialCommerce(),actor);
  s=reply(send(s,target,'Позвать сотрудника','help'),target,'help');
  const pending=messages(s,target).at(-1);
  assert.equal(chatResponder(messages(s,target)),'waiting');
  s=readChat(s,actor,target);
  s=decodeCommerce(JSON.stringify(send(s,target,'Где оставить багаж?','bag')));
  assert.equal(reply(s,target,'bag'),s);
  s=reply(s,target,pending.id);
  assert.equal(reply(s,target,pending.id),s);
  assert.equal(chatResponder(messages(s,target)),'staff');
  assert.equal(unreadChat(s,actor,target),1);
  s=reply(s,target,'bag');
  assert.equal(messages(s,target).at(-1).role,'staff');
  assert.match(messages(s,target).at(-1).text,/Багаж/);
  s=reply(send(s,target,resumeAssistant,'resume'),target,'resume');
  assert.equal(chatResponder(messages(s,target)),'assistant');
  assert.equal(messages(s,target).at(-1).role,'assistant');
  assert.equal(messages(s,target).length,7);
 });
}

test('Вопрос о количестве гостей не вызывает сотрудника',()=>{
 const s=reply(send(fixture(),trip,'Завтрак на два человека','meal'),trip,'meal');
 assert.equal(chatResponder(messages(s,trip)),'assistant');
 assert.equal(messages(s,trip).at(-1).action,'breakfast');
});
