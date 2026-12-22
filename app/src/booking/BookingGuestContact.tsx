import {CitizenshipField} from '../travelers/CitizenshipField';
import {useKeyboard} from '../mobile';
import {useNovember} from '../usePrototypeVariant';
import {Field,Icon,StatusBadge} from '../ui';
import {ContactPhoneField} from '../travelers/ContactPhoneField';
import type {Traveler} from '../state';
import type {Draft,Contact} from './model';
import {spaBasket} from './sanatorium';

export function GuestProgramLabel({name}:{name:string}){
 return <span className="guest-program">
  <StatusBadge tone="info" icon={null}>Путёвка · <strong>{name}</strong></StatusBadge>
 </span>;
}

export function SavedTravelerList({travelers,onSelect}:{travelers:Traveler[];onSelect:(traveler:Traveler)=>void}){
 return <div className="k-card booking-traveler-list">{travelers.map(t=><button type="button" className="k-row k-list-row" key={t.id} onPointerDown={e=>e.preventDefault()} onClick={()=>onSelect(t)}><span className="icon-tile"><Icon name="guests" size={22} inheritColor/></span><span><strong>{t.name} {t.surname}</strong>{t.primary&&<small>Это вы</small>}</span><Icon name="chevron-right" size={18} inheritColor/></button>)}</div>;
}
export function SaveGuestCheckbox({checked,onChange,label='Сохранить данные в профиле'}:{checked:boolean;onChange:(checked:boolean)=>void;label?:string}){
 const keyboard=useKeyboard();
 return <label className="booking-save-guest">
  <span className="booking-save-guest-control">
   <input type="checkbox" checked={checked} onChange={event=>{keyboard.hide();onChange(event.currentTarget.checked);}}/>
   <Icon name="check" size={14} inheritColor/>
  </span>
  {label}
 </label>;
}
export function BookingGuestContact({draft,errors,onChange,saveContact,onSaveContactChange}:{draft:Draft;errors:Partial<Record<keyof Contact,string>>;onChange:(patch:Partial<Draft>)=>void;saveContact:boolean;onSaveContactChange:(checked:boolean)=>void}){
 const november=useNovember();
 const program=draft.spa?spaBasket(draft).rows[0]?.program:undefined;
 return <div className="guest-form-card">
  {program&&<GuestProgramLabel name={program.name}/>}
  {(november?['surname','name','phone','citizenship','email'] as const:['surname','name','phone','email'] as const).map((key,i)=><div className={i<2?'guest-half':'guest-full'} key={key}>{key==='citizenship'?<CitizenshipField value={draft.contact.citizenship||''} onChange={citizenship=>onChange({contact:{...draft.contact,citizenship}})}/>:key==='phone'?<ContactPhoneField value={draft.contact.phone} error={errors.phone} onChange={phone=>onChange({contact:{...draft.contact,phone}})}/>:<Field label={key==='name'?'Имя':key==='surname'?'Фамилия':'Email для подтверждения'} type={key==='email'?'email':'text'} value={draft.contact[key]} autoComplete={key==='name'?'given-name':key==='surname'?'family-name':'email'} error={errors[key]} onChange={e=>onChange({contact:{...draft.contact,[key]:e.target.value},...(key==='name'||key==='surname'?{guestTravelerId:undefined}:{})})}/>}</div>)}
  <SaveGuestCheckbox checked={saveContact} onChange={onSaveContactChange}/>
 </div>;
}
