import {editorialText} from '../../../prototype/domain/editorialText.mjs';
import {BookingSteps} from './BookingSteps';
import {amendmentNavigationEvent} from './amendmentNavigation';
import {useEffect,useId,useLayoutEffect,useRef,useState,type Dispatch,type SetStateAction,type ReactNode} from 'react';
import {BottomSheet,MobileScroll,KeyboardTextarea,useKeyboard} from '../mobile';
import {Button,Field,Icon,Switch} from '../ui';
import {isDesktop} from '../desktop/surface';
import {amendmentAddOns,amendmentServiceOptions,amendmentInput,AmendmentRoomUnavailableError,previewAmendment,setAmendmentServiceCount,type AmendmentInput,type AmendmentPreview} from './amendment';
import {bookingAddOnDetails,bookingServiceIncludedInRate,bookingServiceLabel,bookingServiceQuantity,maxServiceQuantity,type BookingService} from './bookingAddOns';
import {prioritizeBookingServices} from './bookingServiceOrder';
import {useNovember} from '../usePrototypeVariant';
import {usePrototypeCopy} from '../usePrototypeText';
import {roundToRubles} from './formatMoney';
import {catalog,dateLabel,formatMoney,guestLabel,nights,contactErrors,additionalGuestError,cancellationLabel,type Booking,type Commerce} from './model';
import {Calendar,Counter} from './SearchControls';
import {guestPatch,WISH_LIMIT} from './bookingParty';
import {rateTitle} from './roomOffers';
import {mealLabel} from './searchFacets';
import {isBookingTimeService,type StayTimeKind} from './bookingTimes';
import {amendmentTimeOptions,amendmentTotals,bookedTime,timeKinds} from './amendmentTimes';
import {formatTripDay} from './trip';
import {bookingNumber} from './bookingNumber';
import './amendment-editor.css';

