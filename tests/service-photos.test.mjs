import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {bookingServices,bookingAddOnDetails} from '../app/src/booking/bookingAddOns.ts';
import {hotelServices} from '../app/src/booking/hotelServiceCatalog.ts';
import {stayServicePhotos} from '../app/src/booking/servicePhotos.ts';

function checkPhoto(path){
 assert.match(path,/^assets\/services\/[a-z-]+\.webp$/);
 assert.ok(existsSync(new URL('../app/public/'+path,import.meta.url)),path);
}

test('Every stay service has a distinct local photo',()=>{
 const images=hotelServices.map(s=>stayServicePhotos[s.id]);
 images.forEach(checkPhoto);
 assert.equal(new Set(images).size,hotelServices.length);
});

test('Booking and amendment services have photos, with different scenes for thermal baths, massage and airport directions',()=>{
 for(const service of bookingServices){
  if(service.stayTime)continue;
  const details=bookingAddOnDetails(service.id);
  if(details.kind!=='dinner')checkPhoto(details.image);
  else assert.ok(existsSync(new URL('../app/public/'+details.image,import.meta.url)),details.image);
 }
 const image=id=>bookingAddOnDetails(id).image;
 assert.equal(image('sea-dinner'),'assets/services/mantera-dinner.webp');
 assert.equal(image('sea-breakfast'),stayServicePhotos['breakfast-buffet']);
 assert.equal(image('sea-spa'),stayServicePhotos.spa);
 assert.notEqual(image('sea-spa'),image('add-on-orbit-sea-spa'));
 assert.notEqual(image('sea-transfer'),stayServicePhotos.transfer);
});
