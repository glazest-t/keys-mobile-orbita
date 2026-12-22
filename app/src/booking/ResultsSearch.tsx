import {resortMode} from './sanatoriumSearch';
import {createContext,useContext,useId,useMemo,useRef,useState,type ReactNode} from 'react';
import {FlowStack,KeyboardInput,MobileScroll,useKeyboard,type FlowScreen} from '../mobile';
import {Button,Icon,IconButton} from '../ui';
import {usePrototypeCopy} from '../usePrototypeText';
import {DestinationSuggestionTitle} from './DestinationSuggestionTitle';
import {Calendar,GuestFields} from './SearchControls';
import {nights,type Commerce,type Search} from './model';
import {anyCity,compactDates,destinationSuggestions,validDateRange} from './search';
import './search-journey.css';
import './results-search.css';

export const searchDatesAndGuestsTitle='Когда и кто';

type Props={sourceAges?:boolean;value:Search;commerce?:Commerce;onApply:(search:Search,hotelId?:string)=>void|string;onClose:()=>void;showTripFeatures?:boolean};
type Destination=ReturnType<typeof destinationSuggestions>[number];
const SearchState=createContext<{sourceAges?:boolean;draft:Search;setDraft:(value:Search)=>void;destination?:ReactNode;noMatch:boolean;apply:()=>void;close:()=>void;showTripFeatures:boolean;error:string}|null>(null);

function DestinationField({value,options,onChange,onSelect,onEnter}:{value:string;options:Destination[];onChange:(text:string)=>void;onSelect:(choice:Destination)=>void;onEnter:()=>void}){
 const [open,setOpen]=useState(false);
 const input=useRef<HTMLInputElement>(null),listId=useId();
 return <div className="results-destination" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}}>
  <div className="search-journey-input">
   <Icon name="nav-search" size={20} inheritColor/>
   <KeyboardInput ref={input} aria-label="Город или отель" placeholder="Город или отель" autoComplete="off" enterKeyHint="search"
    value={value} aria-invalid={!options.length} aria-controls={open&&options.length?listId:undefined} aria-describedby={options.length?undefined:listId}
    onFocus={e=>{setOpen(true);e.target.select();}} onClick={()=>setOpen(true)}
    onChange={e=>{onChange(e.target.value);setOpen(true);}}
    onKeyDown={e=>{
     if(e.nativeEvent.isComposing)return;
     if(e.key==='Escape'){e.preventDefault();setOpen(false);}
     if(e.key==='Enter'){e.preventDefault();onEnter();}
    }}/>
   {value&&<IconButton name="close" label="Очистить направление" onClick={()=>{onChange('');input.current?.focus();setOpen(true);}}/>}
  </div>
  {open&&!!options.length&&<div id={listId} className="search-journey-destinations" onPointerDown={e=>{if((e.target as HTMLElement).closest('button'))e.preventDefault();}}>
   {options.map(s=><button type="button" key={s.id} onClick={()=>{setOpen(false);onSelect(s);}}>
    <span className="icon-tile"><Icon name={s.hotelId?'room':'pin'} size={20} inheritColor/></span>
    <span><strong><DestinationSuggestionTitle title={s.title} hotelId={s.hotelId}/></strong>{s.subtitle&&<small>{s.subtitle}</small>}</span>
   </button>)}
  </div>}
  {!options.length&&<p id={listId} className="field-error" role="status">Ничего не нашли. Попробуйте другое название.</p>}
 </div>;
}
function Header(){
 const c=useContext(SearchState)!;
 const title=usePrototypeCopy(searchDatesAndGuestsTitle,'Изменить поиск');
 return <header className="results-query-header"><IconButton name="close" label="Закрыть изменение поиска" onClick={c.close}/><h1>{c.destination?title:searchDatesAndGuestsTitle}</h1><span className="header-spacer"/></header>;
}
function Content(){
 const c=useContext(SearchState)!;
 return <MobileScroll className="page-scroll"><Header/><main className="when-content results-query-content">{c.destination}<Calendar value={c.draft} onChange={c.setDraft}/><GuestFields sourceAges={c.sourceAges} value={c.draft} onChange={c.setDraft} showTripFeatures={c.showTripFeatures}/></main></MobileScroll>;
}
function Footer(){
 const c=useContext(SearchState)!,error=validDateRange(c.draft),count=nights(c.draft);
 const nightLabel=count%10===1&&count%100!==11?'ночь':count%10>=2&&count%10<=4&&(count%100<12||count%100>14)?'ночи':'ночей';
 const dates=compactDates(c.draft);
 const message=c.error||(c.draft.checkOut&&error);
 return <footer className="results-query-footer">{message&&<p className="field-error" role="alert">{message}</p>}<Button disabled={!!error||c.noMatch} onClick={c.apply} aria-label={c.draft.checkOut?`Применить поиск: ${dates}, ${count} ${nightLabel}`:'Выберите дату выезда'}>{c.draft.checkOut?`${dates} · ${count} ${nightLabel}`:'Выберите дату выезда'}</Button></footer>;
}
const screen:FlowScreen={id:'results-query',headerHeight:0,footerHeight:76,footer:()=> <Footer/>,render:()=> <Content/>};
export function ResultsSearch({value,commerce,sourceAges=false,onApply,onClose,showTripFeatures=true}:Props){
 const [draft,setDraft]=useState(()=>structuredClone(value)),[error,setError]=useState('');
 const [query,setQuery]=useState<string|null>(null),[hotel,setHotel]=useState<Destination>();
 const keyboard=useKeyboard();
 const options=useMemo(()=>commerce?destinationSuggestions(query||'',{...commerce,search:draft},true):[],[commerce,draft,query]);
 const noMatch=!!query?.trim()&&!options.length;
 const match=query?.trim()?options[0]:undefined;
 function select(option:Destination){
  setDraft({...draft,city:option.city});
  setHotel(option.hotelId?option:undefined);
  setQuery(null);setError('');keyboard.hide();
 }
 const destination=commerce&&<DestinationField value={query??hotel?.title??(draft.city===anyCity?'':draft.city)}
  options={options} onChange={text=>{setQuery(text);setHotel(undefined);setError('');}}
  onSelect={select} onEnter={()=>{if(match)select(match);else if(!noMatch)keyboard.hide();}}/>;
 function apply(){
  if(noMatch||validDateRange(draft))return;
  const search=query===null?draft:{...draft,city:match?.city||anyCity};
  setError(onApply(search,match?.hotelId??hotel?.hotelId)||'');
 }
 return <div className="results-query-flow"><SearchState.Provider value={{sourceAges:sourceAges||draft.city==="Железноводск"||resortMode(commerce?.searchFilters),draft,setDraft:value=>{setError('');setDraft(value);},destination,noMatch,error,showTripFeatures,close:onClose,apply}}><FlowStack initial={screen}/></SearchState.Provider></div>;
}
