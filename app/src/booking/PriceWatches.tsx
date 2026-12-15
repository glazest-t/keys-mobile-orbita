import {DialogActions} from '../dialogActions';
import {isDesktop} from '../desktop/surface';
import {useState,type Dispatch,type SetStateAction} from 'react';
import {BottomSheet,Carousel,useKeyboard} from '../mobile';
import {Button,Empty,Icon,Switch} from '../ui';
import {PriceWatchEditor} from './HotelSheets';
import {priceWatchEntries,removePriceWatch,setWatchActive} from './priceWatch';
import {catalog,formatMoney,type Commerce} from './model';
import {HotelStarsBadge} from './HotelStarsBadge';
import {hotelVisual} from './presentation';
import './details.css';
import './price-watches.css';
import '../filter-tabs.css';

export function PriceWatches({initialEditKey,previewChange=null,onExitPreview,commerce,setCommerce,owner,onOpen,onSearch}:{initialEditKey?:string;previewChange?:'down'|'up'|'compare'|null;onExitPreview?:()=>void;commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;owner:string;onOpen:(key:string)=>void;onSearch:()=>void}){
 const entries=priceWatchEntries(commerce,owner);
 const initialEntry=entries.find(entry=>entry.key===initialEditKey);
 const [tab,setTab]=useState<'active'|'paused'>(initialEntry?.watch.active===false?'paused':'active');
 const [selected,setSelected]=useState(initialEntry?.key||'');
 const [sheet,setSheet]=useState<'edit'|'delete'|''>(initialEntry?'edit':'');
 const [error,setError]=useState('');
 const keyboard=useKeyboard(),entry=entries.find(e=>e.key===selected),active=entries.filter(e=>e.watch.active),paused=entries.filter(e=>!e.watch.active),shown=tab==='active'?active:paused;
 const close=()=>{keyboard.hide();setSheet('');setError('');};
 const open=(key:string,next:'edit'|'delete')=>{onExitPreview?.();keyboard.hide();setSelected(key);setSheet(next);setError('');};
 return <div className="price-watches">{!isDesktop&&<h1>Следим за ценами</h1>}
 {entries.length>0&&<Carousel className="watch-mode" contentClassName="filter-tabs" ariaLabel="Состояние отслеживания">{(['active','paused'] as const).map(t=><button key={t} aria-pressed={tab===t} className={'filter-chip '+(tab===t?'selected':'')} onClick={()=>{setTab(t);setError('');}}>{t==='active'?'Активные':'На паузе'} · {t==='active'?active.length:paused.length}</button>)}</Carousel>}
 {error&&!sheet&&<p className="field-error" role="alert">{error}</p>}
 {shown.map((e,index)=>{const h=catalog.hotels.find(h=>h.id===e.draft.hotelId)!,room=catalog.rooms.find(r=>r.id===e.draft.roomId)!,original=previewChange?e.currentMinor??e.watch.priceMinor:e.watch.priceMinor,delta=previewChange==='up'||(previewChange==='compare'&&(index%2===1||shown.length===1))?550000:-550000,current=e.currentMinor!==null&&previewChange&&e.currentMinor+delta>0?e.currentMinor+delta:e.currentMinor,changed=current!==null&&current!==original;return <article className="watch-card" key={e.key}>
  <div className="watch-card-heading"><button className="watch-hotel k-surface-action" disabled={!!e.unavailable} onClick={()=>{onExitPreview?.();onOpen(e.key);}}><img src={hotelVisual(h.id).photos[0]} alt=""/><span><strong>{h.name}</strong><HotelStarsBadge stars={hotelVisual(h.id).stars}/><small>{room.title}</small></span></button><button type="button" className="watch-remove k-icon-button" aria-label={`Удалить наблюдение: ${h.name}`} onClick={()=>open(e.key,'delete')}><Icon name="trash" size={18} inheritColor/></button></div>
  <div className="watch-card-footer"><button className="watch-card-price k-surface-action" aria-label={`Изменить условие: ${h.name}`} title="Настроить отслеживание цены" onClick={()=>open(e.key,'edit')}>
   {changed&&<span className="watch-price-history"><del aria-label="Прежняя цена">{formatMoney(original)}</del><span className={'watch-price-delta '+(current!<original?'down':'up')} aria-label={`Цена ${current!<original?'снизилась':'выросла'} на ${formatMoney(Math.abs(current!-original))}`}>{current!<original?'↓':'↑'} {formatMoney(Math.abs(current!-original))}</span></span>}
   <strong className={changed&&current!<original?'decreased':''} aria-label={changed?'Новая цена':'Цена проживания'}>{current===null?'Недоступно':formatMoney(current)}</strong>
  </button><div className="watch-toggle"><Switch checked={e.watch.active} disabled={!e.watch.active&&!!e.unavailable} onChange={value=>{try{setCommerce(setWatchActive(commerce,owner,e.key,value));setError('');}catch(err){setError((err as Error).message);}}}><span className="watch-toggle-label">Отслеживание · {h.name}</span></Switch></div></div>
 </article>;})}
 {!shown.length&&<Empty icon="bell" title={!entries.length?'Пока не следим за ценами':tab==='active'?'Нет активных наблюдений':'Нет наблюдений на паузе'} action={!entries.length?<Button onClick={onSearch}>Найти</Button>:<Button variant="secondary" onClick={()=>setTab(tab==='active'?'paused':'active')}>{tab==='active'?'Посмотреть на паузе':'Посмотреть активные'}</Button>}>{!entries.length?'Выберите «Следить за ценой» на странице отеля.':tab==='active'?'Возобновите отслеживание, когда будете готовы.':'Приостановленные наблюдения останутся здесь.'}</Empty>}
 <BottomSheet open={!!sheet&&!!entry} onOpenChange={value=>{if(!value)close();}} title={sheet==='delete'?'Удалить наблюдение?':'Следить за ценой'} snap={sheet==='delete'?.42:.82}>
 <div className="sheet-body">{entry&&sheet==='edit'?<PriceWatchEditor key={entry.key} commerce={commerce} setCommerce={setCommerce} owner={owner} draft={entry.draft} onClose={close}/>:entry&&sheet==='delete'?<><p>Отслеживание цены на {catalog.hotels.find(h=>h.id===entry.draft.hotelId)?.name} будет удалено.</p><DialogActions><Button variant="danger" onClick={()=>{setCommerce(removePriceWatch(commerce,owner,entry.key));close();}}>Удалить</Button><Button variant="secondary" onClick={close}>Оставить</Button></DialogActions></>:null}</div>
 </BottomSheet></div>;
}
