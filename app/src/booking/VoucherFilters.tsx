import {useState} from 'react';
import {BottomSheet,Carousel} from '../mobile';
import {Button,Icon} from '../ui';
import type {Draft} from './model';
import {kazanId} from './resortCatalog';
import type {SpaSeat} from './sanatorium';
import {fullBoard,toggleVoucherFilter,voucherCategory,voucherList,type VoucherFilter} from './voucherOptions';

type Props={
 draft:Draft; seat:SpaSeat; filters:VoucherFilter[]; onChange:(filters:VoucherFilter[])=>void;
};
export function VoucherFilters({draft,seat,filters,onChange}:Props){
 const [pending,setPending]=useState<VoucherFilter[]|null>(null);
 const options:{key:VoucherFilter;group:string;label:string}[]=[
  {key:'category',group:'Категории путёвок',label:voucherCategory(draft.hotelId)},
  {key:'board',group:'Питание',label:draft.hotelId===kazanId?'Всё включено':fullBoard},
  {key:'treatment',group:'Лечение',label:'Лечение'},
 ];
 // Завтрак можно унаследовать с шага номеров и снять прямо здесь.
 if(filters.includes('breakfast'))options.splice(1,0,{key:'breakfast',group:'Питание',label:'Завтрак включён'});
 function disabled(value:VoucherFilter[],key:VoucherFilter){
  if(key==='category'||value.includes(key))return false;
  const {available,later}=voucherList(draft,seat,toggleVoucherFilter(value,key));
  return !available.length&&!later.length;
 }
 return <>
  <Carousel ariaLabel="Фильтры путёвок" className="results-controls-rail room-filter-rail" contentClassName="discovery-chip-track">
   <button className="filter-chip all-filters-chip" aria-haspopup="dialog" aria-expanded={!!pending} onClick={()=>setPending(filters)}>
    <Icon name="preferences" size={16}/>Все фильтры{!!filters.length&&<b>{filters.length}</b>}
   </button>
   {options.map(({key,label})=><button key={key} className={'filter-chip'+(filters.includes(key)?' selected':'')}
    aria-pressed={filters.includes(key)} disabled={disabled(filters,key)} onClick={()=>onChange(toggleVoucherFilter(filters,key))}>
    {label}{filters.includes(key)&&<Icon name="close" size={14} inheritColor/>}
   </button>)}
  </Carousel>
  <BottomSheet title="Фильтры" open={!!pending} onOpenChange={open=>!open&&setPending(null)} snap={.72}>
   {pending&&<div className="sheet-body voucher-filters">
    {options.map(({key,group,label},i)=><section key={key}>
     {options[i-1]?.group!==group&&<h3>{group}</h3>}
     <label>{label}<input type="checkbox" checked={pending.includes(key)} disabled={disabled(pending,key)}
      onChange={()=>setPending(toggleVoucherFilter(pending,key))}/></label>
    </section>)}
    <Button onClick={()=>{onChange(pending);setPending(null);}}>Применить</Button>
    <Button variant="secondary" disabled={!pending.length} onClick={()=>setPending([])}>Сбросить всё</Button>
   </div>}
  </BottomSheet>
 </>;
}
