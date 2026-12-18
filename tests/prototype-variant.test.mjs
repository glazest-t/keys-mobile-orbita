import test from 'node:test';
import assert from 'node:assert/strict';
import {prototypeVariants,resolvePrototypeVariant,getPrototypeSelection,getPrototypeVariant,setPrototypeVariant,subscribePrototypeVariant,PROTOTYPE_VARIANT_KEY} from '../app/src/prototypeVariant.ts';
import {prototypeVersionUrl} from '../app/src/prototypeVersion.ts';

test('Settings offer current and research, with old saved preferences defaulting to current',()=>{
 assert.deepEqual(prototypeVariants,[['current','Текущий'],['research','Для Исследования']]);
 for(const saved of [null,'november','full','unknown','current'])assert.equal(resolvePrototypeVariant('https://example.test/',saved),'current');
 assert.equal(resolvePrototypeVariant('https://example.test/','research'),'research');
 assert.equal(resolvePrototypeVariant('https://example.test/?variant=research','current'),'research');
 assert.equal(resolvePrototypeVariant('https://example.test/?variant=current','research'),'current');
 assert.equal(resolvePrototypeVariant('https://example.test/?variant=november','research'),'current');
 assert.equal(resolvePrototypeVariant('https://example.test/?variant=unknown','research'),'research');
 assert.equal(resolvePrototypeVariant('https://example.test/?catalogue=hotel-preferences&variant=full','research'),'full');
});

test('Selection preserves scenario, route, history and existing demo data',()=>{
 const values=new Map([['keys-orbita-booking-v1','existing bookings']]);
 const previous=Object.fromEntries(['location','history','localStorage','window'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const location={href:'http://127.0.0.1:5173/?catalogue=destination#booking-flow'};
 const state={previousRoute:'results'};
 try{
  Object.assign(globalThis,{location,history:{state,replaceState(next,unused,url){assert.equal(next,state);location.href=String(url);}},localStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)},window:new EventTarget()});
  let notifications=0;const stop=subscribePrototypeVariant(()=>notifications++);
  setPrototypeVariant('research');
  assert.equal(getPrototypeSelection(),'research');
  assert.equal(getPrototypeVariant(),'november');
  assert.equal(values.get(PROTOTYPE_VARIANT_KEY),'research');
  assert.equal(values.get('keys-orbita-booking-v1'),'existing bookings');
  assert.equal(new URL(location.href).hash,'#booking-flow');
  assert.equal(new URL(location.href).searchParams.get('catalogue'),'destination');
  assert.match(prototypeVersionUrl(location.href,'/',true,true),/5180\/\?catalogue=destination&variant=research#booking-flow$/);
  assert.equal(notifications,1);stop();
  setPrototypeVariant('full');
  assert.equal(getPrototypeVariant(),'full');
  assert.equal(values.get(PROTOTYPE_VARIANT_KEY),'research');
  globalThis.localStorage={getItem(){throw Error('disabled');},setItem(){throw Error('disabled');}};
  setPrototypeVariant('current');
  assert.equal(getPrototypeSelection(),'current');
  assert.equal(getPrototypeVariant(),'november');
  setPrototypeVariant('research');
  assert.equal(getPrototypeSelection(),'research');
  assert.equal(getPrototypeVariant(),'november');
 }finally{for(const [key,descriptor] of Object.entries(previous)){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}}
});
