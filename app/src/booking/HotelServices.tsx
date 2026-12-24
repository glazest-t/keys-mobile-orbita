import {stayServicePhotos} from './servicePhotos';
import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import {tripEditorialText} from '../../../prototype/domain/tripEditorialText.mjs';
import {useNovember} from '../usePrototypeVariant';
import {buffetOrders,buffetPeriod} from './BreakfastStayOrder';
import {ServiceSheet as BottomSheet} from './ServiceSheet';
import {ServiceHotelPaymentNote} from './ServiceHotelPaymentNote';
import {ServiceDetailIntro} from './ServiceDetailIntro';
import {isDesktop} from '../desktop/surface';
import {ServiceChoices} from './ServiceChoicesSheet';
import {EarlyArrival} from './EarlyArrival';
import {showTimeService} from './stayTimeServices';
import {ServiceStatus} from './ServiceStatus';
import {addServicesForHotelPayment} from './servicePayment';
import {useState,type Dispatch,type SetStateAction} from 'react';
import {Carousel,useKeyboard} from '../mobile';
import {Button,Icon} from '../ui';
import {formatMoney,type Booking,type Commerce} from './model';
import {requestStatus,settingsFor,availableBreakfastDates} from './serviceRequests';
import {serviceTitle} from './serviceSettlement';
import {catalogService,catalogServiceDays,catalogServiceTimes,filterHotelServices,requestCatalogService,serviceCategories,type CatalogServiceId} from './hotelServiceCatalog';
import './hotel-services.css';
import './trip-services.css';

