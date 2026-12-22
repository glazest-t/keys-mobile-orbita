import {isDesktop} from '../desktop/surface';
import {resortDetails} from './resortCatalog.ts';
import {programTerm,hotelProfiles} from './sanatoriumSearch';
import {useLayoutEffect,useState} from 'react';
import {BottomSheet,MobileScroll,useKeyboard} from '../mobile';
import {Button,Icon} from '../ui';
import type {User} from '../state';
import {SavedTravelerList} from './BookingGuestContact';
import {availableBookingTravelers,selectResortTraveler} from './bookingGuestSelection';
import {type Draft,type Search,formatMoney} from './model';
import {validDateRange} from './search';
import {Calendar} from './SearchControls';
import {programPhoto,includesTreatment,treatment,setGuestProgram,resortPrograms,fitsGuest,programMeal,spaBasket,spaPrice,validProgram,nightText,duration,type Program,type SpaSeat} from './sanatorium';
import {VoucherFilters} from './VoucherFilters';
import {initialVoucherFilters,sharedServices,voucherList,voucherMeal,voucherServices,type VoucherFilter} from './voucherOptions';
import './sanatorium.css';

type Change=(patch:Partial<Draft>)=>void;
const picture=programPhoto;
const spaCardNote=(program:Program)=>includesTreatment(program)
 ?'Нужна санаторно-курортная карта'
 :'Санаторно-курортная карта не нужна';
