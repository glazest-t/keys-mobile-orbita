// Локальные снимки для прототипа. Исходные фотографии реальных отелей храним отдельно.
const directory='/assets/hotels/catalogue/';
export const cataloguePhoto=(hotelId:string)=>directory+hotelId+'.webp';
export const catalogueInterior=(hotelId:string)=>directory+hotelId+'-room.webp';
export const cataloguePair=(hotelId:string)=>[cataloguePhoto(hotelId),catalogueInterior(hotelId)];
export const isCataloguePhoto=(src:string)=>src.startsWith(directory);
