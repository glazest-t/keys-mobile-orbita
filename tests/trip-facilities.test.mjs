import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {catalog} from '../app/src/booking/model.ts';
import {breakfastVenue} from '../app/src/booking/breakfastVenue.ts';
import {photosForHotel,tripFacilityCards} from '../app/src/booking/hotelFacilityPhotos.ts';

test('Удобства поездки используют галерею отеля и время завтрака из брони',()=>{
 const cards=tripFacilityCards('orbit-sea','sea-standard');
 const pool=cards.find(card=>card.label==='Крытый бассейн');
 assert.deepEqual(pool.photos,photosForHotel('orbit-sea').pool);
 assert.ok(cards.find(card=>card.label==='Завтрак').description.includes(breakfastVenue('orbit-sea').hours));
});

test('Если в отеле есть только Wi-Fi, в поездке нет посторонних услуг',()=>{
 const id='sochi-ozon-1593180923';
 const room=catalog.rooms.find(room=>room.hotelId===id);
 assert.deepEqual(tripFacilityCards(id,room.id).map(card=>card.label),['Wi-Fi']);
});

test('Для каждого номера есть карточки удобств с подписями и разными обложками',()=>{
 const files=new Set();
 for(const room of catalog.rooms){
  const cards=tripFacilityCards(room.hotelId,room.id);
  assert.ok(cards.length>0&&cards.length<=6,room.id);
  assert.equal(new Set(cards.map(card=>card.photos[0])).size,cards.length,room.id);
  for(const card of cards){
   assert.ok(card.label&&card.description&&card.photos.length,room.id);
   for(const src of card.photos)files.add(src);
  }
 }
 for(const src of files)assert.ok(existsSync(new URL('../app/public'+src,import.meta.url)),src);
});
