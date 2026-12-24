import {Carousel} from '../mobile';
import {Icon} from '../ui';
import type {Draft} from './model';
import {sourceId,type SpaSeat} from './sanatorium';
import {toggleVoucherFilter,voucherList,type VoucherFilter} from './voucherOptions';

type Props={
 draft:Draft; seat:SpaSeat; filters:VoucherFilter[]; onChange:(filters:VoucherFilter[])=>void;
};
const options:{key:VoucherFilter;label:string}[]=[
 {key:'buffet',label:'Питание «Шведский стол»'},
 {key:'treatment',label:'Лечение'},
];
export function VoucherFilters({draft,seat,filters,onChange}:Props){
 return <Carousel ariaLabel="Фильтры путёвок" className="results-controls-rail room-filter-rail voucher-filter-rail" contentClassName="discovery-chip-track">
  {options.map(({key,label})=>{
   const selected=filters.includes(key);
   const next=toggleVoucherFilter(filters,key);
   const {available,later}=voucherList(draft,seat,next);
   return <button type="button" key={key} className={'filter-chip'+(selected?' selected':'')}
    aria-pressed={selected} disabled={!selected&&!available.length&&!later.length} onClick={()=>onChange(next)}>
    {key==='buffet'&&draft.hotelId===sourceId?'Полный пансион "Шведский стол"':label}{selected&&<Icon name="close" size={14} inheritColor/>}
   </button>;
  })}
 </Carousel>;
}