function SpaCardHelp({program}:{program?:Program}){
 const [open,setOpen]=useState(false);
 const label=program?spaCardNote(program):'Как оформить санаторно-курортную карту';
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
     <span>{program.name} · {includesTreatment(program)?'карта нужна':'карта не нужна'}</span>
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
 const complete=rows.every(row=>row.program);
 const mixed=required.length>0&&required.length<rows.length;
 const cardNote=!complete?'Для путёвок с лечением нужна санаторно-курортная карта':
  !required.length?'Санаторно-курортная карта не нужна':
  mixed?'Санаторно-курортная карта нужна только гостям с лечением':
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
function ProgramFacts({program:p,hotelId}:{program:Program;hotelId:string}){
 const profiles=hotelProfiles(hotelId).filter(profile=>profile.ids.includes(p.id));
 return <div className="spa-info"><div className="spa-title"><img src={picture(p)} alt=""/><div><h2>{p.name}</h2><p>{treatment(p)} · {programTerm(p).toLowerCase()}</p></div></div>
 {!!profiles.length&&<p>{profiles.map(profile=>profile.name).join(' · ')}</p>}
 <h3>Особенности</h3>
 {p.restriction&&<strong>{p.restriction}</strong>}<p>{p.description}</p>
 <SpaCardHelp program={p}/>
 <h3>Включено в путёвку</h3>
 {[voucherMeal(hotelId,p),...voucherServices(hotelId,p)].map(text=><div key={text}><Icon name="check" size={18}/>{text}</div>)}
 <h3>Оплата и условия отмены</h3>
 <p>Нужна предоплата. {resortDetails(hotelId)?'В демобронировании при отмене после оплаты удерживается стоимость первых суток.':'После предоплаты при отмене удерживается стоимость первых суток.'}</p></div>;
}
export function ResortPrograms({draft:d}:{draft:Draft}){
 const [view,setView]=useState<Program>();
 const [expanded,setExpanded]=useState(false);
 const {rows,suggested}=spaBasket(d);
 const programs=resortPrograms(d.hotelId).filter(p=>!p.childOnly||rows.some(row=>fitsGuest(p,row.seat)));
 const preferred=new Set(suggested.map(p=>p.id));
 const ordered=[...suggested,...programs.filter(p=>!preferred.has(p.id))];
 const visible=expanded?ordered:ordered.slice(0,3);
 return <section className="hotel-section spa-programs">
  <div className="section-label">
   <h2>Программы санатория</h2>
   {ordered.length>3&&<button type="button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
    {expanded?'Свернуть':'Все · '+ordered.length}<Icon name="chevron-down" size={16} inheritColor/>
   </button>}
  </div>
  <div className="spa-list">{visible.map(p=><button type="button" key={p.id} aria-haspopup="dialog" onClick={()=>setView(p)}>
   <img alt="" src={picture(p)}/>
   <span><b>{p.name}</b>
    <small>{programTerm(p)} · {treatment(p).toLowerCase()}</small>
    {preferred.has(p.id)&&<small className="spa-match">По вашему запросу</small>}
   </span>
   <Icon name="chevron-right" size={18} inheritColor/>
  </button>)}</div>
  <BottomSheet title="О программе" open={!!view} onOpenChange={v=>!v&&setView(undefined)} snap={.78}>
   {view&&<div className="sheet-body">
    <ProgramFacts hotelId={d.hotelId} program={view}/>
    <Button onClick={()=>setView(undefined)}>Понятно</Button>
   </div>}
  </BottomSheet>
 </section>;
}
type GuestSelection={draft:Draft;active:string;activate:(key:string)=>void};
export function ProgramSeats({draft,active,activate}:GuestSelection){
 const {rows}=spaBasket(draft);
 return <div className="spa-seats" role="group" aria-label="Гости">{rows.map(row=>
   <button key={row.seat.key} aria-label={row.seat.label+' '+(row.program?.name||'Выбрать')} aria-pressed={active===row.seat.key} onClick={()=>activate(row.seat.key)}>
    <b>{isDesktop||rows.length<4?row.seat.label:row.seat.shortLabel}</b>
    {isDesktop&&row.program&&<strong>{formatMoney(row.price)}</strong>}<small>{row.program&&<Icon name="check" size={12} inheritColor/>}{row.program?.name||'Выбрать'}</small>
   </button>)}</div>;
}
export function ProgramTotal({draft:d,active,activate,onNext}:GuestSelection&{onNext:()=>void}){
 const [summary,setSummary]=useState(false);
 const {rows,count,complete,total}=spaBasket(d);
 const current=rows.find(row=>row.seat.key===active)??rows[0];
 const missing=rows.find(row=>!row.program&&row.seat.key!==current.seat.key);
 return <div className="booking-footer spa-program-footer">
  <button className="room-program-sum" onClick={()=>setSummary(true)} aria-haspopup="dialog">
   <span>{complete?'За всех гостей':'Выбрано '+count+' из '+rows.length}</span>
   <strong aria-live="polite">{count?formatMoney(total):'Ваши путёвки'}<Icon name="chevron-down" size={16} inheritColor/></strong>
  </button>
  <Button disabled={!current.program} onClick={missing?()=>activate(missing.seat.key):onNext}>
   {missing?'К следующему гостю':'Продолжить'}
  </Button>
  <BottomSheet title="Ваши путёвки" open={summary} onOpenChange={setSummary} snap={.72}><div className="sheet-body">
   <SpaSummary draft={d} onPick={key=>{activate(key);setSummary(false);}}/><Button onClick={()=>setSummary(false)}>Готово</Button></div></BottomSheet>
 </div>;
}
type RoomProgramsProps=Pick<GuestSelection,'draft'|'active'>&{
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
 const ready=!!dates.checkOut&&!issue&&validProgram(program,seat,n);
 const lost=ready?spaBasket(draft).rows.filter(r=>r.seat.key!==seat.key&&r.program&&!validProgram(r.program,r.seat,n)):[];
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
  <Button disabled={!ready} onClick={confirm}>{ready?'Выбрать за '+formatMoney(spaPrice(program,seat,n,draft.roomId)):
   !dates.checkOut?'Выберите дату выезда':issue?'Выберите другие даты':program.exact?'Выберите ровно '+nightText(program.min):'Выберите минимум '+nightText(program.min)}</Button>
 </div>;
}
export function RoomPrograms({draft:d,disabled,active,change,applyDates}:RoomProgramsProps){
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
 const showAll=expanded===listKey;
 const {available,later}=voucherList(d,seat,filters);
 const offers=[...available,...(showAll?later:later.slice(0,1))];
 function filter(value:VoucherFilter[]){
  setByGuest({...byGuest,[seat.key]:value});
  setExpanded('');
 }
 function select(p?:Program,all=false){
  change({spa:setGuestProgram(d,seat.key,p,all)});
  close();
 }
 return <MobileScroll className="booking-scroll" key={listKey}>
  <main className="booking-content room-programs" inert={disabled} aria-label={'Путёвки · '+seat.label}>
   {isDesktop&&<h2 className="desktop-voucher-guest" aria-live="polite">{seat.label}</h2>}
   <VoucherFilters draft={d} seat={seat} filters={filters} onChange={filter}/>
   {seat.child&&seat.adultRate&&<p className="room-program-hint">Для гостей 14–17 лет действует взрослый тариф. Программы 18+ скрыты.</p>}
   {program&&!available.includes(program)&&<div className="voucher-retained">
    <span>Выбрано вне фильтров · {program.name}</span>
    <button className="room-link" onClick={()=>select()}>Снять выбор</button>
   </div>}
   {offers.map(p=>{
    const selected=p.id===program?.id,valid=validProgram(p,seat,n);
    return <section className={'room-tariff room-program'+(selected?' selected':'')} key={p.id}>
     <div className="spa-program-title"><img src={picture(p)} alt=""/><div><h3>{p.name}</h3>
      <span>{treatment(p)}{valid&&' · '+programTerm(p).toLowerCase()}</span></div>
      {selected&&<span className="spa-program-chosen"><Icon name="check" size={14} inheritColor/>Выбрано</span>}
     </div>
     <div className="room-rate-conditions">
      <ul className="room-rate-rules">
       {suggested.includes(p)&&<li className="room-program-match"><Icon name="check" size={18} inheritColor/>По вашему запросу</li>}
       {valid?<><li><Icon name="cafe" size={18} inheritColor/>{voucherMeal(d.hotelId,p)}</li>
        <li><Icon name="wallet" size={18} inheritColor/>Нужна предоплата</li></>:
        <li className="voucher-duration"><Icon name="calendar" size={18} inheritColor/>{p.exact?'Ровно ':'Минимальный срок проживания — '}{nightText(p.min)}</li>}
       <li><SpaCardHelp program={p}/></li>
       {p.restriction&&<li><Icon name="info" size={18} inheritColor/>{p.restriction}</li>}
      </ul>
      <p className="voucher-feature">{p.description}</p>
      <button className="room-link" onClick={()=>setPanel({program:p,dates:false})} aria-label={(valid?'Услуги и условия отмены':'Подробнее')+' · '+p.name}>{valid?'Услуги и условия отмены':'Подробнее'}<Icon name="chevron-right" size={14} inheritColor/></button>
     </div>
     <div className="room-rate-price">
      {valid&&<div><strong>{formatMoney(spaPrice(p,seat,n,d.roomId))}</strong><small>за {nightText(n)} · 1 гость</small></div>}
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
   info&&<div className="sheet-body spa-sheet"><ProgramFacts hotelId={d.hotelId} program={info}/>
   <p>{seat.label} · {seat.place.toLowerCase()}</p>
   {validProgram(info,seat,n)?<>
    {program?.id===info.id?<Button variant="secondary" onClick={()=>select()}>Снять выбор</Button>:
     <Button onClick={()=>select(info)}>Выбрать за {formatMoney(spaPrice(info,seat,n,d.roomId))}</Button>}
    {rows.some(r=>r.seat.key!==seat.key&&r.program?.id!==info.id&&validProgram(info,r.seat,n))&&<Button variant="secondary" onClick={()=>select(info,true)}>Выбрать для {rows.every(r=>validProgram(info,r.seat,n))?'всех гостей':rows.filter(r=>validProgram(info,r.seat,n)).length+' гостей'}</Button>}
   </>:<Button onClick={()=>setPanel({program:info,dates:true})}>Изменить даты</Button>}</div>}
  </BottomSheet>
 </MobileScroll>;
}
export function SpaSummary({draft:d,onPick}:{draft:Draft;onPick?:(key:string)=>void}){
 const {rows}=spaBasket(d);
 const common=sharedServices(d.hotelId,rows.map(row=>row.program));
 return <section className="spa-summary">
 {rows.map(({seat,program,price},index)=>{
  const person=index?d.spa?.people[seat.key]:d.contact;
  const line=<>
   <span className="spa-guest-program">
    <small>{seat.label}{person?.name?' · '+person.name:''}</small>
    <b>{program?.name||'Выберите путёвку'}</b>
    <small>{program&&programMeal(program)+' · '+treatment(program).toLowerCase()}</small>
   </span>
   <span className="spa-guest-price">
    {program&&<strong>{formatMoney(price)}</strong>}
    {onPick&&<Icon name="edit" size={18}/>}
   </span>
  </>;
  return onPick?<button key={seat.key} onClick={()=>onPick(seat.key)}>{line}</button>:<div key={seat.key}>{line}</div>;
 })}
 {!!common.length&&<details className="spa-docs"><summary><Icon name="gift" size={20}/>Включено для каждого<Icon name="chevron-down" size={16}/></summary><p>{common.join(' · ')}</p></details>}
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
