import type {CatalogServiceId} from './hotelServiceCatalog.ts';

// During a stay "breakfast" is room delivery, while the booking add-on is the buffet.
export const stayServicePhotos:Record<CatalogServiceId,string>={
 'breakfast-buffet':'assets/services/buffet.webp',
 breakfast:'assets/services/room.webp',
 cleaning:'assets/services/cleaning.webp',
 early:'assets/services/early.webp',
 late:'assets/services/late.webp',
 spa:'assets/services/spa.webp',
 food:'assets/services/food.webp',
 towels:'assets/services/towels.webp',
 pillow:'assets/services/pillow.webp',
 cot:'assets/services/cot.webp',
 transfer:'assets/services/airport.webp',
 other:'assets/services/other.webp',
 parking:'assets/services/parking.webp',
};
