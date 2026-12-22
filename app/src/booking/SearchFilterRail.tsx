import {ResortFilterButton} from './ResortFilters';
import {resortMode,isProgramFilter,resortType} from './sanatoriumSearch';
import {useGuestProfile} from '../useGuestProfile';
import {GuestStyleEditor} from './GuestStyleEditor';
import {applySwipePreferences} from './swipePreferences';
import {travelPlanHeart} from './travelPlansArtwork';
import {usePrototypeCopy} from '../usePrototypeText';
import {SortSheet} from './SortSheet';
import {useNovember} from '../usePrototypeVariant';
import {useEffect,useLayoutEffect,useRef,useState,type Dispatch,type SetStateAction} from 'react';
import {BottomSheet,Carousel} from '../mobile';
import {Icon} from '../ui';
import type {Commerce} from './model';
import {FiltersSheet,filterCount} from './Filters';
import {districtsFor} from './offers';
import {normalizeFilters,filterRailOptions,toggleQuick,sortKey,sortOptions,updateSearchOptions,priceRange,priceMode,featuredSpecialOffer,bonusFilterGroup,token} from './filterSchema';
export function SearchFilterRail({commerce,setCommerce,owner,map=false,getResultCount,hideAllFilters=false,showSpecialOfferBanner=false}:{hideAllFilters?:boolean;showSpecialOfferBanner?:boolean;commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;owner:string|null;map?:boolean;getResultCount?:(s:Commerce)=>number}){
 const november=useNovember(),hasGuestProfile=useGuestProfile();
 const styleLabel=usePrototypeCopy('Мой стиль','Под мои планы');
 const [editingStyle,setEditingStyle]=useState(false);
 const styleOwner=owner||'guest',styleThemes=commerce.swipePreferences?.[styleOwner]?.themes||[];
 const canEditStyle=!november&&(!!owner||hasGuestProfile);
 useEffect(()=>{if(november)setEditingStyle(false);},[november]);
 const [sheet,setSheet]=useState<'filters'|'sort'|'district'|null>(null),filters=normalizeFilters(commerce.searchFilters).filter(f=>!november||!f.startsWith('Сеть отеля: ')),sort=sortKey(commerce.searchSort),count=filterCount(commerce),districts=districtsFor(commerce,owner),district=commerce.searchDistrict?.city===commerce.search.city?commerce.searchDistrict.name:undefined;
 const featuredOffer=showSpecialOfferBanner?featuredSpecialOffer(filters):undefined;
 const bannerFilter=featuredOffer?token(bonusFilterGroup,featuredOffer.title):undefined;
 const hotelSearch=!getResultCount;
 const resort=hotelSearch&&resortMode(filters);
 const railFilters=hotelSearch?filters.filter(v=>v!==resortType&&!isProgramFilter(v)):filters;
 const {selected,available}=filterRailOptions(railFilters,bannerFilter);
 const range=priceRange(commerce),hasRange=range.min!==null||range.max!==null;const money=(v:number)=>Math.round(v/100).toLocaleString('ru');
 const rangeLabel=[range.min!==null?`от ${money(range.min)}`:'',range.max!==null?`до ${money(range.max)}`:''].filter(Boolean).join(' ')+` ₽ ${priceMode(commerce)==='night'?'за ночь':'за проживание'}`;
 const sortLabel=sortOptions.find(([key])=>key===sort)![1];
 const sortButton=useRef<HTMLButtonElement>(null);
 const selectionKey=JSON.stringify([filters,range.min,range.max,commerce.minRating,district,styleThemes]);
 useLayoutEffect(()=>{
  const rail=sortButton.current?.closest('.mobile-carousel');
  if(rail)rail.scrollLeft=0;
 },[selectionKey]);
 const quickChip=(q:typeof available[number],active:boolean)=>
  <button className={'filter-chip '+(active?'selected':'')} key={q.label} aria-pressed={active} onClick={()=>setCommerce(s=>toggleQuick(s,q.values))}>{q.label}</button>;
 const styleChip=canEditStyle&&<button key="style" className={'filter-chip '+(styleThemes.length?'selected':'')} aria-haspopup="dialog" onClick={()=>setEditingStyle(true)}><img className="guest-style-heart" src={travelPlanHeart} width={22} height={22} alt="" aria-hidden="true" draggable={false}/>{styleLabel}</button>;
 const districtChip=!november&&districts.length>0&&<button key="district" className={'filter-chip '+(district?'selected':'')} aria-label={`Район: ${district||'Все районы'}`} onClick={()=>setSheet('district')}>{district||'Район'}<Icon name="chevron-down" size={14}/></button>;
 const chips=[
  ...selected.map(value=>typeof value==='string'?
  <button className="filter-chip selected" key={value} aria-label={'Убрать фильтр: '+value} onClick={()=>setCommerce(s=>updateSearchOptions(s,{searchFilters:normalizeFilters(s.searchFilters).filter(f=>f!==value)}))}>{value.startsWith('Площадь номера от: ')?`От ${value.split(': ').at(-1)} м²`:value.startsWith('Спальни:')||value.startsWith('Кровати:')||value.startsWith('Ванные комнаты:')?value:value.split(': ').at(-1)}<Icon name="close" size={12}/></button>:
  quickChip(value,true)),
  hasRange&&<button key="price" className="filter-chip selected" aria-label={"Убрать фильтр цены: "+rangeLabel} onClick={()=>setCommerce(s=>updateSearchOptions(s,{priceRangeMinor:undefined,maxNightly:null}))}>{rangeLabel}<Icon name="close" size={12}/></button>,
  !!commerce.minRating&&<button key="rating" className="filter-chip selected" onClick={()=>setCommerce(s=>updateSearchOptions(s,{minRating:0}))}>Рейтинг от {commerce.minRating}<Icon name="close" size={12}/></button>,
  ...(district?[districtChip,styleChip]:[styleChip,districtChip]),
  ...available.map(q=>quickChip(q,false)),
 ];
 return <><Carousel ariaLabel={map?'Фильтры карты':'Фильтры отелей'} className={map?'map-filter-rail':'results-controls-rail'} contentClassName="discovery-chip-track">
 {!hideAllFilters&&<button className="filter-chip all-filters-chip" aria-haspopup="dialog" aria-expanded={sheet==='filters'} onClick={()=>setSheet('filters')}><Icon name="preferences" size={16}/>Фильтры{count>0&&<b>{count}</b>}</button>}
 <button ref={sortButton} className={'filter-chip sort-icon-chip '+(sort!=='recommended'?'selected':'')} aria-label={`Сортировка: ${sortLabel}`} aria-haspopup="dialog" aria-expanded={sheet==='sort'} onClick={()=>setSheet('sort')}><Icon name="sort" size={18} inheritColor/></button>
 {resort&&<ResortFilterButton owner={owner} commerce={commerce} setCommerce={setCommerce}/>}
 {chips}
 </Carousel>
 {canEditStyle&&editingStyle&&<GuestStyleEditor themes={styleThemes} onClose={()=>setEditingStyle(false)} onSave={themes=>{setCommerce(s=>applySwipePreferences(s,styleOwner,themes));setEditingStyle(false);}}/>}
 <FiltersSheet open={sheet==='filters'} onClose={()=>setSheet(null)} commerce={commerce} setCommerce={setCommerce} owner={owner} getResultCount={getResultCount}/>
 <SortSheet open={sheet==='sort'} onOpenChange={open=>{if(!open)setSheet(null);}} label="Порядок отелей" options={sortOptions} value={sort} onChange={key=>setCommerce(s=>updateSearchOptions(s,{searchSort:key}))}/>
 <BottomSheet open={sheet==='district'} onOpenChange={open=>{if(!open)setSheet(null);}} title="Район" snap={.68}><div className="results-sort-panel" role="group" aria-label="Район проживания">{['Все районы',...districts].map((name,i)=>{const selected=i===0?!district:district===name;return <button className="results-sort-option" key={name} aria-pressed={selected} onClick={()=>{setCommerce(s=>updateSearchOptions(s,{searchDistrict:i?{city:s.search.city,name}:undefined}));setSheet(null);}}><span>{name}</span><span className="results-sort-check" aria-hidden="true">{selected&&<Icon name="check" size={14} inheritColor/>}</span></button>;})}</div></BottomSheet>
 </>;
}