type Props={booking:Booking;commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;onOrder:(id:string,payNow?:boolean)=>void;onBreakfast:(mode:'buffet'|'room')=>void;onToast:(message:string)=>void};
const shortDate=(date:string)=>new Date(date+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
export function HotelServices(props:Props){
 const november=useNovember(),{booking:b,onOrder}=props,[category,setCategory]=useState('Популярное'),[ordersView,setOrdersView]=useState(false),[history,setHistory]=useState(false),[selected,setSelected]=useState<CatalogServiceId|null>(null),keyboard=useKeyboard();
 const requests=b.serviceRequests||[],archived=(r:typeof requests[number])=>['cancelled','completed','declined'].includes(requestStatus(b,r)),buffet=november?buffetOrders(b).filter(r=>!archived(r)):[],orders=requests.filter(r=>archived(r)===history).filter(r=>history||!buffet.some(v=>v.id===r.id)||r.id===buffet[0]?.id).slice().reverse();
 const existingOrder=(id:string)=>requests.find(r=>(id==='early'?r.kind==='early':r.serviceId===id)&&!['cancelled','declined','completed'].includes(requestStatus(b,r)));
 const breakfastAction=(id:string)=>{const mode=id==='breakfast'?'room':'buffet',booked=requests.some(r=>r.kind==='breakfast'&&(r.mode||'buffet')===mode&&!['cancelled','declined'].includes(requestStatus(b,r))),available=availableBreakfastDates(b,{mode,date:'',time:'08:00',persons:1,comment:''});return !available.length?'Подробнее':booked?(november&&mode==='buffet'?'Добавить на оставшиеся дни':'На другой день'):'Заказать';};
 const rows=filterHotelServices(category,'').map(s=>s.id==='breakfast'?{...s,amountMinor:settingsFor(b).roomBreakfastMinor}:s.id==='breakfast-buffet'?{...s,amountMinor:settingsFor(b).breakfastMinor}:s).filter(s=>s.id!=='breakfast'||settingsFor(b).roomBreakfast).filter(s=>s.id!=='early'&&s.id!=='late'||showTimeService(b,s.id==='early'?'arrival':'departure'));
 const openService=(id:CatalogServiceId)=>{keyboard.hide();if(id==='breakfast'||id==='breakfast-buffet')props.onBreakfast(id==='breakfast'?'room':'buffet');else {const order=existingOrder(id);if(order)onOrder(order.id);else setSelected(id);}};
 const activeCount=requests.filter(r=>!archived(r)).length-Math.max(0,buffet.length-1);
 const isFeatured=(s:typeof rows[number])=>s.id==='breakfast-buffet'||s.id==='breakfast'||s.id==='spa';
 const serviceCard=(item:typeof rows[number],featured=false)=>{const added=item.id==='breakfast'||item.id==='breakfast-buffet'?requests.some(r=>r.kind==='breakfast'&&(r.mode||'buffet')===(item.id==='breakfast'?'room':'buffet')&&!archived(r)):!!existingOrder(item.id);return <button key={item.id} className={'hotel-service-row service-catalog-card'+(featured?' is-featured':'')} onClick={()=>openService(item.id)}>
 {featured?<div className="service-catalog-photo"><img src={import.meta.env.BASE_URL+stayServicePhotos[item.id]} alt=""/>{added&&<span className="service-added-badge"><Icon name="check" size={14} inheritColor/>Добавлено</span>}</div>:<img className="service-thumbnail" src={import.meta.env.BASE_URL+stayServicePhotos[item.id]} alt=""/>}
 <span className="service-catalog-copy"><strong>{item.title}</strong><small>{item.description}</small></span>
 <span className="hotel-service-action"><b>{item.id==='food'?'По меню':item.id==='other'?'По запросу':item.amountMinor?`${['late','breakfast','breakfast-buffet'].includes(item.id)?tripEditorialText("ПР-111", 'от ', 'От '):''}${formatMoney(item.amountMinor)}`:'Бесплатно'}</b><span>{b.stay?.status==='checked_out'?'Подробнее':item.id==='breakfast'||item.id==='breakfast-buffet'?breakfastAction(item.id):added?'Подробнее':'Выбрать'}<Icon name="chevron-right" size={14} inheritColor/></span></span>
 </button>};
 const featured=rows.filter(isFeatured),compact=rows.filter(s=>!isFeatured(s));
 return <>
 <div className={isDesktop?"service-catalog-layout":"service-catalog-layout mobile-service-catalog"}>
 {!isDesktop&&<div className="mobile-service-sections breakfast-segments" role="group" aria-label="Каталог и заказы"><button className={!ordersView?"selected":""} aria-pressed={!ordersView} onClick={()=>setOrdersView(false)}>{tripEditorialText("ПР-112", "Каталог", "Все услуги")}</button><button className={ordersView?"selected":""} aria-pressed={ordersView} onClick={()=>{keyboard.hide();setOrdersView(true);}}>Мои заказы · {activeCount}</button></div>}<aside className="service-catalog-nav"><nav aria-label="Разделы услуг">{serviceCategories.map((c,i)=><button key={c} aria-current={!ordersView&&category===c?'page':undefined} onClick={()=>{keyboard.hide();setCategory(c);setOrdersView(false);}}><Icon name={['menu','restaurant','room','spa','transfer'][i]} size={20} inheritColor/>{c==='Популярное'?(isDesktop?'Все услуги':'Все'):c==='Номер'?'Для номера':c==='Еда'?'Еда и напитки':c}</button>)}<button className="service-my-orders" aria-current={ordersView?'page':undefined} onClick={()=>setOrdersView(true)}><Icon name="calendar" size={20} inheritColor/>Мои заказы<span>{activeCount}</span></button></nav></aside>
 <section className="service-catalog-main">{ordersView?<>
 <div className="service-catalog-toolbar"><h2>Мои заказы</h2><div className="service-orders-tabs" role="group" aria-label="Статус заказов">{[false,true].map(v=><button key={String(v)} aria-pressed={history===v} onClick={()=>setHistory(v)}>{v?'История':`Активные · ${activeCount}`}</button>)}</div></div>
 <div className="service-catalog-orders">{orders.length?orders.map(r=><button className="hotel-service-order" key={r.id} onClick={()=>onOrder(r.id)}><span><strong>{serviceTitle(r)}</strong><small>{buffet.some(v=>v.id===r.id)?`На всё проживание · ${buffetPeriod(buffet)}`:shortDate(r.date)}{r.kind==='breakfast'&&(r.mode||'buffet')==='buffet'?' · 07:00–11:00':` · ${r.time}`}</small></span><ServiceStatus booking={b} request={r}/><Icon name="chevron-right" size={18} inheritColor/></button>):<div className="hotel-service-empty"><Icon outline name="calendar" size={32}/><h3>{history?tripEditorialText("ПР-113", 'История пока пуста', "Пока нет заказанных услуг"):'Вы ещё ничего не заказали'}</h3><p>{history?tripEditorialText("ПР-114", 'Здесь останутся завершённые и отменённые услуги.', "Здесь появятся завершённые и отменённые заказы"):tripEditorialText("ПР-115", 'Выберите завтрак, отдых или всё необходимое для номера.', "Заказывайте еду, спа и всё необходимое для вашего комфорта")}</p><Button variant="secondary" onClick={()=>setOrdersView(false)}>{tripEditorialText("ПР-116", "К услугам", "Выбрать услугу")}</Button></div>}</div>
 </>:<><div className="service-catalog-toolbar service-catalog-heading"><div><h2>{category==='Популярное'?tripEditorialText("ПР-117", 'Сделайте поездку комфортнее', "Сделайте проживание комфортнее"):category==='Номер'?tripEditorialText("ПР-118", 'Всё для вашего номера', "Всё для вашего комфорта"):category==='Еда'?'Еда и напитки':category}</h2></div></div>
 {!!featured.length&&<div className="service-catalog-featured" key={category}>{featured.map(s=>serviceCard(s,true))}</div>}
 {!!compact.length&&<section className="service-catalog-more">{!!featured.length&&<h3>{tripEditorialText("ПР-119", "Ещё для вашей поездки", "Ещё идеи для отдыха")}</h3>}<div className="service-catalog-grid">{compact.map(s=>serviceCard(s))}</div></section>}
 {!rows.length&&<div className="hotel-service-empty"><Icon outline name="menu" size={32}/><h3>Пока нет услуг в этой категории</h3><p>{tripEditorialText("ПР-120", "Выберите другую категорию.", "Выберите другую категорию")}</p><Button variant="secondary" onClick={()=>{setCategory('Популярное');}}>Все услуги</Button></div>}
 </>}</section></div>
 {selected==='food'||selected==='towels'||selected==='cleaning'||selected==='pillow'||selected==='other'?<ServiceChoices key={selected} {...props} kind={selected} onClose={()=>setSelected(null)}/>:selected==='early'||selected==='late'?<EarlyArrival {...props} kind={selected==='early'?'arrival':'departure'} open onClose={()=>setSelected(null)} onAdded={()=>{setSelected(null);props.onToast('Услуга добавлена');}} onOrder={id=>{setSelected(null);onOrder(id);}}/>:<CatalogServiceSheet key={selected||'none'} {...props} id={selected} onClose={()=>setSelected(null)}/>}</>;
}
function CatalogServiceSheet({id,onClose,...props}:Props&{id:CatalogServiceId|null;onClose:()=>void}){
 const b=props.booking,item=id?catalogService(id):undefined,days=id?catalogServiceDays(b,id):[],[date,setDate]=useState(days[0]||''),[time,setTime]=useState(id?catalogServiceTimes(b,id,days[0]||'')[0]||'':''),[comment,setComment]=useState(''),[error,setError]=useState(''),keyboard=useKeyboard();
 if(!item)return null;
 const times=catalogServiceTimes(b,item.id,date),active=b.operation.status==='confirmed'&&b.stay?.status!=='checked_out',amount=item.id==='late'&&time==='18:00'?600000:item.amountMinor;
 const submit=()=>{keyboard.hide();try{const requestId=crypto.randomUUID();const next=requestCatalogService(props.commerce,b.owner,b.id,item.id,date,time,comment,requestId);props.setCommerce(addServicesForHotelPayment(next,b.owner,b.id,[requestId]));onClose();props.onToast(novemberEditorialText("Т-1187", 'Услуга добавлена', "Добавили услугу"));}catch(e){setError((e as Error).message);}};
 return <BottomSheet open={!!id} onOpenChange={v=>{if(!v)onClose();}} title={item.title} snap={.85}><div className="sheet-body catalog-service-detail"><ServiceDetailIntro kind={item.id}/>{active?<><span className="catalog-label">Дата</span><Carousel ariaLabel="Дата услуги" contentClassName="catalog-options">{days.map(d=><button className={'filter-chip '+(date===d?'selected':'')} aria-pressed={date===d} key={d} onClick={()=>{setDate(d);setTime(catalogServiceTimes(b,item.id,d)[0]||'');setError('');}}>{shortDate(d)}</button>)}</Carousel><span className="catalog-label">{item.id==='late'?'Выезд до':'Время'}</span><Carousel ariaLabel="Время услуги" contentClassName="catalog-options">{times.map(t=><button className={'filter-chip '+(time===t?'selected':'')} aria-pressed={time===t} key={t} onClick={()=>{setTime(t);setError('');}}>{t}</button>)}</Carousel>{!days.length&&<p>{tripEditorialText("ПР-121", "Нет доступного времени в этой поездке.", "На ваши даты нет доступного времени для заказа")}</p>}{error&&<p className="field-error" role="alert">{error}</p>}<ServiceHotelPaymentNote booking={b} amount={amount}/><div className="catalog-order-footer"><div><span>Стоимость</span><strong>{amount?formatMoney(amount):'Бесплатно'}</strong></div><Button disabled={!date||!time||!times.includes(time)} onClick={submit}>Заказать</Button></div></>:<Button dismissOnly onClick={onClose}>Готово</Button>}</div></BottomSheet>;
}
