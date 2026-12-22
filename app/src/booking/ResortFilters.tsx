import {useState,type Dispatch,type SetStateAction} from 'react';
import {Button,Icon} from '../ui';
import {BottomSheet} from '../mobile';
import {isDesktop} from '../desktop/surface';
import {usePrototypeCopy} from '../usePrototypeText';
import {discoveryOffers} from './offers';
import {FilterEditorDialog,FilterEditorLayout,FilterSection} from './FilterEditor';
import {type Commerce,type Search,formatMoney} from './model';
import {normalizeFilters,token,updateSearchOptions} from './filterSchema';
import {duration,programPhoto,spaPrice,spaSeats,validProgram,spaPartyError} from './sanatorium';
import {programVariants,isProgramFilter,profileGroup,programGroup,profiles,programTerm,resortCriteria,toggleResortFilter} from './sanatoriumSearch';
import './resort-search.css';

type Props={owner:string|null;commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>};
export function ResortSections({filters,search,toggle}:{filters:string[];search:Search;toggle:(key:string)=>void}){
 const hint=usePrototypeCopy('Подойдёт любая из отмеченных программ. Путёвки для каждого гостя выберете после номера.','Можно выбрать несколько программ. Путёвку для каждого гостя выберете после номера.');
 const {selected,names,options}=resortCriteria(filters);
 const n=duration(search),seat=spaSeats(search)[0];
 const variants=options.map(p=>({p,variants:programVariants(p,search)}))
  .filter(({p,variants})=>variants.length||names.includes(p.name))
  .map(({p,variants})=>({p,variants,available:variants.filter(v=>validProgram(v.p,seat,n)&&!spaPartyError(search,v.hotel.id))}))
  .sort((a,b)=>Number(!!b.available.length)-Number(!!a.available.length));
 return <>
  <FilterSection title={profileGroup} count={selected.length}>
   <div className="filter-styles resort-profiles">{profiles.map(p=>{
    const checked=selected.includes(p.name);
    return <button key={p.name} aria-pressed={checked} className={'filter-chip'+(checked?' selected':'')} onClick={()=>toggle(token(profileGroup,p.name))}>{p.name}</button>;
   })}</div>
  </FilterSection>
  <FilterSection title={programGroup} count={names.length}>
   <div className="resort-options">
    <p>{hint}</p>
    {!variants.length&&<p>В этом городе нет программ выбранного профиля.</p>}
    {variants.map(({p,variants,available})=>{
     const checked=names.includes(p.name);
     const cheapest=Math.min(...available.map(v=>spaPrice(v.p,seat,n)));
     const first=[...variants].sort((a,b)=>a.p.min-b.p.min)[0];
     const count=available.length||variants.length;
     return <button className="resort-program" type="button" key={p.id} aria-pressed={checked} onClick={()=>toggle(token(programGroup,p.name))}>
      <img src={programPhoto(first?.p??p)} alt=""/>
      <span className="resort-program-info">
       <strong>{p.name}</strong>
       <span>{first?programTerm(first.p):'Другой город'}{count>0&&' · '+count+(count===1?' санаторий':' санатория')}</span>
       {available.length>0?<span className="resort-program-price"><b>{count>1?'от ':''}{formatMoney(cheapest)}</b> за гостя</span>
        :<span className="resort-program-unavailable">{first?'Нужны другие даты':'Нет предложений'}</span>}
      </span>
      <span className="resort-program-check" aria-hidden="true">{checked&&<Icon name="check" size={16} inheritColor/>}</span>
     </button>;
    })}
   </div>
  </FilterSection>
 </>;
}

export function ResortFilterButton({commerce,setCommerce,owner}:Props){
 const [open,setOpen]=useState(false);
 const {selected,names,filtered}=resortCriteria(commerce.searchFilters);
 const values=[...selected,...names];
 return <>
 <button className={'filter-chip'+(filtered?' selected':'')} onClick={()=>setOpen(true)} aria-haspopup="dialog">
  Профиль и программы{filtered?' · '+values.length:''}<Icon name="chevron-down" size={14} inheritColor/>
 </button>
 {isDesktop?<BottomSheet title="Профиль и программы" open={open} onOpenChange={setOpen}>
  {open&&<ResortEditor owner={owner} commerce={commerce} setCommerce={setCommerce} close={()=>setOpen(false)}/>}
 </BottomSheet>:<FilterEditorDialog open={open} onClose={()=>setOpen(false)}>
  <ResortEditor owner={owner} commerce={commerce} setCommerce={setCommerce} close={()=>setOpen(false)}/>
 </FilterEditorDialog>}
 </>;
}
function ResortEditor({commerce,setCommerce,owner,close}:Props&{close:()=>void}){
 const [filters,setFilters]=useState(()=>normalizeFilters(commerce.searchFilters));
 const title=usePrototypeCopy('Санатории','Профиль и программы');
 const count=discoveryOffers({...commerce,searchFilters:filters},owner).length;
 const applyLabel=usePrototypeCopy('Применить',count?'Показать '+count+(count===1?' санаторий':count<5?' санатория':' санаториев'):'Показать результаты');
 function apply(){
  setCommerce(s=>updateSearchOptions(s,{searchFilters:filters}));
  close();
 }
 const reset=()=>setFilters(current=>current.filter(v=>!isProgramFilter(v)));
 const sections=<div className="resort-editor-sections">
   {!count&&<p className="filter-empty" role="status">Нет вариантов. Попробуйте изменить фильтры</p>}
   <ResortSections filters={filters} search={commerce.search} toggle={key=>setFilters(values=>toggleResortFilter(values,key))}/>
  </div>;
 if(isDesktop)return <div className="desktop-resort-editor">
  {sections}
  <footer><Button variant="secondary" onClick={reset}>Сбросить</Button><Button onClick={apply}>{applyLabel}</Button></footer>
 </div>;
 return <FilterEditorLayout title={title} onClose={close} onApply={apply} onReset={reset} submitLabel={applyLabel}>
  {sections}
 </FilterEditorLayout>;
}
