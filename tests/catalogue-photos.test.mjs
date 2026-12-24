import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readdirSync} from 'node:fs';
import {roomVisual} from '../app/src/booking/roomVisuals.ts';
import {manteraGallery,manteraRoomPhotos,manteraFacilityPhotos,MANTERA_COVER,MANTERA_LOBBY} from '../app/src/booking/manteraPhotos.ts';
import {photosForHotel,tripFacilityCards} from '../app/src/booking/hotelFacilityPhotos.ts';
import {catalog,hotelPhoto} from '../app/src/booking/model.ts';
import {hotelVisual,hotelGalleryPhoto,hotelReviews} from '../app/src/booking/presentation.ts';
import {cityHotelProfile} from '../app/src/booking/cityHotelProfiles.ts';
import {cataloguePhoto,catalogueInterior,isCataloguePhoto} from '../app/src/booking/cataloguePhotos.ts';
import {hotelSearchSource} from '../app/src/booking/searchFacets.ts';
import {importedHotel} from '../app/src/booking/importedHotels.ts';

test('У каждого отеля своя обложка, все новые фото привязаны к галерее своего отеля',()=>{
 const covers=new Set(),used=new Set();
 for(const {id} of catalog.hotels){
  const {photos}=hotelVisual(id);
  assert.ok(photos.length>=2&&photos.includes(cataloguePhoto(id)),id);
  assert.equal(photos.length,new Set(photos).size,id);
  assert.equal(hotelPhoto(id),photos[0]);
  assert.ok(!covers.has(photos[0]),id);
  covers.add(photos[0]);
  const profile=cityHotelProfile(id);
  if(profile)assert.deepEqual(profile.gallery.map(p=>p.src),photos,id);
  for(const src of photos.filter(isCataloguePhoto)){
   assert.ok(src===cataloguePhoto(id)||src===catalogueInterior(id),id);
   assert.ok(existsSync(new URL('../app/public'+src,import.meta.url)),src);
   used.add(src.split('/').pop());
  }
 }
 const dir=new URL('../app/public/assets/hotels/catalogue/',import.meta.url);
 assert.deepEqual(used,new Set(readdirSync(dir).filter(name=>name.endsWith('.webp'))));
});

test('У отелей из внешних источников остаются исходные обложки, а иллюстрации отделены от отзывов',()=>{
 for(const {id} of catalog.hotels){
  const source=hotelSearchSource(id);
  if(!source&&!importedHotel(id))continue;
  const {photos}=hotelVisual(id);
  if(source?.image.startsWith('/'))assert.equal(photos[0],source.image,id);
  assert.ok(!isCataloguePhoto(photos[0]),id);
  for(const [index,src] of photos.entries()){
   assert.equal(!!hotelGalleryPhoto(id,src,index).illustrative,isCataloguePhoto(src),id);
  }
  assert.ok(!hotelReviews(id).some(r=>r.photos?.some(isCataloguePhoto)),id);
 }
});

test('Mantera использует одну галерею в поиске, карточке отеля и удобствах',()=>{
 const id='orbit-sea';
 const photos=hotelVisual(id).photos;
 assert.equal(hotelPhoto(id),MANTERA_COVER);
 assert.notEqual(MANTERA_COVER,MANTERA_LOBBY);
 assert.deepEqual(photos,manteraGallery.map(p=>p.src));
 assert.equal(photos.length,20);
 for(const [index,src] of photos.entries()){
  const photo=hotelGalleryPhoto(id,src,index);
  assert.ok(photo.label&&photo.category);
  assert.equal(photo.illustrative,src!==MANTERA_LOBBY);
  assert.ok(existsSync(new URL('../app/public'+src,import.meta.url)),src);
 }
 assert.deepEqual(photosForHotel(id),manteraFacilityPhotos);
 for(const [roomId,photo] of Object.entries(manteraRoomPhotos)){
  assert.ok(photos.includes(photo.src));
  assert.ok(roomVisual(roomId).photos.some(p=>p.src===photo.src));
 }
 const facilities=tripFacilityCards(id,'sea-deluxe');
 for(const src of [...Object.values(manteraFacilityPhotos).flat(),...facilities.flatMap(f=>f.photos)]){
  assert.ok(photos.includes(src),src);
 }
 const illustrations=new Set(manteraGallery.filter(p=>p.illustrative).map(p=>p.src));
 assert.ok(!hotelReviews(id).some(r=>r.photos?.some(src=>illustrations.has(src))));
});