type Panel='times'|'dates'|'room'|'guests'|'wishes'|'services';
type Props={booking:Booking;commerce:Commerce;form:AmendmentInput;setForm:Dispatch<SetStateAction<AmendmentInput>>;preview:AmendmentPreview|null;calculationError:string;error:string;busy:boolean;changed:boolean;save:()=>Promise<boolean>;onBack:()=>void};
const titles:Record<Panel,string>={times:'Время заезда и выезда',dates:'Даты проживания',room:'Номер и тариф',guests:'Данные гостей',wishes:'Пожелания к проживанию',services:'Услуги в брони'};
const equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const roomLabel=(i:AmendmentInput)=>catalog.rooms.find(r=>r.id===i.roomId)?.title||'';
const tariffLabel=(i:AmendmentInput)=>{const r=catalog.rates.find(r=>r.id===i.rateId);return r?rateTitle(r):'';};
const peopleLabel=(i:AmendmentInput)=>[i.contact,...(i.guests||[])].filter(Boolean).map(g=>`${g!.name} ${g!.surname}`.trim()).filter(Boolean).join(', ');
const extras=(i:AmendmentInput)=>i.services.filter(id=>!isBookingTimeService(id));
const editorScroll=(root:HTMLElement|null)=>isDesktop?document.scrollingElement:root?.closest('.mobile-scroll');
const servicesLabel=(i:AmendmentInput)=>extras(i).map(id=>bookingServiceLabel(id,i.serviceQuantities)).join('\n')||'Нет добавленных услуг';
type ServiceProps={booking:Booking;form:AmendmentInput;onChange:(next:AmendmentInput)=>void};
function AmendmentService({booking,form,onChange,service}:ServiceProps&{service:BookingService}){
 const {id,unitPriceMinor}=service,details=bookingAddOnDetails(id);
 const title=details?.title||service.title;
 const caption=details?.kind==='breakfast'?'Для всех гостей на весь срок':details?.caption;
 const unit=details?.quantityUnit;
 // The switch and counter only control additions to the confirmed booking.
 const booked=booking.draft.services.includes(id)?booking.draft.serviceQuantities?.[id]??1:0;
 const selected=form.services.includes(id)?form.serviceQuantities?.[id]??1:0;
 const added=selected-booked;
 const change=(count:number)=>onChange(setAmendmentServiceCount(form,id,booked+count));
 const guests=form.search.adults+form.search.childrenAges.length;
 const unitPrice=formatMoney(unitPriceMinor);
 const price=unit
  ? added>1?`${unitPrice} × ${added} = ${formatMoney(unitPriceMinor*added)}`:`${unitPrice} ${unit}`
  : formatMoney(bookingServiceQuantity(id,guests,nights(form.search))*unitPriceMinor);
 const showCounter=!!unit&&added>0;
 const card=useRef<HTMLDivElement>(null),wasExpanded=useRef(showCounter);
 useLayoutEffect(()=>{
  if(showCounter&&!wasExpanded.current)card.current?.scrollIntoView({block:'nearest'});
  wasExpanded.current=showCounter;
 },[showCounter]);
 return <div ref={card} className="amend-service">
  <Switch checked={added>0} onChange={on=>change(on?1:0)} disabled={booked>=maxServiceQuantity}>
   {details&&<img className="service-thumbnail" src={import.meta.env.BASE_URL+details.image} alt=""/>}
   <span className="amend-service-description"><strong>{title}</strong><small>{caption}</small>{booked>0&&<small>Уже в брони — {booked}</small>}</span>
   <span className="amend-service-price">{price}</span>
  </Switch>
  {showCounter&&<Counter label={booked?'Добавить ещё':'Количество'} controlLabel={title}
   min={1} max={maxServiceQuantity-booked} value={added} onChange={change}/>}
 </div>;
}
function AmendmentServices({booking,form,onChange}:ServiceProps){
 const november=useNovember(),{draft}=booking;
 const {available,locked}=amendmentServiceOptions(booking,form.rateId,form.search);
 const booked=catalog.services.filter(service=>!service.stayTime&&draft.services.includes(service.id));
 const fixed=booked.filter(service=>!bookingAddOnDetails(service.id)?.quantityUnit);
 const repeatable=booked.filter(service=>bookingAddOnDetails(service.id)?.quantityUnit);
 const {preferred,other}=prioritizeBookingServices([...repeatable,...available],november?undefined:draft.travelPlanThemes);
 const options=[...preferred,...other];
 return <div className="amend-services">
  {options.map(service=><AmendmentService key={service.id} service={service} booking={booking} form={form} onChange={onChange}/>)}
  {!options.length&&<p className="amend-muted">Больше нет доступных услуг для этой брони</p>}
  {locked.map(({id,title,unavailableReason})=>
   <button key={id} type="button" disabled className="amend-service-locked">
    <span><strong>{bookingAddOnDetails(id)?.title||title}</strong><small>{unavailableReason}</small></span>
    <Icon name="lock" size={20} inheritColor/>
   </button>
  )}
  {fixed.length>0&&<div className="amend-booked"><h3>Уже в брони</h3>{fixed.map(service=>
   <p key={service.id}><Icon name="check" size={18}/>{bookingAddOnDetails(service.id)?.title||service.title}</p>
  )}</div>}
 </div>;
}
function TimeChoices({booking,form,kind,select}:{booking:Booking;form:AmendmentInput;kind:StayTimeKind;select:(time:string)=>void}){
 const group=useId(),arrival=kind==='arrival',original=bookedTime(booking,kind);
 const date=arrival?form.search.checkIn:form.search.checkOut;
 const selected=form.stayTimes?.[kind]??original;
 const options=amendmentTimeOptions(booking,form.search,kind);
 const editable=options.some(o=>o.time!==original);
 const choice=options.find(o=>o.time===selected);
 const payment=choice?.source==='booking'?'В стоимости брони':choice?.source==='hotel'?
  (arrival?'Оплата при заселении':'Оплата при выезде'):'Без доплаты';
 return <section className="amend-card amend-time-group" aria-labelledby={group}>
  <header>
   <Icon name={arrival?'check-in':'check-out'} size={22} outline/>
   <h2 id={group}>{arrival?'Заезд':'Выезд'}</h2>
   <time dateTime={date}>{formatTripDay(date)}</time>
  </header>
  {editable&&<div className="amend-hours" role="radiogroup" aria-labelledby={group}>
   {options.map(o=><label key={o.time}>
    <input type="radio" name={group} checked={selected===o.time} onChange={()=>select(o.time)}
     aria-label={(arrival?'С ':'До ')+o.time+(o.source==='hotel'?', плюс '+formatMoney(o.amountMinor):o.source==='booking'?', в стоимости брони':', без доплаты')}/>
    <span>{o.time}</span>
    {o.source==='hotel'&&<small>+{formatMoney(o.amountMinor)}</small>}
   </label>)}
  </div>}
  <p className="amend-time-caption" aria-live="polite">
   <strong>{arrival?'Заезд с ':'Выезд до '}{selected}</strong>
   <span>{!editable?'Время закреплено':choice?payment:'Выберите доступное время'}</span>
  </p>
 </section>;
}
function TimeCharges({preview}:{preview:AmendmentPreview}){
 return <>{preview.timeCharges.map(({kind,amountMinor,paid})=>{
  const arrival=kind==='arrival',name=arrival?'Ранний заезд':'Поздний выезд';
  const payment=paid?'оплачено':arrival?'при заселении':'при выезде';
  return <DetailLine key={kind} label={amountMinor?name+' · '+payment:name}>{amountMinor?formatMoney(amountMinor):'Отменён'}</DetailLine>;
 })}</>;
}
function PanelSettlement({preview,showZero=false}:{preview:AmendmentPreview;showZero?:boolean}){
 return <>
  {(showZero||preview.refund>0||preview.extraPaid>0)&&<DetailLine label={preview.refund?'К возврату':'Доплата сейчас'}>{formatMoney(preview.refund||preview.extraPaid)}</DetailLine>}
  {preview.dueAtHotel>0&&<DetailLine label={editorialText("РШ-131", "К оплате в отеле", "К оплате на месте")}>{formatMoney(preview.dueAtHotel)}</DetailLine>}
  <TimeCharges preview={preview}/>
 </>;
}
function UnavailableDatesNotice(){
 const title=usePrototypeCopy('Номер недоступен на выбранные даты','На эти даты номер недоступен');
 return <div className="amend-dates-unavailable" role="alert">
  <div><strong>{title}</strong><small>Измените дату заезда или выезда</small></div>
  <img src="/brand/illustrations/special-offers/near-dates.png" alt="" width={64} height={64} draggable={false}/>
 </div>;
}
function DatePanelPrice({booking,preview}:{booking:Booking;preview:AmendmentPreview|null}){
 const previous=preview?.previousTotalMinor??amendmentTotals(booking,booking.quote.orderTotalMinor,[]).previousTotalMinor;
 return <div className="amend-local-price" aria-live="polite" aria-atomic="true">
  <div className="amend-date-comparison">
   <DetailLine label="Было">{formatMoney(previous)}</DetailLine>
   <DetailLine label="Стало">{preview?formatMoney(preview.totalMinor):'—'}</DetailLine>
  </div>
  {preview&&<PanelSettlement preview={preview}/>}
 </div>;
}
function PanelPrice({preview}:{preview:AmendmentPreview}){
 const {previousTotalMinor,totalMinor}=preview;
 return <div className="amend-local-price" aria-live="polite">
  <DetailLine label="Стоимость брони">{previousTotalMinor!==totalMinor&&formatMoney(previousTotalMinor)+' → '}{formatMoney(totalMinor)}</DetailLine>
  <PanelSettlement preview={preview} showZero/>
 </div>;
}
function DetailLine({label,children,accent=false}:{label:string;children:ReactNode;accent?:boolean}){return <div className={'amend-money-line'+(accent?' amend-money-total':'')}><span>{label}</span><strong>{children}</strong></div>;}
function PriceSummary({booking:b,preview:p,changed,settled=false}:{booking:Booking;preview:AmendmentPreview|null;changed:boolean;settled?:boolean}){
 const showLodging=p&&roundToRubles(p.totalMinor)!==roundToRubles(p.quote.lodgingMinor);
 const compact=changed&&!settled&&!showLodging&&!p?.dueAtHotel;
 const paymentLabel=p?.extraPaid?(settled?'Доплачено':'Доплатить сейчас')
  :p?.refund?(settled?editorialText("РШ-128", "Оформлен возврат", "Возврат оформлен"):'Вернём после подтверждения')
  :'Доплата сейчас';
 const settlementLabel=usePrototypeCopy(paymentLabel,compact?(p?.refund?'К возврату':'К доплате'):paymentLabel);
 return <section className="amend-price"><h2>{changed?'Стоимость после изменений':'Стоимость брони'}</h2>
 {changed&&<DetailLine label="Было">{formatMoney(p?.previousTotalMinor??b.quote.orderTotalMinor)}</DetailLine>}
 <DetailLine label={changed?'Стало':'Стоимость'} accent>{p?formatMoney(p.totalMinor):'Нужен перерасчёт'}</DetailLine>
 {p&&<>
 {showLodging&&<DetailLine label="Проживание">{formatMoney(p.quote.lodgingMinor)}</DetailLine>}
 {p.quote.serviceTotalMinor>0&&<DetailLine label="Услуги">{formatMoney(p.quote.serviceTotalMinor)}</DetailLine>}{p.quote.applied.pointsMinor>0&&<DetailLine label={editorialText("РШ-125", "Учтены списанные баллы", "Списанные баллы учтены")}>−{formatMoney(p.quote.applied.pointsMinor)}</DetailLine>}
 <div className="amend-settlement"><DetailLine label={settlementLabel} accent>{formatMoney(p.extraPaid||p.refund)}</DetailLine>{p.dueAtHotel>0&&<DetailLine label={editorialText("РШ-131", "К оплате в отеле", "К оплате на месте")}>{formatMoney(p.dueAtHotel)}</DetailLine>}<TimeCharges preview={p}/>{p.hotelReturn+p.keysReturn>0&&<p>{p.hotelReturn>0&&editorialText("РШ-132", `В программу отеля вернётся ${p.hotelReturn.toLocaleString('ru-RU')} баллов. `, `В программу отеля вернётся ${p.hotelReturn.toLocaleString('ru-RU')} баллов${p.keysReturn>0?'. ':''}`)}{p.keysReturn>0&&editorialText("РШ-132", `На счёт Ключей — ${p.keysReturn.toLocaleString('ru-RU')} баллов.`, `На счёт Ключей вернётся ${p.keysReturn.toLocaleString('ru-RU')} баллов`)}</p>}</div>
 {p.refund>0&&<p className="amend-muted">{editorialText("РШ-133", "Возврат — на исходный способ оплаты.", "Возврат — на исходный способ оплаты")}</p>}</>}
 </section>;
}
function ReviewChanges({before,after}:{before:AmendmentInput;after:AmendmentInput}){
 const rows=[['Даты',dateLabel(before.search),dateLabel(after.search)],['Время заезда',before.stayTimes?.arrival,after.stayTimes?.arrival],['Время выезда',before.stayTimes?.departure,after.stayTimes?.departure],['Номер',roomLabel(before),roomLabel(after)],['Тариф',tariffLabel(before),tariffLabel(after)],['Гости',peopleLabel(before),peopleLabel(after)],['Телефон',before.contact?.phone,after.contact?.phone],['Почта',before.contact?.email,after.contact?.email],['Услуги',servicesLabel(before),servicesLabel(after)],['Пожелания',before.wishes||'Не указаны',after.wishes||'Не указаны']].filter(([,old,next])=>old!==next);
 return <section className="amend-card amend-diff"><h2>Что изменится</h2>{rows.map(([label,old,next])=><div className="amend-diff-row" key={label}><h3>{label}</h3><div><span>Было</span><p>{old}</p></div><div><span>Станет</span><p>{next}</p></div></div>)}</section>;
}
export function AmendmentEditor(p:Props){
 const original=useRef(p.booking).current,b=original,before=amendmentInput(b),keyboard=useKeyboard();
 const [step,setStep]=useState<'edit'|'review'|'success'>('edit'),[panel,setPanel]=useState<Panel|null>(null),[local,setLocal]=useState<AmendmentInput>(p.form),[panelError,setPanelError]=useState(''),[leaving,setLeaving]=useState<'page'|'panel'|null>(null),[saved,setSaved]=useState<AmendmentPreview|null>(null);
 const dirty=p.changed&&step!=='success',panelDirty=!!panel&&!equal(local,p.form),hotel=catalog.hotels.find(h=>h.id===b.draft.hotelId)!,current=p.form;
 const editingTimes=panel==='times';
 const contentRef=useRef<HTMLDivElement>(null),pendingNavigation=useRef<null|(()=>void)>(null);
 useEffect(()=>{if(!dirty&&!panelDirty&&!p.busy)return;const guard=(e:Event)=>{e.preventDefault();if(p.busy)return;pendingNavigation.current=(e as CustomEvent<{proceed:()=>void}>).detail.proceed;setLeaving('page');};window.addEventListener(amendmentNavigationEvent,guard);return()=>window.removeEventListener(amendmentNavigationEvent,guard);},[dirty,panelDirty,p.busy]);
 useEffect(()=>{if(!dirty&&!panelDirty)return;const guard=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard);},[dirty,panelDirty]);
 const returnScroll=useRef<number|null>(null);
 useLayoutEffect(()=>{
  const root=contentRef.current,scroll=editorScroll(root);
  const returning=!editingTimes&&returnScroll.current!==null;
  if(scroll)scroll.scrollTop=editingTimes?0:returnScroll.current??0;
  root?.querySelector<HTMLElement>(returning?'.amend-time-entry button':'h1')?.focus({preventScroll:true});
  if(returning)returnScroll.current=null;
 },[step,editingTimes]);
 function open(which:Panel){
  if(which==='times')returnScroll.current=editorScroll(contentRef.current)?.scrollTop??0;
  keyboard.hide();setLocal(structuredClone(current));setPanelError('');setPanel(which);
 }
 function cancelLeave(){pendingNavigation.current=null;setLeaving(null);}
 function closePanel(){keyboard.hide();if(panelDirty)setLeaving('panel');else setPanel(null);}
 function back(){pendingNavigation.current=null;keyboard.hide();if(step==='review'){setStep('edit');return;}if(dirty)setLeaving('page');else p.onBack();}
 let localPreview:AmendmentPreview|null=null,localError='',datesUnavailable=false;
 if(panel&&['dates','room','services','times'].includes(panel)&&local.search.checkOut){
  try{localPreview=previewAmendment(p.commerce,b.owner,b.id,local);}
  catch(e){
   if(panel==='dates'&&e instanceof AmendmentRoomUnavailableError)datesUnavailable=true;
   else localError=(e as Error).message;
  }
 }
 const panelBodyRef=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  if(datesUnavailable)panelBodyRef.current?.querySelector('.range-end')?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 },[datesUnavailable]);
 function apply(){
  if(panel==='dates'&&!localPreview)return;
  let error='';
  if(panel==='guests')error=Object.values(contactErrors(local.contact!))[0]||additionalGuestError({...b.draft,...guestPatch(local.guests||[])});
  if(error){setPanelError(error);return;}
  keyboard.hide();p.setForm(local);setPanel(null);setPanelError('');
 }
 const forRate=(roomId:string,rateId:string)=>({...local,roomId,rateId,services:local.services.filter(id=>b.draft.services.includes(id)||!bookingServiceIncludedInRate(id,rateId))});
 const canAddServices=amendmentAddOns(b,current.rateId,current.search).some(service=>!current.services.includes(service.id));
 const changes=(which:Panel)=>which==='times'?!equal(before.stayTimes,current.stayTimes):which==='dates'?!equal(before.search,current.search):which==='room'?before.roomId!==current.roomId||before.rateId!==current.rateId:which==='guests'?!equal([before.contact,before.guests],[current.contact,current.guests]):which==='services'?!equal(extras(before),extras(current))||!equal(before.serviceQuantities,current.serviceQuantities):before.wishes!==current.wishes;
 const tile=(which:Panel,icon:string,detail:ReactNode,extra?:ReactNode)=> <button className="amend-option" onClick={()=>open(which)}><span className="icon-tile"><Icon name={icon} size={24}/></span><span className="amend-option-copy"><strong>{titles[which]}{changes(which)&&<span className="amend-edited">Изменено</span>}</strong>{detail&&<span className={which==='services'?'amend-service-list':undefined}>{detail}</span>}{extra}</span><Icon name="edit" size={18}/></button>;
 async function confirm(){const expected=p.preview;if(await p.save()){setSaved(expected);setStep('success');}}
 return <div className="amend-page"><MobileScroll className="page-scroll amend-scroll"><div ref={contentRef} className="amend-content">
 <header className="amend-header"><button className="k-icon-button" aria-label="Назад" disabled={p.busy} onClick={editingTimes?closePanel:back}><Icon name="back" size={20}/></button><div><h1 tabIndex={-1}>{editingTimes?titles.times:step==='success'?'Бронь изменена':'Изменение брони'}</h1><p>№ {bookingNumber(b)}</p></div></header>
 {editingTimes?<div className="amend-layout amend-times-page">
  <div className="amend-main">
   {timeKinds.map(kind=><TimeChoices key={kind} booking={b} form={local} kind={kind}
    select={time=>setLocal(v=>({...v,stayTimes:{...v.stayTimes!,[kind]:time}}))}/>)}
   {localError&&<p role="alert" className="amend-error">{localError}</p>}
  </div>
  <aside className="amend-aside">
   <PriceSummary booking={b} preview={localPreview} changed={!equal(before,local)}/>
   <div className="amend-desktop-action">
    <Button disabled={!localPreview||!panelDirty} onClick={apply}>Применить к черновику</Button>
   </div>
  </aside>
 </div>:step==='success'?<div className="amend-success"><span className="amend-success-icon"><Icon name="check" size={32}/></span><h2>Новые условия сохранены</h2><p>{hotel.name}</p><p>{dateLabel(current.search)} · {guestLabel(current.search)}</p><p>{roomLabel(current)}</p>{!equal(before.stayTimes,current.stayTimes)&&<p>Заезд с {current.stayTimes?.arrival} · выезд до {current.stayTimes?.departure}</p>}{changes('services')&&extras(current).length>0&&<p className="amend-service-list">{servicesLabel(current)}</p>}{saved&&<PriceSummary booking={b} preview={saved} changed settled/>}<Button onClick={p.onBack}>{editorialText("РШ-147", "К деталям брони", "Детали брони")}</Button></div>:<>
 <BookingSteps step={step==='edit'?1:2} title={step==='edit'?'Изменения':'Подтверждение'} heading="h2"/>
 <div className="amend-layout"><div className="amend-main" inert={p.busy}>
 {step==='edit'?<><p className="amend-notice"><Icon name="info" size={20}/>{editorialText("РШ-150", "До подтверждения действуют прежние условия брони.", "До подтверждения действуют прежние условия брони")}</p>
 <section className="amend-card amend-options">{tile('dates','calendar',dateLabel(current.search))}</section>
 <section className="amend-card amend-options amend-time-entry">{tile('times','time',<>Заезд с {current.stayTimes?.arrival} · Выезд до {current.stayTimes?.departure}</>)}</section>
 <section className="amend-card amend-options">{tile('room','room',roomLabel(current),<small>{tariffLabel(current)}</small>)}{tile('guests','guests',peopleLabel(current)||'Укажите данные гостей')}{tile('wishes','edit',current.wishes||'Можно оставить комментарий для отеля')}</section>
 <section className="amend-card amend-options">{tile('services','room-service',extras(current).length?servicesLabel(current):null,canAddServices&&<small className="amend-add-services">Добавить услуги</small>)}</section>
 </>:<><p className="amend-notice"><Icon name="info" size={20}/>{editorialText("РШ-154", "Проверьте новые параметры и расчёт перед подтверждением.", "Проверьте новые параметры и расчёт перед подтверждением")}</p><ReviewChanges before={before} after={current}/><section className="amend-card"><h2>Условия после изменения</h2><p>{editorialText("РШ-156", `Бесплатная отмена до ${cancellationLabel(current.search)}.`, `Бесплатная отмена до ${cancellationLabel(current.search)}`)}</p><p className="amend-muted">{editorialText("РШ-157", "Позже — стоимость одной ночи. Способ оплаты сохраняется.", "Позже — стоимость одной ночи. Способ оплаты сохраняется")}</p>{p.preview?.extraPaid? <p>При подтверждении доплата составит <strong>{formatMoney(p.preview.extraPaid)}</strong>.</p>:<p>{editorialText("РШ-159", "Сейчас ничего доплачивать не нужно.", "Сейчас ничего доплачивать не нужно")}</p>}</section></>}
 {p.calculationError&&<div role="alert" className="amend-error"><strong>Не удалось пересчитать бронь</strong><p>{p.calculationError}</p><p>{editorialText("РШ-162", "Выберите другие даты или доступный номер.", "Выберите другие даты или доступный номер")}</p></div>}
 {p.error&&<div role="alert" className="amend-error">{p.error}</div>}
 </div><aside className="amend-aside"><PriceSummary booking={b} preview={p.preview} changed={dirty}/><div className="amend-desktop-action"><Button busy={p.busy} disabled={!p.preview||!dirty} onClick={()=>step==='edit'?setStep('review'):void confirm()}>{step==='edit'?'Проверить изменения':'Подтвердить изменения'}</Button>{step==='edit'&&dirty&&<button className="amend-text-button" onClick={()=>{pendingNavigation.current=null;setLeaving('page');}}>Выйти без изменений</button>}</div></aside></div>
 </>}
 </div></MobileScroll>
 {editingTimes?<footer className="amend-mobile-action">
  <div aria-live="polite"><small>Стоимость брони</small><strong>{localPreview?formatMoney(localPreview.totalMinor):'—'}</strong></div>
  <Button disabled={!localPreview||!panelDirty} onClick={apply}>Применить</Button>
 </footer>:step!=='success'&&<footer className="amend-mobile-action"><div><small>{p.preview?.extraPaid?'Доплата сейчас':p.preview?.refund?'К возврату':'Стоимость'}</small><strong>{p.preview?formatMoney(p.preview.extraPaid||p.preview.refund||p.preview.totalMinor):'—'}</strong></div><Button busy={p.busy} disabled={!p.preview||!dirty} onClick={()=>step==='edit'?setStep('review'):void confirm()}>{step==='edit'?'Проверить':'Подтвердить'}</Button></footer>}
 <BottomSheet open={!!panel&&!editingTimes} onOpenChange={on=>{if(!on)closePanel();}} title={panel?titles[panel]:''} snap={.9}><div className={'amend-panel amend-panel-'+panel}>{!isDesktop&&<button className="amend-panel-close k-icon-button" aria-label="Закрыть" onClick={closePanel}><Icon name="close" size={20}/></button>}
 {datesUnavailable&&<UnavailableDatesNotice/>}
 <div className="amend-panel-body" ref={panelBodyRef}>
 {panel==='dates'&&<Calendar value={local.search} onChange={search=>setLocal(v=>({...v,search}))} visibleMonths={isDesktop?2:1}/>}
 {panel==='room'&&<><p className="amend-muted">{editorialText("РШ-170", `${dateLabel(local.search)} · ${guestLabel(local.search)}. Цены за всё проживание.`, `${dateLabel(local.search)} · ${guestLabel(local.search)}. Цены за всё проживание`)}</p><div className="amend-room-list">{catalog.rooms.filter(r=>r.hotelId===b.draft.hotelId).map(room=>{const offers=catalog.rates.filter(r=>r.roomId===room.id).flatMap(rate=>{try{return [{rate,preview:previewAmendment(p.commerce,b.owner,b.id,forRate(room.id,rate.id))}];}catch{return [];}});return offers.length?<section key={room.id} className="amend-room"><h3>{room.title}</h3>{offers.map(({rate,preview})=><button className={'amend-rate '+(local.rateId===rate.id?'selected':'')} key={rate.id} aria-pressed={local.rateId===rate.id} onClick={()=>setLocal(forRate(room.id,rate.id))}><span><strong>{rateTitle(rate)}</strong><small>{mealLabel(rate.mealPlan)}{b.draft.rateId===rate.id?' · Текущий тариф':''}</small></span><span><strong>{formatMoney(preview.totalMinor)}</strong><small>{local.rateId===rate.id?'Выбрано':'Выбрать'}</small></span></button>)}</section>:null;})}</div>{!catalog.rates.some(rate=>{try{previewAmendment(p.commerce,b.owner,b.id,forRate(rate.roomId,rate.id));return rate.id!==b.draft.rateId;}catch{return false;}})&&<p className="amend-notice">{editorialText("РШ-174", "Других доступных тарифов на эти даты нет. Попробуйте изменить даты.", "Других доступных тарифов на эти даты нет. Попробуйте изменить даты")}</p>}</>}
 {panel==='guests'&&<><div className="amend-notice"><div><strong>{guestLabel(b.draft.search)}</strong><p>{editorialText("РШ-175", "Количество гостей сохраняется. Для изменения состава свяжитесь с отелем.", "Количество гостей сохраняется. Для изменения состава свяжитесь со стойкой регистрации")}</p></div></div><h3>Основной гость и контакт</h3><div className="amend-fields">{(['name','surname','phone','email'] as const).map((key,i)=><Field key={key} label={['Имя','Фамилия','Телефон','Электронная почта'][i]} error={panelError?contactErrors(local.contact!)[key]:undefined} type={key==='email'?'email':key==='phone'?'tel':'text'} value={local.contact?.[key]||''} onChange={e=>setLocal(v=>({...v,contact:{...v.contact!,[key]:e.target.value}}))}/>)}</div>{Array.from({length:Math.max(0,b.draft.search.adults+b.draft.search.childrenAges.length-1)},(_,index)=><section key={index}><h3>Гость {index+2}</h3><p className="amend-muted">Имя и фамилия — если известны</p><div className="amend-fields">{(['name','surname'] as const).map(key=><Field key={key} label={key==='name'?'Имя':'Фамилия'} value={local.guests?.[index]?.[key]||''} onChange={e=>setLocal(v=>{const guests=Array.from({length:index+1},(_,j)=>v.guests?.[j]||{name:'',surname:''});return {...v,guests:[...guests.map((g,j)=>j===index?{...g,[key]:e.target.value}:g),...(v.guests||[]).slice(index+1)]};})}/>)}</div></section>)}</>}
 {panel==='wishes'&&<><label className="amend-comment">{editorialText("РШ-182", "Комментарий для отеля", "Пожелания по проживанию")}<KeyboardTextarea rows={5} maxLength={WISH_LIMIT} value={local.wishes||''} onBlur={()=>keyboard.hide()} onChange={e=>setLocal(v=>({...v,wishes:e.target.value}))}/></label><p className="amend-muted">{editorialText(local.wishes?.length?"РШ-183":"РШ-184", "Отель учтёт пожелания при наличии возможности.", "Пожелания будут учтены по возможности.")} {local.wishes?.length||0}/{WISH_LIMIT}</p></>}
 {panel==='services'&&<AmendmentServices booking={b} form={local} onChange={setLocal}/>}
 {localError&&<p role="alert" className="field-error">{localError}</p>}
 {panelError&&<p role="alert" className="field-error">{panelError}</p>}
 </div><div className="amend-panel-actions">
  {panel==='dates'?<DatePanelPrice booking={b} preview={localPreview}/>:localPreview&&(panel==='services'||!equal(local,current))&&<PanelPrice preview={localPreview}/>}
  {!datesUnavailable&&<p className="amend-muted">{editorialText("РШ-188", "Бронь изменится только после общего подтверждения.", "Бронь изменится только после общего подтверждения")}</p>}
  <Button disabled={panel==='dates'&&!localPreview||panel==='services'&&(!localPreview||!panelDirty)} onClick={apply}>Применить к черновику</Button>
 </div>
 </div></BottomSheet>
 <BottomSheet open={!!leaving} onOpenChange={on=>{if(!on)cancelLeave();}} title="Выйти без изменений?" snap={.42}><div className="amend-panel"><p>{leaving==='panel'&&editingTimes?'Выбранное время заезда и выезда не сохранится. Остальные изменения останутся в черновике.':leaving==='panel'?editorialText("РШ-191", "Настройки в этом окне не будут применены. Действующая бронь останется прежней.", "Настройки в этом окне не будут применены. Действующая бронь останется прежней"):editorialText("РШ-192", "Несохранённые изменения будут потеряны. Действующая бронь останется прежней.", "Несохранённые изменения будут потеряны. Действующая бронь останется прежней")}</p>
  <div className="amend-leave-actions">
   <Button onClick={cancelLeave}><span>Продолжить редактирование</span></Button>
   <Button variant="secondary" onClick={()=>{const target=leaving;setLeaving(null);if(target==='panel')setPanel(null);else if(pendingNavigation.current){const proceed=pendingNavigation.current;pendingNavigation.current=null;proceed();}else p.onBack();}}><span>Выйти без изменений</span></Button>
  </div>
 </div></BottomSheet>
 </div>;
}
