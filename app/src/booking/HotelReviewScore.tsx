import {Icon} from '../ui';
import {usePrototypeCopy} from '../usePrototypeText';
import {usePrototypeIcons} from '../usePrototypeIcons';
import {RatingBadge} from './RatingBadge';
import {importedHotel} from './importedHotels';
import {hotelReviewPraise,hotelVisual} from './presentation';
import {formatReviewCount} from './rating';
import {hotelReviewProvider} from './searchFacets';

export function HotelReviewScore({hotelId,interactive=false,showSource=false}:{hotelId:string;interactive?:boolean;showSource?:boolean}){
 const {rating,reviews}=hotelVisual(hotelId);
 const count=usePrototypeCopy(`${reviews} отзывов`,formatReviewCount(reviews));
 const icons=usePrototypeIcons();
 const source=hotelReviewProvider(hotelId);
 const praise=hotelReviewPraise(hotelId);
 return <>
  <span className="hotel-review-score">
   <RatingBadge value={rating}/>
   <span className="hotel-review-caption">
    <strong>{source||importedHotel(hotelId)?'Оценка гостей':'Очень хорошо'}</strong>
    <small>{count}</small>
    {showSource&&source&&<small className="hotel-review-source">Источник — {source}</small>}
   </span>
   {interactive&&<Icon name="chevron-right" size={20}/>}
  </span>
  {praise&&<span className="hotel-review-highlight">
   <Icon name={icons==='new'?'spark':'star'} size={20} outline/>
   <span><strong>Гости хвалят</strong> {praise}</span>
  </span>}
 </>;
}
