import {useNovember} from '../usePrototypeVariant';
import {usePrototypeCopy} from '../usePrototypeText';
import {DialogActions} from '../dialogActions';
import {DeviceAccessSetup,type BiometricResult} from './DeviceAccess';
import {useState,type Dispatch,type SetStateAction,type ReactNode} from 'react';
import {Button,Field,Icon,Row,StatusBadge,Switch} from '../ui';
import {BottomSheet,useKeyboard} from '../mobile';
import type {State,User} from '../state';
import {hasDevicePin,profileSettings,requestDeletion,updateSettings,type ProfileSettings as Settings} from './settings';
import './settings.css';
import {isDesktop} from '../desktop/surface';

export const settingsTitles:Record<string,string>={'profile-notifications':'Уведомления','profile-security':'Безопасность и доступ','profile-pin':'PIN-код','profile-pin-off':'PIN-код','profile-biometric':'Биометрия','profile-sessions':'Устройства и сеансы','profile-data':'Управление данными','profile-deletion':'Управление данными'};
export const isSettingsRoute=(route:string)=>Object.hasOwn(settingsTitles,route);
export const settingsBack=(route:string)=>['profile-pin','profile-pin-off','profile-biometric','profile-sessions'].includes(route)?'profile-security':route==='profile-deletion'?'profile-data':'profile';
function Group({title,children}:{title?:string;children:ReactNode}){return <section className="profile-settings-group">{title&&<h2>{title}</h2>}<div className="k-card">{children}</div></section>;}

