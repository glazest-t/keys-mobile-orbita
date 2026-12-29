import {entryEditorialText,isEntryEdited} from '../entryEditorialText.ts';
import {editorialText} from '../../../prototype/domain/editorialText.mjs';
import {DialogActions} from '../dialogActions';
import {useEffect,useState,type Dispatch,type SetStateAction} from 'react';
import {OrbitIllustrationReveal} from '../interactions';
import {Button,Field,Icon,IconButton,StatusBadge} from '../ui';
import {MobileScroll,useKeyboard,useKeyboardInsets} from '../mobile';
import {COMMERCE_KEY,decodeCommerce,type Commerce} from '../booking/model';
import {STORAGE_KEY,decodeState,displayPhone} from '../state';
import {submitVerification,resolveVerification,clearVerification,hotelierLabels,verificationClaim,invitationData,bannerStamp,type HotelierStatus,type Verification} from './verification';
import './hotelier.css';
export function HotelierInvitation({onAccept,onSkip}:{onAccept:()=>void;onSkip:()=>void}){
 const inviter=invitationData(location.href);
 const initials=inviter.name.split(/\s+/).slice(0,2).map(part=>part[0]).join('');
 return <div className="hotelier-page hotelier-invite-page">
  <div className="hotelier-invite-intro"><h1>{editorialText('ОТ-001',<>Свои отели.<br/>Особые условия.</>,<>Первые Ключи —<br/>отельерам чата</>)}</h1><p>{editorialText('ОТ-002','Подтвердите статус отельера и откройте специальные тарифы Friendly Rate.','Вы помогали создавать этот продукт — время проверить его в деле')}</p></div>
  <OrbitIllustrationReveal className="hotelier-invite-art" src="/brand/illustrations/hotelier-invite-card.png" alt="Ключи — Закрытая версия"/>
  <section className="hotelier-invite-person" aria-label="Кто приглашает"><span className="hotelier-invite-avatar" aria-hidden="true">{initials}</span><div><small>Вас приглашает</small><strong>{inviter.name}</strong><span>{inviter.hotel}</span></div></section>
  <div className="hotelier-actions"><DialogActions><Button onClick={onAccept}>{editorialText('ОТ-003','Принять приглашение','Попробовать Ключи')}</Button><Button variant="ghost" onClick={onSkip}>Пропустить</Button></DialogActions></div>
 </div>;
}
export function HotelierBanner({commerce,owner,onOpen,onDismiss}:{commerce:Commerce;owner:string;onOpen:()=>void;onDismiss:()=>void}){
 const status=commerce.accounts[owner]?.hotelierStatus||'none';if(!commerce.hotelierParticipants?.[owner]&&status==='none')return null;
 if(status==='approved'&&commerce.hotelierBannerDismissed?.[owner]===bannerStamp(commerce,owner))return null;
 if(status==='approved')return <section className="hotelier-banner hotelier-friendly-banner">
  <button className="hotelier-friendly-action" onClick={onOpen} aria-label="Friendly Rate — о возможностях статуса отельера">
   <span className="hotelier-friendly-status"><span><Icon name="check" size={12} inheritColor/></span>Статус подтверждён</span>
   <strong>{entryEditorialText("ДОП-034", "Friendly Rate", "Friendly Rates")}</strong>
   <span className="hotelier-friendly-description">{editorialText('ОТ-004','Закрытые тарифы для вас','Скидки для своих')}</span>
   <span className="hotelier-friendly-more">{entryEditorialText("ДОП-058", "О возможностях", "Детали")}<Icon name="chevron-right" size={14} inheritColor/></span>
  </button>
  <button className="hotelier-banner-close" onClick={onDismiss} aria-label="Скрыть баннер статуса отельера"><Icon name="close" size={16} inheritColor/></button>
 </section>;
 const waiting=status==='none'||status==='pending';
 return <section className={'hotelier-banner '+(waiting?'hotelier-awaiting-banner':'')}><button className="hotelier-banner-action" onClick={onOpen}><span className="icon-tile"><Icon name={waiting?'pending':'ticket'} size={18} inheritColor/></span><span><strong>{waiting?entryEditorialText("ДОП-059", "Статус отельера ожидает подтверждения", "Ожидаем подтверждения"):entryEditorialText("ДОП-035", "Привязка отклонена", "Запрос отклонён")}</strong><small>{waiting?'Подтвердите в кабинете TravelLine':entryEditorialText("ДОП-060", "Можно отправить запрос повторно", "Отправьте запрос ещё раз")}</small><span className="hotelier-banner-cta">{waiting?'Подтвердить':entryEditorialText("ДОП-061", "Повторить запрос", "Отправить запрос")}</span></span><Icon name="chevron-right" size={18} inheritColor/></button></section>;
}
type Props={commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;owner:string;memoryOnly:boolean;inlinePortal:boolean;onDone:()=>void};
export function HotelierFlow({commerce,setCommerce,owner,memoryOnly,inlinePortal,onDone}:Props){
 const request=commerce.hotelierVerifications?.[owner],status=commerce.accounts[owner]?.hotelierStatus||'none';
 const email=commerce.hotelierEmailDrafts?.[owner]??request?.email??'';
 const [error,setError]=useState('');
 const [portalId,setPortalId]=useState<string|null>(null);
 const keyboard=useKeyboard();
 useEffect(()=>{setError('');},[request?.id]);
 // Compatibility with requests created before the token-aware flow.
 useEffect(()=>{if(request?.status==='pending'&&(!request.token||!request.phone))setCommerce(s=>{const r=s.hotelierVerifications?.[owner];return r?.id===request.id?{...s,hotelierVerifications:{...s.hotelierVerifications,[owner]:{...r,phone:owner,token:crypto.randomUUID(),hotelName:r.hotelName||'Maidens Hotel'}}}:s;});},[request?.id,request?.token,request?.phone,owner,setCommerce]);
 // Catalogue sessions never write to the account store shared by browser tabs.
 if(inlinePortal&&request?.status==='pending'&&request.id===portalId){
  const respond=(decision:HotelierDecision)=>{
   const next=resolveVerification(commerce,owner,verificationClaim(request),decision);
   setCommerce(next);
   setPortalId(null);
  };
  return <div className="hotelier-page">
   <HotelierPortalForm request={request} onLater={onDone} onRespond={respond}/>
  </div>;
 }
 const changeEmail=()=>{setCommerce(s=>clearVerification(s,owner));setError('');};
 const submit=(value=email)=>{try{setCommerce(submitVerification(commerce,owner,value,crypto.randomUUID()));setError('');keyboard.hide();}catch(e){setError((e as Error).message);}};
 const portalUrl=new URL(location.href);portalUrl.search='';portalUrl.searchParams.set('hotel-verification',request?.id||'');portalUrl.searchParams.set('token',request?.token||'');portalUrl.hash='hotelier-portal';if(isEntryEdited()){portalUrl.searchParams.set('variant','november');portalUrl.searchParams.set('text','edited');}
 const openPortal=()=>{keyboard.hide();if(memoryOnly){setError(entryEditorialText("ДОП-031", "Не удалось сохранить запрос. Разрешите хранение данных и отправьте его снова.", "Не удалось отправить запрос. Разрешите хранение данных и отправьте запрос снова"));return false;}try{const saved=decodeCommerce(localStorage.getItem(COMMERCE_KEY)).hotelierVerifications?.[owner];if(!saved||saved.id!==request?.id||saved.token!==request.token)throw Error(entryEditorialText("ДОП-032", "Запрос ещё не сохранён. Попробуйте открыть кабинет ещё раз.", "Не удалось сохранить запрос. Перейдите в личный кабинет снова"));setError('');return true;}catch(e){setError((e as Error).message);return false;}};
 return <><div className={'hotelier-page '+(status==='approved'?'hotelier-approved':'')}>
 {status==='none'?<><div><h1>{editorialText('ОТ-005',<>Введите<br/>рабочий email</>,'Как открыть тарифы')}</h1><p>{editorialText('ОТ-006','Почта для входа в личный кабинет TravelLine','Укажите почту для входа в TravelLine и подтвердите профиль — это нужно, чтобы выгоду получали только свои')}</p></div><form id="hotelier-email" onSubmit={e=>{e.preventDefault();submit();}} noValidate><Field label={entryEditorialText("ДОП-023", "Рабочий email", "Email")} type="email" autoComplete="email" inputMode="email" placeholder={entryEditorialText("ДОП-024", "name@hotel.ru", "name@domain.ru")} value={email} maxLength={254} onChange={e=>{const value=e.target.value;setCommerce(s=>({...s,hotelierEmailDrafts:{...s.hotelierEmailDrafts,[owner]:value}}));setError('');}} error={error}/></form><div className="hotelier-actions"><DialogActions><Button keepFocusOnTouch={false} form="hotelier-email" type="submit">{entryEditorialText("ДОП-025", "Отправить запрос", "Продолжить")}</Button><Button keepFocusOnTouch={false} variant="ghost" onClick={onDone}>Подтвердить позже</Button></DialogActions></div></>:status==='approved'?<><div className="hotelier-success"><span className="hotelier-success-icon"><Icon name="check" size={40} inheritColor/></span><h1>Статус подтверждён</h1><p>{editorialText('ОТ-009','Вам доступны тарифы Friendly Rate в отелях-участниках','Проверяйте в деле. Влияйте на продукт. Это первая версия Ключей. Делитесь впечатлениями, предлагайте идеи в нашем чате — мы всегда на связи')}</p><span className="hotelier-confirmed-rate">{entryEditorialText("ДОП-034", "Friendly Rate", "Friendly Rates")}</span></div><div className="hotelier-actions"><Button onClick={onDone}>{editorialText('ОТ-010','Перейти в приложение','Попробовать Ключи')}</Button></div></>:<><div><h1>{status==='pending'?editorialText('ОТ-007','Подтвердите привязку в TravelLine','Подтвердите профиль в TravelLine'):entryEditorialText("ДОП-035", "Привязка отклонена", "Запрос отклонён")}</h1><p>{status==='pending'?editorialText('ОТ-008','Откройте личный кабинет и подтвердите запрос','Откройте личный кабинет TravelLine и подтвердите запрос, чтобы открыть Friendly Rate'):entryEditorialText("ДОП-036", "Можно отправить запрос повторно или указать другую почту", "Отправьте запрос ещё раз или используйте другую почту")}</p></div><section className="hotelier-status-card"><StatusBadge tone={status==='pending'?'warning':'error'} icon={status==='pending'?'pending':'close'}>{hotelierLabels[status]}</StatusBadge><div className="hotelier-email-summary"><span>{entryEditorialText("ДОП-030", "Аккаунт TravelLine", "Профиль TravelLine")}</span><div><strong>{request?.email}</strong><button className="hotelier-email-edit" onClick={changeEmail} aria-label="Изменить email">Изменить</button></div></div></section>{error&&<p className="field-error" role="alert">{error}</p>}<div className="hotelier-actions">{status==='pending'?<>{inlinePortal&&request
  ?<Button onClick={()=>{keyboard.hide();setPortalId(request.id);}}>Перейти в личный кабинет</Button>
  :<a className="k-button primary" href={portalUrl.href} target="_blank" rel="noopener" onClick={e=>{if(!openPortal())e.preventDefault();}}>Перейти в личный кабинет</a>}<Button variant="ghost" onClick={()=>{setCommerce(s=>s.accounts[owner]?.hotelierStatus==='pending'?clearVerification(s,owner):s);onDone();}}>Подтвердить позже</Button></>:<><DialogActions><Button onClick={()=>submit(request?.email)}>{entryEditorialText("ДОП-037", "Отправить повторно", "Отправить запрос ещё раз")}</Button><Button variant="ghost" onClick={onDone}>Вернуться в приложение</Button></DialogActions></>}</div></>}
 </div></>;
}
type HotelierDecision='approved'|'rejected';

