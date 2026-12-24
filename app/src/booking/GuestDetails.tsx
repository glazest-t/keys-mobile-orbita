import {useNovember} from '../usePrototypeVariant';
import {usePrototypeCopy,usePrototypeText} from '../usePrototypeText';
import {selectPrototypeText} from '../prototypeText';
import {DialogActions,useDesktopDialog} from '../dialogActions';
import type {User} from '../state';
import {GuestProgramLabel,SavedTravelerList,SaveGuestCheckbox} from './BookingGuestContact';
import {availableBookingTravelers,type BookingCompanion} from './bookingGuestSelection';
import {useId,useState} from 'react';
import {KeyboardTextarea,useKeyboard} from '../mobile';
import {Button,Field,Icon} from '../ui';
import {additionalGuestError,type Draft} from './model';
import {bookingGuests,guestCapacity,stayWishOptions,updateGuest,updateResortGuest,wishSummary,WISH_LIMIT} from './bookingParty';
import {spaBasket} from './sanatorium';
import './guestDetails.css';

export function GuestActions({draft,onEdit}:{draft:Draft;onEdit:(index:number)=>void}){
 const guests=bookingGuests(draft);
 const edition=usePrototypeText();
 if(draft.spa)return <>{spaBasket(draft).rows.slice(1).map(({seat,program},index)=>{
  const person=draft.spa?.people[seat.key];
  const name=[person?.name,person?.surname].filter(Boolean).join(' ');
  const action=selectPrototypeText(edition,index?'Добавить ещё гостя':'Добавить второго гостя',seat.addLabel);
  return <button type="button" key={seat.key} className="booking-add-guest resort-guest-action" aria-haspopup="dialog" onClick={()=>onEdit(index)}>
   <span className="resort-guest-title">
    <Icon name={name?'edit':'plus'} size={18} inheritColor/>
    <span>{name||action}</span>
    {(name||edition==='standard')&&<span className="resort-guest-kind">{selectPrototypeText(edition,seat.label,seat.guestTitle)}</span>}
   </span>
   {program&&<GuestProgramLabel name={program.name}/>}
   {name&&(!person?.name?.trim()||!person?.surname?.trim())&&<small>Данные не заполнены</small>}
  </button>;
 })}</>;
 const next=guests.length;
 return <>
  {guests.map((guest,index)=>{
   const name=[guest.name,guest.surname].filter(Boolean).join(' ');
   return <button key={index} className="booking-add-guest" onClick={()=>onEdit(index)}>
    <Icon name="edit" size={18} inheritColor/>{name||`Гость ${index+2}`}
    {(!guest.name.trim()||!guest.surname.trim())&&<small>Данные не заполнены</small>}
   </button>;
  })}
  {next<guestCapacity(draft.search)&&<button className="booking-add-guest" onClick={()=>onEdit(next)}>
   <Icon name="plus" size={18} inheritColor/>{next?'Добавить ещё гостя':'Добавить второго гостя'}
  </button>}
 </>;
}
export function StayWishesButton({draft,onClick}:{draft:Draft;onClick:()=>void}){
 return <button type="button" className="booking-extras booking-wishes-row" onClick={onClick}><span className="icon-tile"><Icon name="edit" size={22} inheritColor/></span><span><strong>Пожелания к проживанию</strong><small>{wishSummary(draft)||'Необязательно'}</small></span><Icon name="chevron-right" size={18} inheritColor/></button>;
}
export function BookingGuestDetails({draft}:{draft:Draft}){
 const guests=bookingGuests(draft).filter(g=>g.name.trim()&&g.surname.trim()),wishes=wishSummary(draft);
 return <>{guests.length>0&&<section className="hotel-section"><h2>{draft.bookingFor==='other'?'Другие гости':'С вами едут'}</h2><div className="k-card booking-panel">{guests.map((g,i)=><p key={i}>{g.name} {g.surname}</p>)}</div></section>}{wishes&&<section className="hotel-section"><h2>Пожелания к проживанию</h2><div className="k-card booking-panel booking-saved-wishes"><p>{wishes}</p><small>Отель учтёт пожелания при наличии возможности.</small></div></section>}</>;
}
type EditorProps={user?:User|null;draft:Draft;mode:'secondGuest'|'wishes';index:number;onChange:(patch:Partial<Draft>)=>void;onSaveCompanion:(guest:BookingCompanion)=>void;onClose:()=>void};
export function GuestEditor({draft,user,mode,index,onChange,onSaveCompanion,onClose}:EditorProps){
 const november=useNovember();
 const chooseGuestLabel=usePrototypeCopy('Выбрать путешественника','Выбрать гостя');
 const saveGuestLabel=usePrototypeCopy('Сохранить данные в профиле','Запомнить для будущих поездок');
 const [choosing,setChoosing]=useState(false);
 const row=draft.spa&&mode==='secondGuest'?spaBasket(draft).rows[index+1]:undefined;
 const desktopDialog=useDesktopDialog();
 const desktopResort=desktopDialog&&!!row;
 const saved=user?availableBookingTravelers(draft,user,index):[];
 const existing=bookingGuests(draft)[index];
 const assigned=row&&draft.spa?.people[row.seat.key];
 const [resortGuest,setResortGuest]=useState(()=>{
  const initial=assigned??(row&&!row.seat.child?saved.find(t=>!t.primary):undefined);
  return {name:initial?.name||'',surname:initial?.surname||'',citizenship:initial?.citizenship||undefined};
 });
 const [saveContact,setSaveContact]=useState(false);
 const [error,setError]=useState(''),keyboard=useKeyboard(),id=useId();
 const close=()=>{keyboard.hide();onClose();};
 const guest=row?resortGuest:existing||{name:'',surname:''};
 const wishes=draft.stayWishes||{options:[],note:''};
 const update=(value:typeof guest)=>{
  setError('');
  if(row)setResortGuest({name:value.name,surname:value.surname,citizenship:undefined});
  else onChange(updateGuest(draft,index,value));
 };
 const remove=()=>{
  if(row){
   onChange(updateResortGuest(draft,index,null));
  }else onChange(updateGuest(draft,index,null));
  close();
 };
 if(mode==='wishes')return <div className="guest-editor"><p className="room-detail-caption">Отель учтёт пожелания при наличии возможности.</p>{!november&&<div className="stay-wish-options">{stayWishOptions.map(option=><button key={option} aria-pressed={wishes.options.includes(option)} onClick={()=>onChange({stayWishes:{...wishes,options:wishes.options.includes(option)?wishes.options.filter(v=>v!==option):[...wishes.options,option]}})}><span>{option}</span><span className="wish-check">{wishes.options.includes(option)&&<Icon name="check" size={16} inheritColor/>}</span></button>)}</div>}<div className="k-field"><KeyboardTextarea aria-label={november?"Комментарий к проживанию":"Другие пожелания"} id={id} className="stay-wish-note" value={wishes.note} maxLength={WISH_LIMIT} placeholder={november?"Ваши пожелания к проживанию":"Что ещё важно для вашего отдыха?"} onChange={e=>onChange({stayWishes:{...wishes,options:november?[]:wishes.options,note:e.target.value}})} onBlur={()=>keyboard.hide()} aria-describedby={id+'-count'}/><small id={id+'-count'}>{wishes.note.length} / {WISH_LIMIT}</small></div><Button onClick={close}>Готово</Button></div>;
 if(choosing)return <div className="guest-editor">{desktopResort&&<h3>Гости из профиля</h3>}<SavedTravelerList travelers={saved} onSelect={person=>{
  if(row){
   setResortGuest({name:person.name,surname:person.surname,citizenship:person.citizenship||undefined});
   setSaveContact(false);
   setError('');
  }else update({name:person.name,surname:person.surname});
  setChoosing(false);
 }}/><Button variant="ghost" onClick={()=>setChoosing(false)}>Назад к данным</Button></div>;
 const save=()=>{
  if(!guest.name.trim()||!guest.surname.trim()){setError('Укажите имя и фамилию гостя');return;}
  const message=additionalGuestError({...draft,additionalGuest:guest,otherGuests:[]});
  if(message){setError(message);return;}
  if(row)onChange(updateResortGuest(draft,index,resortGuest));
  if(saveContact)onSaveCompanion(guest);
  close();
 };
 const choose=()=>{keyboard.hide();setChoosing(true);};
 const field=(key:'name'|'surname')=><Field key={key} label={key==='surname'?'Фамилия':'Имя'} value={guest[key]} onChange={e=>update({...guest,[key]:e.target.value})}/>;
 const saveOption=<SaveGuestCheckbox checked={saveContact} onChange={setSaveContact} label={saveGuestLabel}/>;
 const warning=error&&<p className="field-error" role="alert">{error}</p>;
 if(desktopResort)return <form className="guest-editor resort-guest-editor" onSubmit={event=>{event.preventDefault();save();}}>
  <div className="resort-guest-heading">
   <h3>Данные гостя</h3>
   {saved.length>0&&<button type="button" className="room-link" onClick={choose}><Icon name="guests" size={18} inheritColor/>Из профиля</button>}
  </div>
  <div className="resort-guest-fields">{field('surname')}{field('name')}</div>
  {saveOption}
  {warning}
  <DialogActions>
   {assigned&&<button className="resort-remove-guest" type="button" onClick={remove}>Удалить гостя</button>}
   <Button type="submit">{assigned?'Сохранить':'Добавить гостя'}</Button>
  </DialogActions>
 </form>;
 return <div className="guest-editor">
  {saved.length>0&&<Button variant="secondary" className="booking-choose-saved-guest" onClick={choose}><Icon name="guests" size={18} inheritColor/>{chooseGuestLabel}</Button>}
  {!row&&<p className="room-detail-caption">Данные гостя для заселения</p>}
  {field('name')}{field('surname')}
  {saveOption}
  {warning}
  <DialogActions><Button onClick={save}>Готово</Button>{(row?!!(existing?.name||existing?.surname||guest.name||guest.surname):!!existing)&&<Button variant="ghost" onClick={remove}>Удалить гостя</Button>}</DialogActions>
 </div>;
}
