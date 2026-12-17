import {stayDisplayModes,useStayDisplay,setStayDisplay} from './demoStayDisplay';
import {useNearbyPlacesMode,setNearbyPlacesMode} from './demoNearbyPlaces';
import {specialOffersModes,useSpecialOffersMode,setSpecialOffersMode} from './demoSpecialOffers';
import {useGuestProfile} from './useGuestProfile';
import {setGuestProfile} from './demoGuestProfile';
import {usePrototypeText} from './usePrototypeText';
import {useAppTheme} from './useAppTheme';
import {setAppTheme} from './appTheme';
import {themeOptions} from './profile/ThemeSetting';
import {setPrototypeText} from './prototypeText';
import {useDemoHistoryLoading,setDemoHistoryLoading} from './demoHistoryLoading';
import {usePrototypeIcons} from './usePrototypeIcons';
import {setPrototypeIcons} from './prototypeIcons';
import {useDemoEmptyTrip} from './demoEmptyTrip';
import {useDemoIntegrations,toggleDemoIntegration} from './demoIntegrations';
import {useDemoSearchLoading,setDemoSearchLoading} from './demoSearchLoading';
import {prototypeVersionUrl} from './prototypeVersion';
import {setPrototypeVariant} from './prototypeVariant';
import {useNovember,usePrototypeVariant} from './usePrototypeVariant';
import {agentExamples} from './booking/hotelAgent';
import {useEffect,useRef,type ReactNode} from 'react';
import {Icon} from './ui';
import './prototype-edition-notice.css';

const FULL_EDITION_NOTICE='Внимание, вы открыли полную версию, которая будет реализована только в марте.';
import './demo-tools.css';

function PrototypeVersion({desktop}:{desktop:boolean}){
 const warning=useRef<HTMLDialogElement>(null);
 const variant=usePrototypeVariant();
 const icons=usePrototypeIcons();
 const text=usePrototypeText();
 const guestProfile=useGuestProfile();
 const nearbyPlaces=useNearbyPlacesMode();
 const specialOffers=useSpecialOffersMode();
 const stayDisplay=useStayDisplay();
 useEffect(()=>{setPrototypeText(text);},[text]);
 useDemoSearchLoading();
 useDemoIntegrations();
 useDemoEmptyTrip();
 useEffect(()=>{setPrototypeVariant(variant);},[variant]);
 const href=(desktop:boolean)=>{const url=new URL(location.href);url.searchParams.set('variant',variant);url.searchParams.set('icons',icons);url.searchParams.set('text',text);url.searchParams.set('guestProfile',guestProfile?'yes':'no');url.searchParams.set('nearbyPlaces',nearbyPlaces);url.searchParams.set('specialOffers',specialOffers);url.searchParams.set('stayDisplay',stayDisplay);return prototypeVersionUrl(url.href,import.meta.env.BASE_URL,desktop,import.meta.env.DEV);};
 return <><section className="demo-version demo-variant"><h3>Вариант прототипа</h3><div className="demo-variant-options" role="group" aria-label="Вариант прототипа">{([['full','Полный'],['november','Ноябрь']] as const).map(([value,label])=><button key={value} type="button" aria-pressed={variant===value} onClick={()=>{setPrototypeVariant(value);if(value==='full')warning.current?.showModal();}}>{label}</button>)}</div><dialog ref={warning} className="prototype-edition-warning" aria-labelledby="prototype-edition-warning-title" aria-describedby="prototype-edition-warning-text"><h2 id="prototype-edition-warning-title">Полная версия</h2><p id="prototype-edition-warning-text">{FULL_EDITION_NOTICE}</p><button type="button" onClick={()=>warning.current?.close()}>Понятно</button></dialog></section><section className="demo-version"><h3>Версия прототипа</h3><nav aria-label="Версия прототипа"><a href={href(false)} aria-current={!desktop?'page':undefined} onClick={e=>{if(!desktop)e.preventDefault();}}>Мобильная версия</a><a href={href(true)} aria-current={desktop?'page':undefined} onClick={e=>{if(desktop)e.preventDefault();}}>Десктопная</a></nav></section></>;
}

function SearchLoadingSetting({onPreview}:{onPreview:()=>void}){
 const {slow}=useDemoSearchLoading();
 return <details className="demo-search-loading"><summary>Загрузка выдачи{slow&&<span className="demo-setting-value">5 сек</span>}</summary><div className="demo-compact-body"><div className="demo-variant-options" role="group" aria-label="Скорость загрузки выдачи"><button type="button" aria-pressed={!slow} onClick={()=>setDemoSearchLoading(false)}>Обычная</button><button type="button" aria-pressed={slow} onClick={()=>setDemoSearchLoading(true)}>Медленная · 5 сек</button></div><button type="button" className="demo-loading-preview" onClick={()=>{setDemoSearchLoading(true);onPreview();location.hash='results';}}>Показать прелоудер</button></div></details>;
}

