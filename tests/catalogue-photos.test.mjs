import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readdirSync} from 'node:fs';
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
  if(!source&&!importedHotel(id)&&id!=='orbit-sea')continue;
  const {photos}=hotelVisual(id);
  if(source?.image.startsWith('/'))assert.equal(photos[0],source.image,id);
  assert.ok(!isCataloguePhoto(photos[0]),id);
  for(const [index,src] of photos.entries()){
   assert.equal(!!hotelGalleryPhoto(id,src,index).illustrative,isCataloguePhoto(src),id);
  }
  assert.ok(!hotelReviews(id).some(r=>r.photos?.some(isCataloguePhoto)),id);
 }
});