function HotelierPortalForm({request,onLater,onRespond}:{
 request:Verification;onLater:()=>void;onRespond:(decision:HotelierDecision)=>void;
}){
 const keyboard=useKeyboard();
 const [logged,setLogged]=useState(false);
 const [email,setEmail]=useState(request.email);
 const [password,setPassword]=useState('demo-password');
 const [error,setError]=useState('');
 const login=()=>{
  if(email.trim().toLowerCase()!==request.email){
   setError(entryEditorialText("ДОП-041", "Используйте почту из запроса на привязку", "Используйте почту из запроса"));
   return;
  }
  if(!password){setError('Введите тестовый пароль');return;}
  setError('');
  setLogged(true);
  keyboard.hide();
 };
 const respond=(decision:HotelierDecision)=>{
  if(!logged)return;
  try{onRespond(decision);}catch(e){setError((e as Error).message);}
 };
 return <>
  {!logged?<>
   <div>
    <h1>Вход в личный кабинет</h1>
    <p>{entryEditorialText("ДОП-039", "Демонстрация TravelLine. Реальные учётные данные не нужны.", "Демо-режим. Настоящие данные не нужны")}</p>
   </div>
   <form id="hotelier-portal-login" className="hotelier-login" noValidate onSubmit={e=>{e.preventDefault();login();}}>
    <Field label={entryEditorialText("ДОП-040", "Email TravelLine", "Почта от профиля TravelLine")} value={email} type="email" autoComplete="off" onChange={e=>setEmail(e.target.value)}/>
    <Field label="Тестовый пароль" type="password" autoComplete="off" value={password} onChange={e=>setPassword(e.target.value)}/>
   </form>
  </>:<>
   <div>
    <h1>{entryEditorialText("ДОП-042", "Привязка к Ключам", "Подтверждение статуса отельера")}</h1>
    <p>{entryEditorialText("ДОП-043", "Подтвердите, что это ваши аккаунты", "Подтвердите, что это ваш профиль")}</p>
   </div>
   <section className="hotelier-status-card">
    <div><span>{entryEditorialText("ДОП-044", "Номер в Ключах", "Телефон в Ключах")}</span><strong>{displayPhone(request.phone)}</strong></div>
    <div><span>{entryEditorialText("ДОП-030", "Аккаунт TravelLine", "Профиль TravelLine")}</span><strong>{request.email}</strong></div>
    <div><span>{entryEditorialText("ДОП-045", "Отель · демонстрация", "Объект · демонстрация")}</span><strong>{request.hotelName}</strong></div>
   </section>
  </>}
  {error&&<p className="field-error" role="alert">{error}</p>}
  <div className="hotelier-actions"><DialogActions>
   {!logged?<Button keepFocusOnTouch={false} form="hotelier-portal-login" type="submit">Войти</Button>:<>
    <Button onClick={()=>respond('approved')}>Подтвердить</Button>
    <Button variant="secondary" onClick={()=>respond('rejected')}>Отклонить</Button>
   </>}
   <Button keepFocusOnTouch={false} variant="ghost" onClick={onLater}>Решить позже</Button>
  </DialogActions></div>
 </>;
}