function HistoryLoadingSetting({onPreview}:{onPreview:()=>void}){
 const {failed}=useDemoHistoryLoading();
 return <details className="demo-history-loading" data-demo-keep-open><summary>История поездок{failed&&<span className="demo-setting-value">Ошибка</span>}</summary><div className="demo-compact-body"><div className="demo-variant-options" role="group" aria-label="Загрузка истории поездок"><button type="button" aria-pressed={!failed} onClick={()=>setDemoHistoryLoading(false)}>Загружена</button><button type="button" aria-pressed={failed} onClick={()=>setDemoHistoryLoading(true)}>Ошибка загрузки</button></div><small>«Повторить» восстановит список. Брони сохраняются.</small><button type="button" className="demo-loading-preview" onClick={()=>{setDemoHistoryLoading(true);onPreview();location.hash='profile-history';}}>Показать ошибку</button></div></details>;
}

function TextSettings(){
 const text=usePrototypeText();
 return <details className="demo-text-settings" data-demo-keep-open><summary>Текст<span className="demo-setting-value">{text==='edited'?'С редактурой':'Обычный'}</span></summary><div className="demo-compact-body"><div className="demo-variant-options" role="group" aria-label="Текст">{([['standard','Обычный'],['edited','С редактурой']] as const).map(([value,label])=><button key={value} type="button" aria-pressed={text===value} onClick={()=>setPrototypeText(value)}>{label}</button>)}</div></div></details>;
}

function ThemeSettings(){
 const theme=useAppTheme();
 return <details className="demo-theme-settings" data-demo-keep-open><summary>Тема оформления<span className="demo-setting-value">{themeOptions.find(([id])=>id===theme)![1]}</span></summary><div className="demo-compact-body"><div className="demo-variant-options" role="group" aria-label="Тема оформления">{themeOptions.map(([value,label])=><button key={value} type="button" aria-pressed={theme===value} onClick={()=>setAppTheme(value)}>{label}</button>)}</div></div></details>;
}

function IconSettings(){
 const icons=usePrototypeIcons();
 return <details className="demo-icon-settings" data-demo-keep-open><summary>Иконки<span className="demo-setting-value">{icons==='new'?'Новые':'Старые'}</span></summary><div className="demo-compact-body"><div className="demo-variant-options" role="group" aria-label="Набор иконок">{([['old','Старые иконки'],['new','Новые иконки']] as const).map(([value,label])=><button key={value} type="button" aria-pressed={icons===value} onClick={()=>setPrototypeIcons(value)}>{label}</button>)}</div></div></details>;
}

function GuestProfileSettings(){
 const enabled=useGuestProfile();
 const november=useNovember();
 if(november)return null;
 return <details data-demo-keep-open><summary>Профиль гостя<span className="demo-setting-value">{enabled?'Есть':'Нет'}</span></summary><div className="demo-compact-body"><div className="demo-variant-options" role="group" aria-label="Профиль гостя"><button type="button" aria-pressed={enabled} onClick={()=>setGuestProfile(true)}>Есть профиль гостя</button><button type="button" aria-pressed={!enabled} onClick={()=>setGuestProfile(false)}>Нет профиля гостя</button></div></div></details>;
}

function NearbyPlacesSettings(){
 const mode=useNearbyPlacesMode();
 return <details data-demo-keep-open><summary>Места рядом<span className="demo-setting-value">{mode==='photos'?'С картинками':'Без картинок'}</span></summary><div className="demo-compact-body"><div className="demo-variant-options" role="group" aria-label="Места рядом">{([['photos','С картинками (Яндекс Карты)'],['icons','Без картинок (2ГИС)']] as const).map(([value,label])=><button key={value} type="button" aria-pressed={mode===value} onClick={()=>setNearbyPlacesMode(value)}>{label}</button>)}</div></div></details>;
}

function StayDisplaySettings(){
 const mode=useStayDisplay();
 return <details className="demo-stay-display" data-demo-keep-open>
  <summary>Отображение в проживании<span className="demo-setting-value">{stayDisplayModes.find(([value])=>mode===value)?.[1]}</span></summary>
  <div className="demo-compact-body">
   <div className="demo-variant-options" role="group" aria-label="Отображение в проживании">
    {stayDisplayModes.map(([value,label])=><button key={value} type="button" aria-pressed={mode===value} onClick={()=>setStayDisplay(value)}>{label}</button>)}
   </div>
  </div>
 </details>;
}

