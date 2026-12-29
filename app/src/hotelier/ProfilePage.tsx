import {LanguageSetting} from '../profile/LanguageSetting';
import {ThemeSetting} from '../profile/ThemeSetting';
import {useNovember,usePrototypeSelection} from '../usePrototypeVariant';
import {usePrototypeCopy} from '../usePrototypeText';
import {travelersTitleCopy} from '../travelers/copy';
import {isDesktop} from '../desktop/surface';
import {ProfilePhoto} from '../profile/ProfilePhoto';
import {hasUnreadSupportReply} from '../profile/support';
import {useState,type Dispatch,type SetStateAction} from 'react';
import {Icon,IconButton,Row} from '../ui';
import {displayPhone,type User} from '../state';
import {type Commerce} from '../booking/model';
import {SwipePreferences} from '../booking/SwipeWelcome';
import {applySwipePreferences} from '../booking/swipePreferences';
import {HotelierProfileBadge,HotelierProfileEntry} from './HotelierBenefits';
import './profile.css';

export function ProfilePage({user,commerce,onPhotoChange,onEdit,onBenefits,onHotelier,onGuests,onStyle,onNotifications,onSecurity,onData,onHistory,onHelp,onWatches,onInvite,onAbout,onLogout,onLanguage,onSupport}:{user:User;commerce:Commerce;onPhotoChange:(photo?:string)=>void;onEdit:()=>void;onBenefits:()=>void;onHotelier:()=>void;onGuests:()=>void;onStyle:()=>void;onNotifications:()=>void;onSecurity:()=>void;onData:()=>void;onHistory:()=>void;onHelp:()=>void;onWatches:()=>void;onInvite:()=>void;onAbout:()=>void;onLogout:()=>void;onLanguage:(language:'ru'|'en')=>void;onSupport:()=>void}){
 const november=useNovember();
 const showPriceWatches=usePrototypeSelection()!=='current';
 const travelersTitle=usePrototypeCopy(...travelersTitleCopy);
 const hotelierStatus=commerce.accounts[user.phone]?.hotelierStatus??'none';
 const approved=hotelierStatus==='approved';
 const surname=user.travelers.find(t=>t.primary)?.surname||'';
 const name=[user.name,surname].filter(Boolean).join(' ');
 const balance=commerce.payment.balances['keys:'+user.phone]||0;
 const pointsWord=new Intl.PluralRules('ru').select(balance);
 const unreadSupport=hasUnreadSupportReply(user);
 return <div className="profile-page">
  <div className="profile-identity hotelier-profile-identity"><ProfilePhoto key={user.phone} name={name} photo={user.photo} onSave={onPhotoChange}/><div className="profile-person-details"><h1 title={name}>{name}</h1><div className="profile-phone-row"><p>{displayPhone(user.phone)}</p><IconButton name="edit" label="Редактировать мои данные" onClick={onEdit}/></div>{approved&&<HotelierProfileBadge onClick={onHotelier}/>}</div></div>
  <button className="profile-points k-surface-action" onClick={onBenefits} aria-label={`Баллы «Ключей»: ${balance.toLocaleString('ru-RU')}. Открыть выгоды`}><span><small>Баллы «Ключей»</small><strong>{balance.toLocaleString('ru-RU')} <span>{pointsWord==='one'?'балл':pointsWord==='few'?'балла':'баллов'}</span></strong></span><span className="profile-points-link">Выгоды<Icon name="chevron-right" size={16} inheritColor/></span></button>
  <section className="profile-navigation-group" aria-labelledby="profile-travel-title"><h2 id="profile-travel-title">Мои поездки</h2><div className="k-card">
   <Row icon="nav-trips" title="История поездок" onClick={onHistory}/>
   <Row icon="guests" title={travelersTitle} onClick={onGuests}/>
   {!november&&<Row icon="style-match" title="Мой стиль" onClick={onStyle}/>}
  </div></section>
  <section className="profile-navigation-group" aria-labelledby="profile-benefits-title"><h2 id="profile-benefits-title">Моя выгода</h2><div className="k-card">
   {showPriceWatches&&<Row icon="discount" title="Следим за ценами" onClick={onWatches}/>}
   <Row icon="invite" title="Пригласить друзей" subtitle={november?"Поделитесь ссылкой на приложение":"1 000 баллов за друга"} onClick={onInvite}/>
   {!approved&&<HotelierProfileEntry status={hotelierStatus} onVerify={onHotelier}/>}
  </div></section>
  <section className="profile-navigation-group" aria-labelledby="profile-settings-title"><h2 id="profile-settings-title">Настройки аккаунта</h2><div className="k-card">
   <Row icon="bell" title="Уведомления" onClick={onNotifications}/>
   {november&&<LanguageSetting value={user.language} onChange={onLanguage}/>}
   <ThemeSetting/>
   <Row icon="secure" title="Безопасность и доступ" onClick={onSecurity}/>
   <Row icon="settings" title="Управление данными" onClick={onData}/>
  </div></section>
  <section className="profile-navigation-group" aria-labelledby="profile-service-title"><h2 id="profile-service-title">О сервисе</h2><div className="k-card">
   <Row icon="help" title="Помощь и поддержка" onClick={onHelp}/>
   {november&&<Row icon="support-write" title={<span className="profile-support-title">
    Написать в техподдержку
    {unreadSupport&&<span className="profile-support-unread"><span>Есть непрочитанное сообщение</span></span>}
   </span>} onClick={onSupport}/>}
   <Row icon="info" title="О приложении" onClick={onAbout}/>
  </div>{isDesktop&&<div className="k-card profile-logout"><Row danger icon="logout" title="Выйти" onClick={onLogout}/></div>}</section>
  {!isDesktop&&<div className="k-card profile-logout"><Row danger icon="logout" title="Выйти" onClick={onLogout}/></div>}
 </div>;
}

export function ProfileStyle({commerce,setCommerce,owner,onClose}:{commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;owner:string;onClose:()=>void}){
 const [selected,setSelected]=useState(()=>[...(commerce.swipePreferences?.[owner]?.themes||[])]);
 return <SwipePreferences standardHeader={isDesktop} selected={selected} onChange={setSelected} saveMode backLabel="Назад в профиль" onClose={onClose} onContinue={()=>{setCommerce(s=>applySwipePreferences(s,owner,selected));onClose();}}/>;
}
