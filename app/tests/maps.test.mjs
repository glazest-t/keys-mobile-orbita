import {priceLabelOffsets} from '../src/maps/priceLabels.ts';
import lightMap from '../public/maps/keys-light.json' with {type:'json'};
import darkMap from '../public/maps/keys-dark.json' with {type:'json'};
import test from 'node:test';
import assert from 'node:assert/strict';
import locations from '../../spec/map-locations.json' with {type:'json'};
import hotels from '../../spec/demo-data.json' with {type:'json'};
import {hotelLocation,hotelSearchCoordinates,locationBounds,cityCenter,twoGisPlaceUrl} from '../src/maps/locations.ts';
test('На реальной карте только сопоставленные объекты каталога, долгота перед широтой',()=>{
 const ids=new Set(hotels.hotels.map(h=>h.id));
 for(const [id,p] of Object.entries(locations)){
  assert.ok(ids.has(id),id);assert.equal(p.coordinates.length,2);
  assert.ok(p.coordinates.every(Number.isFinite));
  assert.ok(p.coordinates[0]>29&&p.coordinates[0]<50,id+' longitude');
  assert.ok(p.coordinates[1]>43&&p.coordinates[1]<61,id+' latitude');
  assert.match(p.source,/^https:\/\/2gis.ru\/firm\/\d+$/);
 }
 assert.deepEqual(hotelLocation('orbit-sea').coordinates,[39.937345,43.410643]);
 assert.equal(hotelLocation('pine-sochi'),undefined);
 assert.equal(twoGisPlaceUrl('not-a-hotel'),undefined);
});
test('Карта охватывает разные города и не придумывает координаты пустому списку',()=>{
 assert.equal(locationBounds([]),null);
 assert.deepEqual(locationBounds([[37.6,55.7],[30.3,59.9],[39.9,43.4]]),{southWest:[30.3,43.4],northEast:[39.9,59.9]});
 assert.deepEqual(cityCenter('Сочи'),[39.7231,43.5855]);
});
test('Условные точки отелей исследования доступны только на карте выдачи',()=>{
 assert.deepEqual(hotelSearchCoordinates('altai-style-river'),[85.828,51.855]);
 assert.ok(hotelSearchCoordinates('kaliningrad-style-harbor'));
 assert.deepEqual(hotelSearchCoordinates('orbit-sea'),hotelLocation('orbit-sea').coordinates);
 assert.equal(hotelLocation('altai-style-river'),undefined);
 assert.equal(twoGisPlaceUrl('kaliningrad-style-harbor'),undefined);
 assert.equal(hotelSearchCoordinates('not-a-hotel'),undefined);
});

test('На тёмной карте ценники расходятся вокруг выбранной точки и не закрывают кнопки',()=>{
 const labels=['standard','selected','discount','other'].map((id,i)=>({id,x:165+i*4,y:300,w:104,h:38}));
 const zoom={x:296,y:300,w:42,h:88};
 const offsets=priceLabelOffsets(labels,'selected',330,640,[zoom]);
 assert.deepEqual(offsets.get('selected'),{dx:0,dy:0});
 const placed=[zoom];
 for(const label of labels){
  const {dx,dy}=offsets.get(label.id);
  const box={...label,x:label.x+dx,y:label.y+dy};
  assert.ok(box.x>=box.w/2&&box.x<=330-box.w/2);
  assert.ok(placed.every(other=>Math.abs(other.x-box.x)>=(other.w+box.w)/2||Math.abs(other.y-box.y)>=(other.h+box.h)/2));
  placed.push(box);
 }
});

test('Светлая и тёмная карты используют одинаковые слои и разную палитру',()=>{
 const light=lightMap.result,dark=darkMap.result;
 assert.deepEqual(dark.layers.map(l=>l.id),light.layers.map(l=>l.id));
 assert.notEqual(dark.background.color,light.background.color);
 assert.equal(dark.background.color,dark.metadata.palette.land);
 assert.equal(dark.metadata.sourceStyle,light.metadata.sourceStyle);
});

test('При приближении карты ценник у края виден целиком, а точка за границей не занимает место',()=>{
 const labels=[{id:'edge',x:315,y:252,w:100,h:36},{id:'outside',x:334,y:252,w:100,h:36}];
 const offsets=priceLabelOffsets(labels,'edge',320,640,[]);
 assert.ok(315+offsets.get('edge').dx+50<=320);
 assert.ok(!offsets.has('outside'));
});
