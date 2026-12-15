import {visuals} from './presentation';
import {HotelStarsBadge} from './HotelStarsBadge';

export function DestinationSuggestionTitle({title,hotelId}:{title:string;hotelId?:string}){
 return <span className="destination-suggestion-title">
  <span>{title}</span>
  {hotelId&&<HotelStarsBadge stars={visuals[hotelId]?.stars}/>}
 </span>;
}