export function ProfileSettingsPage({state,setState,user,route,onNavigate:go,onHistory,onToast,onLock,onRecovery,biometricOutcome}:{onLock:()=>void;onRecovery:()=>void;biometricOutcome:BiometricResult;state:State;setState:Dispatch<SetStateAction<State>>;user:User;route:string;onNavigate:(route:string)=>void;onHistory:()=>void;onToast:(message:string)=>void}){
 const november=useNovember();
 const deviceHint=usePrototypeCopy('Пример другого устройства','');
 const emailHint=usePrototypeCopy('Укажите электронную почту в данных основного путешественника.','Добавьте почту в профиле, чтобы получать уведомления.');
 const settings=profileSettings(user),keyboard=useKeyboard();
 const timeInput=(value:string)=>{const digits=value.replace(/\D/g,'').slice(0,4);return digits.length>2?digits.slice(0,2)+':'+digits.slice(2):digits;};
 const [sheet,setSheet]=useState<'quiet'|'email'|'session'|'deletion'|null>(route==='profile-deletion'?'deletion':null),[error,setError]=useState(''),[quietStart,setQuietStart]=useState(settings.quietStart),[quietEnd,setQuietEnd]=useState(settings.quietEnd);
 const apply=(patch:Partial<Settings>)=>{try{const next=updateSettings(state,user.phone,patch);setState(next);setError('');return true;}catch(e){setError((e as Error).message);return false;}};
 const toggle=(key:keyof Settings,title:string,subtitle?:string)=><Switch checked={!!settings[key]} onChange={value=>{if(key==='email'&&value&&!user.travelers.find(t=>t.primary)?.email){setError('');setSheet('email');return;}apply({[key]:value});}}><span><strong>{title}</strong>{subtitle&&<small>{subtitle}</small>}</span></Switch>;
 let content;
 if(route==='profile-notifications')content=<>
  <Group title="Как получать">
   {toggle('push','Push-уведомления')}
   {!november&&<>{toggle('email','Электронная почта',user.travelers.find(t=>t.primary)?.email)}{toggle('sms','SMS')}</>}
  </Group>
  <Group title="О чём сообщать">
   {toggle('booking','Поездки и бронирования','Напоминания о заезде и выезде')}
   {toggle('messages','Сообщения от отелей','Ответы и важная информация от отеля')}
   {toggle('services','Услуги во время проживания','Статусы заказов и запросов')}
   {toggle('benefits','Баллы и привилегии','Начисления, списания и срок действия')}
   {toggle('offers','Предложения и вдохновение','Подборки отелей и специальные цены')}
  </Group>
  {!november&&<>
   <Group title="Тихие часы">{toggle('quiet','Не беспокоить',`${settings.quietStart}–${settings.quietEnd}`)}{settings.quiet&&<Row icon="pending" title="Время тишины" subtitle={`${settings.quietStart}–${settings.quietEnd}`} onClick={()=>{setQuietStart(settings.quietStart);setQuietEnd(settings.quietEnd);setError('');setSheet('quiet');}}/>}</Group>
   {!isDesktop&&<><p className="profile-settings-note">Важная информация о поездке останется в приложении.</p><Button variant="secondary" onClick={onHistory}>История уведомлений</Button></>}
  </>}
 </>;
 else if(route==='profile-security')content=<><Group title="Вход в приложение"><Switch checked={settings.biometric} onChange={value=>{if(value)go('profile-biometric');else apply({biometric:false});}}>Вход по биометрии</Switch><Row icon="secure" title={settings.pinEnabled?'Изменить PIN-код':'Установить PIN-код'} subtitle={settings.pinEnabled?'Включён':'Четыре цифры'} onClick={()=>go('profile-pin')}/>{settings.pinEnabled&&<Row icon="secure" title="Отключить PIN-код" onClick={()=>go('profile-pin-off')}/>}</Group><Group><Row icon="phone" title="Устройства и сеансы" subtitle={settings.otherSession?'Этот браузер и ещё одно устройство':'Только этот браузер'} onClick={()=>go('profile-sessions')}/></Group>{hasDevicePin(user)&&<Button variant="secondary" onClick={onLock}><Icon name="secure" size={20}/>Заблокировать приложение</Button>}</>;
 else if(['profile-pin','profile-pin-off','profile-biometric'].includes(route))content=<DeviceAccessSetup mode={route==='profile-biometric'?'biometric':route==='profile-pin-off'?'disable':'pin'} state={state} setState={setState} user={user} outcome={biometricOutcome} onRecovery={onRecovery} onDone={message=>{if(message)onToast(message);go('profile-security');}}/>;
 else if(route==='profile-sessions')content=<><Group title="Текущий сеанс"><div className="profile-session"><span className="icon-tile"><Icon name="phone"/></span><div><strong>Этот браузер</strong><StatusBadge tone="success" icon="check">Активен сейчас</StatusBadge></div></div></Group><Group title="Другие устройства">{settings.otherSession?<><div className="profile-session"><span className="icon-tile"><Icon name="phone"/></span><div><strong>Pixel 10</strong>{deviceHint&&<small>{deviceHint}</small>}</div></div><Button variant="ghost" onClick={()=>setSheet('session')}>Завершить сеанс</Button></>:<p className="profile-settings-empty">Других активных сеансов нет</p>}</Group>{settings.otherSession&&<Button variant="secondary" onClick={()=>setSheet('session')}>Завершить остальные сеансы</Button>}</>;
 else if(route==='profile-data'||route==='profile-deletion')content=<><Group title="Ваш выбор">{toggle('personalization','Персонализация','Подбор отелей по вашим интересам')}{toggle('analytics','Аналитика','Помогать улучшать приложение')}</Group><Group><Row danger icon="trash" title={settings.deletionRequestedAt?'Запрос на удаление':'Удалить аккаунт'} subtitle={settings.deletionRequestedAt?'Можно отменить запрос':undefined} onClick={()=>{keyboard.hide();setError('');setSheet('deletion');}}/></Group></>;

 return <div className="profile-settings-page">{content}{error&&!sheet&&route!=='profile-pin'&&<p className="field-error" role="alert">{error}</p>}<BottomSheet title={sheet==='deletion'?(settings.deletionRequestedAt?'Запрос на удаление':'Удалить аккаунт?'):sheet==='quiet'?'Тихие часы':sheet==='email'?'Добавьте почту':'Завершить сеанс?'} open={!!sheet} onOpenChange={open=>{if(!open){setSheet(null);setError('');}}} snap={sheet==='deletion'?.5:.62}><div className="sheet-body profile-settings-sheet">{sheet==='deletion'?<>{settings.deletionRequestedAt?<><p>Запрос на удаление создан. Пока он не обработан, его можно отменить.</p><DialogActions><Button variant="secondary" onClick={()=>{if(apply({deletionRequestedAt:null})){setSheet(null);onToast('Запрос отменён');}}}>Отменить запрос</Button><Button dismissOnly variant="ghost" onClick={()=>setSheet(null)}>Закрыть</Button></DialogActions></>:<><p>После удаления станут недоступны профиль, сохранённые гости и история поездок. Действующие брони не отменяются автоматически.</p><DialogActions><Button variant="danger" onClick={()=>{try{setState(requestDeletion(state,user.phone,true));keyboard.hide();setError('');setSheet(null);onToast('Запрос на удаление создан');}catch(e){setError((e as Error).message);}}}>Удалить аккаунт</Button><Button variant="secondary" onClick={()=>setSheet(null)}>Сохранить аккаунт</Button></DialogActions></>}{error&&<p className="field-error" role="alert">{error}</p>}</>:sheet==='quiet'?<><div className="profile-settings-times"><Field label="С" value={quietStart} inputMode="numeric" maxLength={5} placeholder="22:00" onChange={e=>setQuietStart(timeInput(e.target.value))}/><Field label="До" value={quietEnd} inputMode="numeric" maxLength={5} placeholder="08:00" onChange={e=>setQuietEnd(timeInput(e.target.value))}/></div>{error&&<p className="field-error" role="alert">{error}</p>}<Button onClick={()=>{if(apply({quietStart,quietEnd})){keyboard.hide();setSheet(null);}}}>Сохранить</Button></>:sheet==='email'?<><p>{emailHint}</p><Button onClick={()=>{setSheet(null);go('profile');}}>В профиль</Button></>:<><p>Текущий сеанс останется активным.</p><DialogActions><Button onClick={()=>{if(apply({otherSession:false})){setSheet(null);onToast('Сеанс завершён');}}}>Завершить</Button><Button variant="ghost" onClick={()=>setSheet(null)}>Отмена</Button></DialogActions></>}</div></BottomSheet></div>;
}
