import {sourceMealDescription,sourceServiceDescriptions} from './sourceVouchers';
import {resortCancellationLabel,resortFreeCancellation,sourceCancellationTerms} from './bookingCancellation';
import {usePrototypeCopy,usePrototypeText} from '../usePrototypeText';
import {selectPrototypeText} from '../prototypeText';
import {isDesktop} from '../desktop/surface';
import {resortDetails} from './resortCatalog.ts';
import {programTerm,hotelProfiles} from './sanatoriumSearch';
import {useId,useLayoutEffect,useRef,useState} from 'react';
import {BottomSheet,MobileScroll,useKeyboard} from '../mobile';
import {Button,Icon,StatusBadge} from '../ui';
import type {User} from '../state';
import {SavedTravelerList} from './BookingGuestContact';
import {availableBookingTravelers,selectResortTraveler} from './bookingGuestSelection';
import {type Draft,type Search} from './model';
import {validDateRange} from './search';
import {Calendar} from './SearchControls';
import {programKey,stayPrograms,sourceId,sourceCardOnly,programPhoto,includesTreatment,treatment,setGuestProgram,resortPrograms,fitsGuest,programMeal,spaBasket,spaPrice,validProgram,nightText,duration,type Program,type SpaSeat} from './sanatorium';
import {IncludedServices} from './IncludedServices';
import {VoucherFilters} from './VoucherFilters';
import {formatVoucherPrice,initialVoucherFilters,sharedServices,visibleFeatureCount,voucherList,voucherMeal,voucherServices,type VoucherFilter} from './voucherOptions';
import './sanatorium.css';