function SpecialOffersSettings(){
 const mode=useSpecialOffersMode();
 return <details data-demo-keep-open>
  <summary>Спецпредложения<span className="demo-setting-value">{specialOffersModes.find(([value])=>mode===value)?.[1]}</span></summary>
  <div className="demo-compact-body">
   <div className="demo-variant-options demo-special-offers-options" role="group" aria-label="Спецпредложения">
    {specialOffersModes.map(([value,label])=><button key={value} type="button" aria-pressed={mode===value} onClick={()=>setSpecialOffersMode(value)}>{label}</button>)}
   </div>
  </div>
 </details>;
}

function IntegrationSettings(){
 const capabilities=useDemoIntegrations();
 return <details className="demo-integration-settings"><summary>Возможности интеграций</summary><div className="demo-integration-options" role="group" aria-label="Возможности интеграций">{([['room','Без номера'],['key','Без ключа'],['wifi','Без Wi-Fi']] as const).map(([id,label])=><button key={id} type="button" aria-pressed={!capabilities[id]} onClick={()=>toggleDemoIntegration(id)}>{label}</button>)}</div><small>Можно включить несколько ограничений одновременно.</small></details>;
}

function AgentSettings({showExit}:{showExit:boolean}){
 const url=new URL(location.href);
 const current=url.searchParams.get('catalogue')==='trip-chat'?agentExamples.find(e=>e.id===url.searchParams.get('agent')):undefined;
 const exampleUrl=(value?:string)=>{
  const next=new URL(location.pathname,location.origin);
  for(const key of ['variant','text','icons','theme','guestProfile','nearbyPlaces','specialOffers','stayDisplay']){
   const setting=url.searchParams.get(key);
   if(setting)next.searchParams.set(key,setting);
  }
  if(value){
   next.searchParams.set('catalogue','trip-chat');
   next.searchParams.set('agent',value);
   next.hash='trip-chat';
  }
  return next.href;
 };
 return <details className="demo-agent-controls">
  <summary>ИИ-агент</summary>
  <div className="demo-agent-panel">
   <h3>Чат с отелем</h3>
   <p>Выберите пример ответа. Каждый откроется в отдельном диалоге с Mantera Resort &amp; Congress.</p>
   <div className="demo-agent-examples">
    {agentExamples.map(example=><a key={example.id} href={exampleUrl(example.id)} aria-current={current===example?'page':undefined}>
     <span><b>{example.label}</b><small>{example.question}</small></span>
     <Icon name={current===example?'check':'chevron-right'} size={18} inheritColor/>
    </a>)}
   </div>
   {showExit&&current&&<a href={exampleUrl()} className="demo-return">Выйти из примера</a>}
  </div>
 </details>;
}

/** Demonstration controls live outside the product and stay closed until requested. */
export function DemoTools({children,primaryControls,desktop=false,floating=false}:{children:ReactNode;primaryControls:ReactNode;desktop?:boolean;floating?:boolean}){
 const dialog=useRef<HTMLDialogElement>(null);
 const close=()=>{dialog.current?.close();window.dispatchEvent(new Event('keys-demo-tools-close'));};
 const sidebar=desktop&&!floating;
 const controls=<>
  <PrototypeVersion desktop={desktop}/>
  {primaryControls}
  <AgentSettings showExit={sidebar}/>
  <div className="demo-compact-controls" role="group" aria-label="Дополнительные настройки">
   <StayDisplaySettings/>
   <ThemeSettings/><TextSettings/><IconSettings/><GuestProfileSettings/><SpecialOffersSettings/><NearbyPlacesSettings/><IntegrationSettings/>
   <SearchLoadingSetting onPreview={close}/><HistoryLoadingSetting onPreview={close}/>
   {!sidebar&&new URLSearchParams(location.search).has('catalogue')&&<a className="demo-return" href="?review=mobile#trips">Выйти из примера</a>}
   {children}
  </div>
 </>;
 if(sidebar)return <aside id="desktop-demo-tools" className="demo-tools" aria-label="Инструменты демонстрации">{controls}</aside>;
 return <div className="demo-launcher">
  <button className="demo-launch-button" aria-label="Открыть настройки прототипа" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}><Icon name="settings" size={16} inheritColor/><span>Сценарии</span></button>
  <dialog ref={dialog} className="demo-tools demo-tools-dialog" aria-labelledby="demo-tools-title" onClick={e=>{if(e.target===e.currentTarget)close();}}>
   <header className="demo-tools-heading"><h2 id="demo-tools-title">Настройки прототипа</h2><button aria-label="Закрыть настройки" onClick={close}><Icon name="close" size={20} inheritColor/></button></header>
   <div className="demo-tools-content" onClick={e=>{const target=(e.target as Element).closest('button,a');if(target&&!target.closest('.biometric-demo-controls,.demo-variant,.demo-search-loading,.demo-integration-settings,.demo-empty-trip-settings,[data-demo-keep-open]'))close();}}>{controls}</div>
  </dialog>
 </div>;
}
