import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {roomVisual} from '../app/src/booking/roomVisuals.ts';
import {catalogRoomsByHotel,travelPlanForRoom} from '../app/src/booking/travelPlanCatalog.ts';

const hotels=[...catalogRoomsByHotel].filter(([id])=>id.startsWith('kazan-'));

test('Kazan room galleries use distinct local photos of the selected property',()=>{
 assert.ok(hotels.length);
 for(const [hotel,rooms] of hotels){
  const propertyPhoto=new RegExp('^/assets/hotels/kazan/(rooms/)?'+hotel+'(-[a-z-]+)?\\.webp$');
  for(const {id} of rooms){
   const {photos}=roomVisual(id);
   assert.ok(photos.length>=2,id);
   assert.equal(new Set(photos.map(p=>p.src)).size,photos.length,id);
   for(const {src,category,label} of photos){
    assert.match(src,propertyPhoto,id);
    assert.ok(label&&category,id);
    assert.ok(existsSync(new URL('../app/public'+src,import.meta.url)),src);
   }
  }
 }
});

test('Kazan room categories have different covers within each plan and in the combined spa and food results',()=>{
 for(const [hotel,rooms] of hotels){
  const groups=new Map();
  for(const {id} of rooms){
   const theme=travelPlanForRoom(id)?.categoryId??'standard';
   const group=['spa','food'].includes(theme)?'spa+food':theme;
   const covers=groups.get(group)??new Set();
   const cover=roomVisual(id).photos[0].src;
   assert.ok(!covers.has(cover),hotel+' '+group+' '+cover);
   covers.add(cover);
   groups.set(group,covers);
  }
 }
});