type Change=(patch:Partial<Draft>)=>void;
const picture=programPhoto;
function SpaCardHelp({program}:{program?:Program}){
 const [open,setOpen]=useState(false);
 const label=program?'Нужна санаторно-курортная карта':'Как оформить санаторно-курортную карту';
 return <>
  <button type="button" className="spa-card-help-link" aria-haspopup="dialog" aria-expanded={open}
   aria-label={program?label+' · '+program.name:label} onClick={()=>setOpen(true)}>
   {program&&<Icon name="document" size={18} inheritColor/>}
   <span>{label}</span><Icon name="info" size={16} inheritColor/>
  </button>
  <BottomSheet title="Санаторно-курортная карта" open={open} onOpenChange={setOpen} snap={.76}>
   <div className="sheet-body spa-card-help">
    {program&&<div className="spa-card-help-status">
     <Icon name="document" size={20} inheritColor/>
     <span>{program.name} · карта нужна</span>
    </div>}
    <section>
     <h3>Что это</h3>
     <p>Медицинский документ с диагнозами и результатами обследований. По нему врач санатория подбирает процедуры с учётом противопоказаний.</p>
    </section>
    <section>
     <h3>Где получить</h3>
     <p>Обратитесь в поликлинику по месту жительства. Взрослому нужно записаться к терапевту, ребёнку — к педиатру. Врач подскажет, какие обследования пройти.</p>
    </section>
    <section>
     <h3>Когда оформить</h3>
     <p>Лучше начать за 2–3 недели до заезда, чтобы успеть пройти обследования. Уточните в санатории сроки действия анализов и возьмите готовую карту с собой.</p>
    </section>
    <Button onClick={()=>setOpen(false)}>Понятно</Button>
   </div>
  </BottomSheet>
 </>;
}
type GuestRows=ReturnType<typeof spaBasket>['rows'];
function Documents({draft,rows}:{draft:Draft;rows:GuestRows}){
 const required=rows.filter(row=>row.needsSpaCard);
 if(!required.length)return null;
 const mixed=required.length<rows.length;
 const cardNote=mixed?'Санаторно-курортная карта нужна только гостям с лечением':
  rows.length===1?'Нужна санаторно-курортная карта':'Санаторно-курортная карта нужна каждому гостю';
 return <details className="spa-docs spa-arrival-docs">
  <summary>
   <Icon name="document" size={20}/>
   <span>Документы для заезда<small>{cardNote}</small></span>
   <Icon name="chevron-down" size={16}/>
  </summary>
  {mixed&&<div className="spa-card-guests">
   <h4>Кому нужна карта</h4>
   <ul>{required.map(({seat,program})=>{
    const person=seat.key==='adult-0'?draft.contact:draft.spa?.people[seat.key];
    return <li key={seat.key}>{person?.name&&person.name+' · '}{seat.label} — «{program?.name}»</li>;
   })}</ul>
  </div>}
  <SpaCardHelp/>
  {resortDetails(draft.hotelId)?<p>Возьмите документы, удостоверяющие личность каждого гостя.</p>:<>
   <p>Возьмите паспорт и медицинский полис при наличии.</p>
   {draft.search.childrenAges.length>0&&<p>Для ребёнка возьмите свидетельство о рождении, справки о прививках и контактах, результат анализа на энтеробиоз.</p>}
  </>}
  <p>Уточните список и сроки действия справок в санатории до поездки.</p>
 </details>;
}
function VoucherFeatures({program,onShowAll}:{program:Program;onShowAll?:()=>void}){
 const features=program.features??[];
 const group=useRef<HTMLDivElement>(null);
 const [visible,setVisible]=useState(features.length);
 const compact=!!onShowAll;
 useLayoutEffect(()=>{
  const container=group.current;
  if(!container||!compact||!features.length)return;
  const items=Array.from(container.children);
  const more=items.pop()!;
  const width=(element:Element)=>parseFloat(getComputedStyle(element).width);
  const measure=()=>setVisible(visibleFeatureCount(items.map(width),width(container),
   parseFloat(getComputedStyle(container).columnGap),width(more)));
  measure();
  const observer=new ResizeObserver(measure);
  observer.observe(container);
  items.forEach(item=>observer.observe(item));
  observer.observe(more);
  return ()=>observer.disconnect();
 },[compact,features]);
 if(!compact&&!features.length)return null;
 const hidden=features.length-visible;
 return <div ref={group} className={'voucher-features'+(compact?' voucher-features--compact':'')} role="group" aria-label={'Особенности · '+program.name}>
  {features.map((label,i)=>
   <StatusBadge key={label} className={compact&&i>=visible?'voucher-feature-hidden':''} tone="info" icon={null}>{label}</StatusBadge>)}
  {onShowAll&&features.length>0&&<button type="button" className={hidden>0?'':'voucher-feature-hidden'} aria-haspopup="dialog" onClick={onShowAll}
   aria-label={'Показать все особенности · '+program.name}>
   <StatusBadge tone="info" icon={null}>+{Math.max(1,hidden)}</StatusBadge>
  </button>}
 </div>;
}
function sourceDuration(p:Program){
 return (p.exact?'Срок проживания:\u00a0':'Минимальный срок проживания: ')+nightText(p.min).replace(' ','\u00a0');
}
function ProgramFacts({program:p,draft}:{program:Program;draft:Draft}){
 const {hotelId,search}=draft;
 const now=Date.now();
 const paid=!(p.childOnly&&p.childNight===0);
 const cancellation=resortCancellationLabel(hotelId,search.checkIn,now,p);
 const free=resortFreeCancellation(hotelId,search.checkIn,now,p);
 const withMeal=programMeal(p)!=='Без питания';
 if(p.source){
  const n=duration(search);
  const valid=p.exact?n===p.min:n>=p.min;
  return <div className="spa-info spa-source-info">
   <div className="spa-title"><img src={picture(p)} alt=""/><div><h2>{p.name}</h2>
    <p>{valid?p.source.treatment:sourceDuration(p)}</p></div></div>
   <h3>Особенности</h3>
   <VoucherFeatures program={p}/>
   <h3>Описание</h3>
   <p className="source-description">{p.description}</p>
   {valid&&<>
    {includesTreatment(p)&&<SpaCardHelp program={p}/>}
    <h3>Питание и услуги</h3>
    {withMeal?<details className="source-service source-meal">
     <summary><Icon name="cafe" size={18}/>{p.source.meal}<Icon name="chevron-down" size={16} inheritColor/></summary>
     <p className="source-description">{sourceMealDescription}</p>
    </details>:<div><Icon name="cafe" size={18}/>{p.source.meal}</div>}
    {p.source.services.map(service=><details className="source-service" key={service}>
     <summary>{service}<Icon name="chevron-down" size={16} inheritColor/></summary>
     <p className="source-description">{sourceServiceDescriptions[service]}</p>
    </details>)}
    <h3>Оплата и условия отмены</h3>
    <div><Icon name="wallet" size={18}/>{p.source.payment}</div>
    <details className="source-service">
     <summary>{p.source.paymentMethods[0]}<Icon name="chevron-down" size={16} inheritColor/></summary>
     {p.source.paymentMethods.slice(1).map(text=><p key={text}>{text}</p>)}
    </details>
    <div><Icon name="return" size={18}/>{cancellation}</div>
    <p>{sourceCancellationTerms(search.checkIn,p)}</p>
   </>}
  </div>;
 }
 const profiles=hotelProfiles(hotelId).filter(profile=>profile.ids.includes(programKey(p)));
 return <div className="spa-info"><div className="spa-title"><img src={picture(p)} alt=""/><div><h2>{p.name}</h2><p>{treatment(p)} · {programTerm(p).toLowerCase()}</p></div></div>
 {!!profiles.length&&<p>{profiles.map(profile=>profile.name).join(' · ')}</p>}
 <h3>Особенности</h3>
 <VoucherFeatures program={p}/>
 {p.restriction&&<strong>{p.restriction}</strong>}<p>{p.description}</p>
 {includesTreatment(p)&&<SpaCardHelp program={p}/>}
 <h3>Питание и услуги</h3>
 <div><Icon name="cafe" size={18}/>{voucherMeal(hotelId,p)}</div>
 {voucherServices(hotelId,p).map(text=><div key={text}><Icon name="check" size={18}/>{text}</div>)}
 <h3>Оплата и условия отмены</h3>
 <div><Icon name="wallet" size={18}/>{paid?'Нужна предоплата':'Без предоплаты'}</div>
 {paid&&<>
  <div><Icon name="return" size={18}/>{cancellation}</div>
  <p>{free?'После этого срока удерживается стоимость первых суток.':'При отмене удерживается стоимость первых суток.'}</p>
 </>}
 </div>;
}
export function ResortPrograms({draft:d}:{draft:Draft}){
 const [view,setView]=useState<Program>();
 const [expanded,setExpanded]=useState(false);
 const {rows,suggested}=spaBasket(d);
 const programs=resortPrograms(d.hotelId).filter(p=>!p.childOnly||rows.some(row=>fitsGuest(p,row.seat)));
 const preferred=new Set(suggested.map(programKey));
 const ordered=[...programs.filter(p=>preferred.has(p.id)),...programs.filter(p=>!preferred.has(p.id))];
 const collapsible=!isDesktop&&ordered.length>3;
 const visible=collapsible&&!expanded?ordered.slice(0,3):ordered;
 return <section className="hotel-section spa-programs">
  <div className="section-label">
   <h2>Программы санатория</h2>
   {collapsible&&<button type="button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
    {expanded?'Свернуть':'Все · '+ordered.length}<Icon name="chevron-down" size={16} inheritColor/>
   </button>}
  </div>
  <div className="spa-list">{visible.map(p=><button type="button" key={p.id} aria-haspopup="dialog" onClick={()=>setView(p)}>
   <img alt="" src={picture(p)}/>
   <span><b>{p.name}</b>
    <small>{programTerm(p)} · {p.source?.treatment??treatment(p).toLowerCase()}</small>
    {preferred.has(p.id)&&<small className="spa-match">По вашему запросу</small>}
   </span>
   <Icon name="chevron-right" size={18} inheritColor/>
  </button>)}</div>
  <BottomSheet title="О программе" open={!!view} onOpenChange={v=>!v&&setView(undefined)} snap={.78}>
   {view&&<div className="sheet-body">
    <ProgramFacts draft={d} program={view}/>
    <Button onClick={()=>setView(undefined)}>Понятно</Button>
   </div>}
  </BottomSheet>
 </section>;
}
type GuestSelection={draft:Draft;active:string;activate:(key:string)=>void};
export function ProgramSeats({draft,active,activate}:GuestSelection){
 const {rows}=spaBasket(draft);
 if(rows.length<2)return null;
 const showPrice=!isDesktop&&draft.hotelId===sourceId;
 return <div className="spa-seats" role="group" aria-label="Гости">{rows.map(row=>
   <button key={row.seat.key} aria-label={row.seat.label+' '+(row.program?.name||'Выбрать')+(showPrice&&row.program?' · '+formatVoucherPrice(row.price):'')} aria-pressed={active===row.seat.key} onClick={()=>activate(row.seat.key)}>
    <b>{isDesktop||rows.length<4?row.seat.label:row.seat.shortLabel}{isDesktop&&row.program&&<Icon name="check" size={12} inheritColor/>}</b>
    {isDesktop&&row.program&&<strong>{formatVoucherPrice(row.price)}</strong>}
    <small title={showPrice?row.program?.name:undefined}>{!isDesktop&&row.program&&<Icon name="check" size={12} inheritColor/>}
     {row.program?(showPrice?formatVoucherPrice(row.price):row.program.name):(isDesktop?'Путёвка не выбрана':'Выбрать')}</small>
   </button>)}</div>;
}
export function ProgramTotal({draft:d,active,activate,onNext}:GuestSelection&{onNext:()=>void}){
 const {rows,count,complete,total}=spaBasket(d);
 const current=rows.find(row=>row.seat.key===active)??rows[0];
 const missing=rows.find(row=>!row.program&&row.seat.key!==current.seat.key);
 const hintId=useId();
 const hint=usePrototypeCopy('','Выберите путёвку, чтобы продолжить');
 const showHint=isDesktop&&rows.length>1&&count===0&&!!hint;
 const summary=rows.length===1?(complete?'Итого':'Путёвка не выбрана')
  :complete?'За всех гостей':isDesktop?'За выбранные путёвки':'Выбрано '+count+' из '+rows.length;
 return <div className="booking-footer spa-program-footer">
  {(!isDesktop||count>0||showHint)&&<div className="room-program-sum" role="status">
   {showHint?<span className="voucher-choice-hint" id={hintId}>{hint}</span>:<span>{summary}</span>}
   {count>0&&<strong>{formatVoucherPrice(total)}</strong>}
  </div>}
  <Button disabled={!current.program} aria-describedby={showHint?hintId:undefined} onClick={missing?()=>activate(missing.seat.key):onNext}>
   {missing?'К следующему гостю':'Перейти к данным брони'}
   <Icon name="chevron-right" size={18} inheritColor/>
  </Button>
 </div>;
}
type RoomProgramsProps=GuestSelection&{
 disabled:boolean;change:Change;
 applyDates:(s:Search,pick:{key:string;id:string})=>string|undefined;
};
function VoucherDates({draft,seat,program,applyDates,close}:Pick<RoomProgramsProps,'draft'|'applyDates'>&{
 seat:SpaSeat;program:Program;close:()=>void;
}){
 const [dates,setDates]=useState(draft.search);
 const [error,setError]=useState('');
 const n=duration(dates);
 const issue=error||(dates.checkOut&&validDateRange(dates));
 const options=dates.checkOut&&!issue?stayPrograms({...draft,search:dates}):[];
 const next=options.find(p=>p.id===program.id&&validProgram(p,seat,n));
 const ready=!!next;
 const lost=ready?spaBasket(draft).rows.filter(r=>r.seat.key!==seat.key&&r.program&&!options.some(p=>p.id===r.program?.id&&validProgram(p,r.seat,n))):[];
 function confirm(){
  if(!ready)return;
  const message=applyDates(dates,{key:seat.key,id:program.id});
  if(message)setError(message);
  else close();
 }
 return <div className="sheet-body voucher-dates">
  <header><strong>{program.name} · {programTerm(program).toLowerCase()}</strong>
   <span>Даты изменятся для всех гостей</span></header>
  <Calendar value={dates} onChange={value=>{setDates(value);setError('');}}/>
  {issue&&<p role="alert" className="field-error">{issue}</p>}
  {lost.map(r=><p key={r.seat.key}>{r.seat.label} — на новые даты нужно будет заменить путёвку «{r.program!.name}».</p>)}
  <Button disabled={!ready} onClick={confirm}>{ready?'Выбрать за '+formatVoucherPrice(spaPrice(next,seat,n,draft.roomId)):
   !dates.checkOut?'Выберите дату выезда':issue?'Выберите другие даты':program.exact?'Выберите ровно '+nightText(program.min):'Выберите минимум '+nightText(program.min)}</Button>
 </div>;
}
export function RoomPrograms({draft:d,disabled,active,activate,change,applyDates}:RoomProgramsProps){
 const [panel,setPanel]=useState<{program:Program;dates:boolean}>();
 const info=panel?.program;
 const close=()=>setPanel(undefined);
 const {rows,suggested}=spaBasket(d);
 const {seat,program}=rows.find(r=>r.seat.key===active)??rows[0];
 const n=duration(d.search);
 const [byGuest,setByGuest]=useState<Record<string,VoucherFilter[]>>({});
 const [expanded,setExpanded]=useState('');
 const filters=byGuest[seat.key]??initialVoucherFilters(d);
 const listKey=[seat.key,n,program?.id,...filters].join('/');
 // The selected offer moves to the start of the list. Desktop scrolls the page itself.
 useLayoutEffect(()=>{
  if(isDesktop)window.scrollTo(0,0);
 },[listKey,d.search.checkIn]);
 const detailPrice=info&&validProgram(info,seat,n)?formatVoucherPrice(spaPrice(info,seat,n,d.roomId)):undefined;
 const detailSelected=info?.id===program?.id;
 const showAll=expanded===listKey;
 const {available,later}=voucherList(d,seat,filters);
 const copy=usePrototypeText();
 const now=Date.now();
 const detailsLabel=selectPrototypeText(copy,'Подробнее о путёвке','Все услуги и условия');
 const offers=[...available,...(showAll?later:later.slice(0,1))];
 function filter(value:VoucherFilter[]){
  setByGuest({...byGuest,[seat.key]:value});
  setExpanded('');
 }
 function select(p?:Program){
  const spa=setGuestProgram(d,seat.key,p);
  change(sourceCardOnly({hotelId:d.hotelId,spa})?{spa,paymentOption:'card'}:{spa});
  close();
 }
 return <MobileScroll className="booking-scroll" key={isDesktop?undefined:listKey}>
  <main className="booking-content room-programs" inert={disabled} aria-label={'Путёвки · '+seat.label}>
   {isDesktop&&rows.length>1&&<div className="desktop-voucher-guests" role="group" aria-label="Для кого выбираем путёвку">
    {rows.map(row=><button type="button" key={row.seat.key} aria-pressed={seat.key===row.seat.key}
     onClick={()=>activate(row.seat.key)}>
     {row.seat.label}{row.program&&<span className="desktop-guest-done" aria-label="Путёвка выбрана"><Icon name="check" size={14} inheritColor/></span>}
    </button>)}
   </div>}
   <VoucherFilters draft={d} seat={seat} filters={filters} onChange={filter}/>
   {seat.child&&seat.adultRate&&<p className="room-program-hint">Для гостей 14–17 лет действует взрослый тариф. Программы 18+ скрыты.</p>}
   {offers.map(p=>{
    const selected=p.id===program?.id,valid=validProgram(p,seat,n);
    const price=valid?spaPrice(p,seat,n,d.roomId):0;
    const services=voucherServices(d.hotelId,p);
    const discount=p.offer&&valid?(seat.adultRate?p.offer.discount:p.offer.childDiscount):0;
    const showDetails=()=>setPanel({program:p,dates:false});
    const subtitle=p.source?(valid?p.source.treatment:sourceDuration(p)):[treatment(p),valid&&programTerm(p).toLowerCase(),p.restriction?.toLowerCase()].filter(Boolean).join(' · ');
    return <section className={'room-tariff room-program'+(selected?' selected':'')} key={p.id}>
     {isDesktop&&<div className="desktop-program-photo"><img src={picture(p)} alt=""/></div>}
     <div className="spa-program-title">
      {!isDesktop&&<img src={picture(p)} alt=""/>}
      <div>
       {selected&&<span className="spa-program-chosen"><Icon name="check" size={14} inheritColor/>Выбрано</span>}
       <h3>{p.name}</h3>
       <span className="spa-program-meta">{subtitle}</span>
      </div>
     </div>
     <div className="room-rate-conditions">
      <VoucherFeatures program={p} onShowAll={showDetails}/>
      <ul className="room-rate-rules">
       {suggested.some(item=>item.id===p.id)&&<li className="room-program-match"><Icon name="check" size={18} inheritColor/>По вашему запросу</li>}
       {!valid&&!p.source&&<li className="voucher-duration"><Icon name="calendar" size={18} inheritColor/>{p.exact?'Ровно ':'Минимальный срок проживания — '}{nightText(p.min)}</li>}
       {(valid||!p.source)&&<li><Icon name="cafe" size={18} inheritColor/><span>{voucherMeal(d.hotelId,p)}</span></li>}
       {valid&&<>
        {price>0&&<li><Icon name="return" size={18} inheritColor/><span>{!p.source&&resortFreeCancellation(d.hotelId,d.search.checkIn,now,p)?'Бесплатная отмена':resortCancellationLabel(d.hotelId,d.search.checkIn,now,p)}</span></li>}
        <li><Icon name="card" size={18} inheritColor/><span>{p.source?.payment??(price>0?'Нужна предоплата':'Без предоплаты')}</span></li>
       </>}
       {(valid||!p.source)&&!!services.length&&<li>
        <button type="button" className="voucher-gifts" aria-haspopup="dialog" onClick={showDetails}>
         <Icon name="gift" size={18} inheritColor/><span>{services.join(', ')}</span>
        </button>
       </li>}
       {(valid||!p.source)&&includesTreatment(p)&&<li><SpaCardHelp program={p}/></li>}
      </ul>
      <button className="room-link" aria-haspopup="dialog" onClick={showDetails} aria-label={detailsLabel+' · '+p.name}>{detailsLabel}<Icon name="chevron-right" size={14} inheritColor/></button>
     </div>
     <div className="room-rate-price">
      {valid&&<div><strong>{formatVoucherPrice(price)}</strong><small>{discount>0&&<b>−{discount}%</b>}<span>за {nightText(n)} · 1 гость</span></small></div>}
      <button type="button" aria-label={(selected?'Снять выбор · ':valid?'Выбрать ':'Изменить даты для ')+p.name+' · '+seat.label}
       onClick={()=>selected?select():valid?select(p):setPanel({program:p,dates:true})}>{selected?'Снять выбор':valid?'Выбрать':'Изменить даты'}</button>
     </div>
    </section>;
   })}
   {later.length>1&&<Button variant="secondary" aria-expanded={showAll} onClick={()=>setExpanded(showAll?'':listKey)}>{showAll?'Свернуть':'Показать ещё'}</Button>}
   {!offers.length&&<><p className="room-program-hint">Для этого гостя нет подходящих путёвок.</p>
    <Button variant="secondary" onClick={()=>filter([])}>Сбросить фильтры</Button></>}
  </main>
  <BottomSheet title={panel?.dates?'Изменить даты':'О путёвке'} open={!!panel} onOpenChange={v=>!v&&close()} snap={.88}>
   {panel?.dates?<VoucherDates draft={d} seat={seat} program={panel.program} applyDates={applyDates} close={close}/>:
   info&&<div className="sheet-body spa-sheet">
    <ProgramFacts draft={d} program={info}/>
    <div className="voucher-sheet-actions">
     {detailPrice?<>
      <div className="voucher-sheet-price"><strong>{detailPrice}</strong><small>за {nightText(n)}</small></div>
      <Button variant={detailSelected?'secondary':'primary'} onClick={()=>select(detailSelected?undefined:info)}>
       {detailSelected?'Снять выбор':'Выбрать'}
      </Button>
     </>:<Button onClick={()=>setPanel({program:info,dates:true})}>Изменить даты</Button>}
    </div>
   </div>}
  </BottomSheet>
 </MobileScroll>;
}
export function SpaSummary({draft:d,rows=spaBasket(d).rows,programInTitle=false,onPick}:{
 draft:Draft;rows?:GuestRows;programInTitle?:boolean;onPick?:(key:string)=>void;
}){
 const common=sharedServices(d.hotelId,rows.map(row=>row.program));
 return <section className={d.hotelId===sourceId&&!isDesktop?'spa-summary spa-summary--source':'spa-summary'}>
 {rows.map(({seat,program,price},index)=>{
  const person=index?d.spa?.people[seat.key]:d.contact;
  const guest=seat.label+(person?.name?' · '+person.name:'');
  const guestTitle=<>{guest}{onPick&&!isDesktop&&<Icon name="edit" size={16}/>}</>;
  const line=<>
   <span className="spa-guest-program">
    {programInTitle?<b>{guestTitle}</b>:<>
     <small>{guestTitle}</small>
     <b>{program?.name||'Выберите путёвку'}</b>
    </>}
    <small>{program&&voucherMeal(d.hotelId,program)+' · '+(program.source?.treatment??treatment(program).toLowerCase())}</small>
   </span>
   <span className="spa-guest-price">
    {program&&<strong>{formatVoucherPrice(price)}</strong>}
    {onPick&&isDesktop&&<Icon name="edit" size={18}/>}
   </span>
  </>;
  return onPick?<button key={seat.key} onClick={()=>onPick(seat.key)}>{line}</button>:<div key={seat.key}>{line}</div>;
 })}
 {!!common.length&&<IncludedServices label="Включено для каждого" services={common}/>}
 <Documents draft={d} rows={rows}/></section>;
}
export function ResortContactPicker({draft,user,change}:{draft:Draft;user:User;change:Change}){
 const [open,setOpen]=useState(false);
 const keyboard=useKeyboard();
 const saved=availableBookingTravelers(draft,user,'contact');
 if(!saved.length)return null;
 return <>
  <button type="button" className="room-link" aria-label="Выбрать основного гостя из профиля" aria-haspopup="dialog"
   aria-expanded={open} onClick={()=>{keyboard.hide();setOpen(true);}}>
   <Icon name="guests" size={18} inheritColor/>Из профиля
  </button>
  <BottomSheet title="Гость из профиля" open={open} onOpenChange={setOpen} snap={.72}>
   <div className="sheet-body">
    <SavedTravelerList travelers={saved} onSelect={person=>{
     change(selectResortTraveler(draft,user,0,person));
     setOpen(false);
    }}/>
    <Button variant="secondary" onClick={()=>setOpen(false)}>Вернуться к данным</Button>
   </div>
  </BottomSheet>
 </>;
}