export function HotelierPortal(){
 const insets=useKeyboardInsets(),keyboard=useKeyboard(),params=new URLSearchParams(location.search),id=params.get('hotel-verification')||'',token=params.get('token')||'';
 const [revision,refresh]=useState(0),[error,setError]=useState('');
 useEffect(()=>{const update=()=>refresh(v=>v+1);window.addEventListener('storage',update);window.addEventListener('focus',update);return()=>{window.removeEventListener('storage',update);window.removeEventListener('focus',update);};},[]);
 let owner='',request:Verification|undefined,loadError='';
 try{const auth=decodeState(localStorage.getItem(STORAGE_KEY));owner=auth.activePhone||'';request=decodeCommerce(localStorage.getItem(COMMERCE_KEY)).hotelierVerifications?.[owner];if(!request||request.id!==id||!token||request.token!==token||request.phone!==owner){request=undefined;loadError=entryEditorialText("ДОП-052", "Запрос недоступен. Вернитесь в Ключи и отправьте новый.", "Не удалось отправить запрос. Вернитесь в Ключи и попробуйте ещё раз");}}catch{loadError=entryEditorialText("ДОП-053", "Не удалось прочитать запрос. Разрешите хранение данных в браузере.", "Не удалось отправить запрос. Разрешите хранение данных и отправьте запрос снова");}
 const backToApp=(later=false)=>{keyboard.hide();let route='hotelier';if(later){try{const auth=decodeState(localStorage.getItem(STORAGE_KEY));route=['trips','profile','rewards'].includes(auth.hotelierReturnTo||'')?auth.hotelierReturnTo!:'trips';localStorage.setItem(STORAGE_KEY,JSON.stringify({...auth,hotelierOnboarding:false}));}catch{setError(entryEditorialText("ДОП-054", "Не удалось сохранить состояние. Вернитесь во вкладку Ключей.", "Не удалось отправить запрос. Вернитесь в Ключи и попробуйте ещё раз"));return;}}location.assign(location.origin+location.pathname+(isEntryEdited()?'?variant=november&text=edited':'')+'#'+route);};
 const respond=(status:HotelierDecision)=>{try{if(!request)throw Error('Сначала войдите в кабинет');const auth=decodeState(localStorage.getItem(STORAGE_KEY));if(auth.activePhone!==owner)throw Error(entryEditorialText("ДОП-055", "Войдите в аккаунт, отправивший запрос", "Войдите в профиль, на который был отправлен запрос"));const next=resolveVerification(decodeCommerce(localStorage.getItem(COMMERCE_KEY)),owner,verificationClaim(request),status);localStorage.setItem(COMMERCE_KEY,JSON.stringify(next));refresh(revision+1);setError('');}catch(e){setError((e as Error).message);refresh(v=>v+1);}};
 return <div className="keys-app hotelier-portal"><MobileScroll className="keys-scroll"><header className="app-header"><IconButton name="close" label="Вернуться в Ключи" onClick={()=>backToApp(true)}/><span className="header-title">{entryEditorialText("ДОП-038", "TravelLine · демо", "TravelLine · Демо")}</span><span/></header><main className="keys-content" style={{minHeight:`calc(${insets.availableHeight}px - var(--device-safe-area-top,54px) - 58px)`,paddingBottom:32}}><div className="hotelier-page">
 {loadError?<><h1>{entryEditorialText("ДОП-051", "Запрос недоступен", "Не удалось отправить запрос")}</h1><p role="alert">{loadError}</p><Button onClick={()=>backToApp()}>Вернуться в Ключи</Button></>:request?.status!=='pending'?<><h1>{request?.status==='approved'?entryEditorialText("ДОП-047", "Привязка подтверждена", "Статус подтверждён"):entryEditorialText("ДОП-035", "Привязка отклонена", "Запрос отклонён")}</h1><StatusBadge tone={request?.status==='approved'?'success':'error'} icon={request?.status==='approved'?'check':'close'}>{hotelierLabels[request!.status]}</StatusBadge><p>{entryEditorialText("ДОП-049", "Результат передан в приложение. Если исходная вкладка закрыта, откройте Ключи снова.", "Вернитесь в Ключи, чтобы продолжить")}</p><div className="hotelier-actions"><Button onClick={()=>backToApp()}>Вернуться в Ключи</Button></div></>:<HotelierPortalForm key={request.id} request={request} onLater={()=>backToApp(true)} onRespond={respond}/>}{error&&<p className="field-error" role="alert">{error}</p>}
 </div></main></MobileScroll></div>;
}
export function HotelierDemoControls({commerce,setCommerce,owner,onOpen,onOffer}:{commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;owner?:string;onOpen:()=>void;onOffer:()=>void}){
 if(!owner)return null;
 const request=owner?commerce.hotelierVerifications?.[owner]:undefined;
 const example=(status:HotelierStatus)=>{if(!owner)return;setCommerce(s=>{const cleared={...clearVerification(s,owner),hotelierParticipants:{...s.hotelierParticipants,[owner]:true}};if(status==='none')return cleared;const id=crypto.randomUUID(),pending=submitVerification(cleared,owner,'anna@hotel.example',id);return status==='pending'?pending:resolveVerification(pending,owner,verificationClaim(pending.hotelierVerifications![owner]),status);});status==='none'?onOffer():onOpen();};
 return <details className="hotelier-demo"><summary>Статус отельера</summary>{owner&&<>{(['none','pending','approved','rejected'] as const).map(status=><button key={status} onClick={()=>example(status)}>{hotelierLabels[status]}</button>)}{request?.status==='pending'&&<><button onClick={()=>setCommerce(s=>resolveVerification(s,owner,verificationClaim(request),'approved'))}>Ответ: подтвердить запрос</button><button onClick={()=>setCommerce(s=>resolveVerification(s,owner,verificationClaim(request),'rejected'))}>Ответ: отклонить запрос</button></>}</>}</details>;
}
