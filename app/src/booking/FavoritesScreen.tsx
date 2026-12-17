import {novemberEditorialText} from '../../../prototype/domain/novemberEditorialText.mjs';
import {favoriteShareUrl,readFavoriteShare} from './favoriteShare';
import {HotelMap} from '../maps/HotelMap';
import {isDesktop} from '../desktop/surface';
import {getPrototypeVariant} from '../prototypeVariant';
import {getPrototypeText} from '../prototypeText';
import {RatingBadge} from './RatingBadge';
import {HotelStarsBadge} from './HotelStarsBadge';
import {HotelCardPrice} from './HotelCardPrice';
import {mapDiscountPercent,ratePrice} from './friendlyRate';
import {useId,useState,type CSSProperties,type Dispatch,type SetStateAction} from 'react';
import {BottomSheet,MobileScroll,useKeyboard,useMobileDevice} from '../mobile';
import {Button,Empty,Icon,IconButton,Switch} from '../ui';
import {ExpandingMap} from '../interactions';
import {FavoritesMap} from './FavoritesMap';
import {SavedButton} from './Discovery';
import {HotelCardPhotos} from './HotelCardPhotos';
import {DatePicker,GuestPicker} from './SearchControls';
import {FavoriteName,FavoriteDestination,useFavoriteSaving} from './FavoriteSaving';
import {favoriteCountLabel as countLabel,favoriteLibrary,favoriteListName,favoriteItems,favoriteOffers,saveFavoriteList,saveFavoriteSearch,setFavorite,INBOX} from './favorites';
import {compactDates} from './FindPage';
import {catalog,dateLabel,guestLabel,formatMoney,nights,type Commerce} from './model';
import {hotelVisual} from './presentation';
import './favorites.css';

const reviewPlural=new Intl.PluralRules('ru');
const favoriteOffersConsent='Согласие на рассылку';

type Props={commerce:Commerce;setCommerce:Dispatch<SetStateAction<Commerce>>;owner:string;favoriteOffersEnabled:boolean;onFavoriteOffersChange:(enabled:boolean)=>void;detail:boolean;mapOpen:boolean;onMap:()=>void;onMapClose:()=>void;onBack:()=>void;onList:(id:string)=>void;onOpen:(id:string)=>void;onSearch:()=>void};

export function FavoritesScreen({commerce,setCommerce,owner,favoriteOffersEnabled,onFavoriteOffersChange,detail,mapOpen,onMap,onMapClose,onBack,onList,onOpen,onSearch}:Props){
 const lib=favoriteLibrary(commerce,owner),list=lib.lists.find(l=>l.id===lib.selectedId)||lib.lists[0];
 const items=isDesktop&&!detail?lib.lists.flatMap(l=>favoriteOffers(commerce,owner,l.id)).sort((a,b)=>(commerce.savedHotels?.[owner]||[]).indexOf(a.hotel.id)-(commerce.savedHotels?.[owner]||[]).indexOf(b.hotel.id)):favoriteOffers(commerce,owner,list.id),allCount=commerce.savedHotels?.[owner]?.length||0;
 const [received]=useState(()=>readFavoriteShare(window.location.href));
 const [sheet,setSheet]=useState(received?'received':''),[hotelId,setHotelId]=useState(''),[error,setError]=useState(''),[shareMessage,setShareMessage]=useState('');
 const offersLabelId=useId();
 const [offersError,setOffersError]=useState('');
 const changeFavoriteOffers=(enabled:boolean)=>{
  try{
   onFavoriteOffersChange(enabled);
   setOffersError('');
  }catch(e){setOffersError((e as Error).message);}
 };
 const keyboard=useKeyboard(),{device}=useMobileDevice(),saving=useFavoriteSaving();
 const close=()=>{keyboard.hide();setSheet('');setError('');setShareMessage('');if(received){const url=new URL(location.href);url.searchParams.delete('favoriteShare');history.replaceState(null,'',url);}};
 const open=(target:string,id='')=>{keyboard.hide();setError('');setHotelId(id);setSheet(target);};
 const title=detail?favoriteListName(list):'Избранное';
 const editedNovember=getPrototypeVariant()==='november'&&getPrototypeText()==='edited';
 const newCollectionLabel=novemberEditorialText('Т-0860','Новый список','Новая подборка');
 const mapKey=JSON.stringify([detail?list.id:'all',items.map(({hotel,quote})=>[hotel.id,quote?.cashDueMinor])]);
 const [mapView,setMapView]=useState<{key:string;ids:string[]}|null>(null),[hovered,setHovered]=useState<string|null>(null),[mapReset,setMapReset]=useState(0);
 const shown=isDesktop&&mapView?.key===mapKey?items.filter(i=>mapView.ids.includes(i.hotel.id)):items;
 const current=shown.find(i=>i.hotel.id===hovered);
 const resetMap=()=>{setMapView(null);setHovered(null);setMapReset(v=>v+1);};
 const openDates=(id:string)=>{if(isDesktop&&!detail)onList(lib.assignment[id]);open('dates');};
 const previewPrice=current?.quote&&ratePrice(current.quote);
 const preview=current&&<div className="desktop-map-preview"><button className="desktop-map-preview-open" onClick={()=>current.quote?onOpen(current.hotel.id):openDates(current.hotel.id)} aria-label={novemberEditorialText("Т-0852",`Открыть отель ${current.hotel.name}`,`Открыть ${current.hotel.name}`)}><img src={hotelVisual(current.hotel.id).photos[0]} alt=""/><span><strong>{current.hotel.name}</strong><HotelStarsBadge stars={hotelVisual(current.hotel.id).stars}/><span className="desktop-map-preview-rating"><RatingBadge value={hotelVisual(current.hotel.id).rating}/><small>{hotelVisual(current.hotel.id).reviews} отзывов</small></span>{current.quote?<span className="desktop-map-preview-price"><b>{formatMoney(current.quote.cashDueMinor)}</b>{!current.quote.applied.pointsMinor&&previewPrice&&previewPrice.discountMinor>0&&<><s>{formatMoney(previewPrice.baseMinor)}</s><span className={'desktop-map-preview-discount'+(previewPrice.friendly?' friendly-discount':'')}>−{previewPrice.percent}%</span></>}</span>:<span className="favorite-unavailable">Нет номеров</span>}</span></button></div>;
 const mapPanel=isDesktop&&<aside className="desktop-favorites-map" aria-label="Избранные отели на карте">{items.length?<HotelMap key={`${mapKey}:${mapReset}`} items={items.map(({hotel,quote})=>({id:hotel.id,price:quote?.cashDueMinor,label:quote?undefined:'Нет номеров',discountPercent:mapDiscountPercent(quote)}))} selected={current?.hotel.id} onSelect={setHovered} onHover={setHovered} onPreviewDismiss={()=>setHovered(null)} onVisibleChange={ids=>setMapView({key:mapKey,ids})} preview={preview} interactive/>:<div className="desktop-map-empty"><Icon outline name="map" size={32}/><p>Сохранённые отели появятся на карте</p></div>}</aside>;

 const lists=[...lib.lists.filter(l=>l.id!==INBOX),...lib.lists.filter(l=>l.id===INBOX)];
 function listCard(id:string,featured=false){
  const item=lib.lists.find(l=>l.id===id)!,ids=favoriteItems(commerce,owner,id),photos=ids.flatMap(id=>hotelVisual(id).photos.slice(0,1)).slice(0,3);
  return <button key={id} className={'favorite-list '+(featured?'featured':'compact')+' k-surface-action'} onClick={()=>onList(id)}>
   <span className={'favorite-cover photos-'+photos.length}>{photos.length?photos.map((src,i)=><img src={src} alt="" key={i}/>):<Icon outline name="favorite-outline" size={32}/>}</span>
   <span className="favorite-list-label"><strong>{favoriteListName(item)}</strong><small>{countLabel(ids.length)}{featured&&ids.length>0?` · ${dateLabel(item.search)}`:''}</small></span><Icon outline name="chevron-right" size={18}/>
  </button>;
 }
 const emptyFavorites=<Empty outline icon="favorite-outline" title={novemberEditorialText('Т-0861','Сохраните то, что нравится','Сохраните, чтобы не потерять')} action={<Button onClick={onSearch}>Найти</Button>}>{novemberEditorialText('Т-0863','Нажмите на сердце в карточке отеля.','Нажмите на сердечко, чтобы сохранить')}</Empty>;
 const searchControls=<div className="favorite-search">{[['dates','calendar','Даты',compactDates(list.search)],['guests','guests','Гости',guestLabel(list.search)]].map(([key,icon,label,value])=><button className="k-surface-action" key={key} onClick={()=>open(key)}><Icon outline name={icon} size={20} inheritColor/><span><small>{label}</small><strong>{value}</strong></span></button>)}</div>;
 const offersSwitch=<Switch checked={favoriteOffersEnabled} labelledBy={offersLabelId} onChange={changeFavoriteOffers}/>;
 const offersControl=!detail&&<div className="favorite-offers">
  {isDesktop&&offersSwitch}
  <div>
   <p id={offersLabelId}>Получать предложения по&nbsp;избранному</p>
   <button type="button" className="favorite-offers-consent text-action" aria-haspopup="dialog" onClick={()=>open('offers-consent')}>{favoriteOffersConsent}</button>
  </div>
  {!isDesktop&&offersSwitch}
  {offersError&&<p className="field-error" role="alert">{offersError}</p>}
 </div>;
 return <div className={"favorite-screen"+(isDesktop?" desktop-favorite-detail":"")} style={{'--favorite-safe-top':`${device.geometry.safeArea.top}px`} as CSSProperties}>
 <div className="favorite-scroll-frame" inert={mapOpen} aria-hidden={mapOpen}><MobileScroll key={detail?list.id:'lists'}>
 <header className="favorite-header" inert={mapOpen} aria-hidden={mapOpen}>
  <IconButton outline name="back" label={detail?novemberEditorialText("Т-0857", 'Назад к спискам', "Назад"):'Назад'} onClick={onBack}/>
  {isDesktop&&<div className="desktop-favorite-title"><h1>{title}</h1><span>{countLabel(detail?items.length:allCount)}</span></div>}
  {!isDesktop&&(detail?<IconButton outline name="map" label={novemberEditorialText("Т-0859", "Карта отелей подборки", "Места на карте")} onClick={onMap}/>:<button className="favorite-new text-action" onClick={()=>open('create')}><Icon outline name="plus" size={18} inheritColor/>{newCollectionLabel}</button>)}
  {isDesktop&&detail&&<button className="text-action favorite-share-button" onClick={()=>open('share')}><Icon outline name="share" size={18} inheritColor/>Поделиться подборкой</button>}
 </header>
 <main className="favorite-content">
 {!isDesktop&&<div className="favorite-heading"><h1>{title}</h1><span>{countLabel(detail?items.length:allCount)}</span></div>}
 {!isDesktop&&offersControl}
 {!detail&&!isDesktop?<>{allCount===0&&emptyFavorites}{(allCount>0||lists.length>1)&&<div className="favorite-lists">{listCard(lists[0].id,true)}{lists.length>1&&<section>{lists.slice(1).map(l=>listCard(l.id))}</section>}</div>}</>:<>
  <div className={isDesktop?'desktop-favorites-layout':'favorite-layout-passthrough'}><div className={isDesktop?'desktop-favorites-hotels':'favorite-layout-passthrough'}>
  {(isDesktop?<div className="desktop-favorite-search-row">{searchControls}</div>:searchControls)}
  {isDesktop&&<nav className="desktop-favorite-collections" aria-label="Подборки избранного"><button className={'filter-chip '+(!detail?'selected':'')} onClick={()=>{if(detail)onBack();else resetMap();}} aria-current={!detail?'page':undefined}>Все отели · {allCount}</button>{lists.map(l=><button key={l.id} className={'filter-chip '+(detail&&l.id===list.id?'selected':'')} onClick={()=>onList(l.id)}>{favoriteListName(l)} · {favoriteItems(commerce,owner,l.id).length}</button>)}<button className="favorite-new text-action" onClick={()=>open('create')}><Icon outline name="plus" size={18} inheritColor/>{newCollectionLabel}</button></nav>}
  {isDesktop&&offersControl}
  {isDesktop&&mapView?.key===mapKey&&<div className="desktop-map-results-status"><span>В области карты: {shown.length}</span><button className="text-action" onClick={resetMap}>Показать все</button></div>}
  {items.length>0&&(!isDesktop||detail)&&<p className="favorite-caption">Цены за {nights(list.search)} {nights(list.search)%10===1&&nights(list.search)!==11?'ночь':nights(list.search)%10>=2&&nights(list.search)%10<=4&&(nights(list.search)<12||nights(list.search)>14)?'ночи':'ночей'} · {guestLabel(list.search)}</p>}
  {shown.map(({hotel,quote})=>{
   const v=hotelVisual(hotel.id);
   const assignedList=lists.find(item=>item.id===lib.assignment[hotel.id])||list;
   const assignedListName=favoriteListName(assignedList);
   const moveLabel=!isDesktop&&editedNovember?`Переместить отель ${hotel.name}. Текущая подборка: ${assignedListName}`:`Список отеля ${hotel.name}: ${assignedListName}`;
   const moveButton=<button type="button" className={isDesktop?'favorite-list-tag':'favorite-mobile-list-tag'} aria-label={moveLabel} aria-haspopup="dialog" onClick={()=>open('move',hotel.id)}>
    {isDesktop?<><span>{assignedListName}</span><Icon outline name="chevron-down" size={14}/></>:<span className="favorite-mobile-list-chip">
     <span>{assignedListName}</span><Icon name="chevron-down" size={12} inheritColor/>
    </span>}
   </button>;
   const openHotel=()=>quote?onOpen(hotel.id):openDates(hotel.id);
   const location=<span className="favorite-hotel-location hotel-card-meta"><HotelStarsBadge stars={v.stars}/><span>{hotel.city} · {v.distance}</span></span>;
   const reviewForm=reviewPlural.select(v.reviews);
   const reviewCount=`${v.reviews.toLocaleString('ru-RU')} ${reviewForm==='one'?'отзыв':reviewForm==='few'?'отзыва':'отзывов'}`;
   const rating=<div className="favorite-rating"><RatingBadge value={v.rating}/><span>{reviewCount}</span></div>;
   return <article className="favorite-hotel" key={hotel.id}>
    <div className="discovery-photo">
     <HotelCardPhotos name={hotel.name} photos={v.photos} onOpen={openHotel}/>
     {!isDesktop&&moveButton}
     <SavedButton hotelId={hotel.id} saved onClick={()=>setCommerce(s=>setFavorite(s,owner,hotel.id,null))}/>
    </div>
    {isDesktop?<div className="favorite-hotel-details">
     <button className="favorite-hotel-name" onClick={openHotel}>{hotel.name}</button>
     {moveButton}
     <small className="favorite-hotel-search">
      {location}
      {!detail&&nights(assignedList.search)>0&&<span className="favorite-hotel-dates">{compactDates(assignedList.search)}</span>}
     </small>
     <div className="favorite-hotel-bottom">
      {rating}
      <button className="favorite-price-action" onClick={openHotel}>{quote?<HotelCardPrice quote={quote}/>:<span className="favorite-unavailable">Нет номеров</span>}</button>
     </div>
    </div>:<div className="favorite-hotel-details">
     <button className="favorite-hotel-title k-surface-action" onClick={openHotel}>
      <strong>{hotel.name}</strong>
      {quote?.rateKind==='friendly_rate'?<HotelCardPrice quote={quote}/>:<span className={quote?'favorite-price':'favorite-unavailable'}>{quote?formatMoney(quote.cashDueMinor):'Нет номеров'}</span>}
      {location}
     </button>
     {rating}
    </div>}
   </article>;
  })}
  {!items.length&&(!detail&&isDesktop&&editedNovember?emptyFavorites:<Empty outline icon="favorite-outline" title={novemberEditorialText("Т-0869", "В списке пока нет отелей", "В подборке пока пусто")} action={<Button onClick={onSearch}>Найти</Button>}>{novemberEditorialText("Т-0870", "Добавляйте понравившиеся отели с помощью сердца.", "Нажмите на сердечко, чтобы добавить в подборку")}</Empty>)}
 {isDesktop&&items.length>0&&!shown.length&&<Empty outline icon="map" title="В этой области нет избранных отелей" action={<Button variant="secondary" onClick={resetMap}>Показать все отели</Button>}>Отдалите или переместите карту.</Empty>}
 </div>{mapPanel}</div></>}</main></MobileScroll></div>
 <ExpandingMap open={mapOpen} onClose={onMapClose} origin={`inset(${device.geometry.safeArea.top+8}px 12px calc(100% - ${device.geometry.safeArea.top+52}px) calc(100% - 56px) round 22px)`}><FavoritesMap initialSelected={commerce.draft?.returnTo==='favorite-map'?commerce.draft.hotelId:undefined} name={favoriteListName(list)} search={list.search} items={items} onClose={onMapClose} onOpen={onOpen} onDates={()=>open('dates')}/></ExpandingMap>
 <BottomSheet open={!!sheet} onOpenChange={value=>{if(!value)close();}} title={({create:novemberEditorialText("ДОП-ИЗБ-001", 'Новый список', "Новая подборка"),dates:'Даты поездки',guests:'Кто едет','offers-consent':favoriteOffersConsent,move:editedNovember?'Переместить в подборку':'Переместить в список',share:'Поделиться списком',received:'С вами поделились списком'} as Record<string,string>)[sheet]||title} snap={sheet==='dates'?.9:sheet==='guests'?.8:.7}>
  <div className="sheet-body favorite-sheet">{error&&<p className="field-error" role="alert">{error}</p>}
   {sheet==='offers-consent'&&<>
    <p>Переключатель включает рассылку о специальных предложениях отелей из избранного. Отключить её можно в разделе «Избранное» в любой момент.</p>
    <Button variant="secondary" onClick={close}>Понятно</Button>
   </>}
   {sheet==='create'&&<FavoriteName onSave={name=>{const id=crypto.randomUUID();setCommerce(saveFavoriteList(commerce,owner,id,name));close();saving?.selectList(id);onList(id);}}/>}
   {sheet==='move'&&<FavoriteDestination commerce={commerce} owner={owner} currentListId={lib.assignment[hotelId]} onSelect={(id,next)=>{
    if(next)setCommerce(setFavorite(next,owner,hotelId,id));
    else if(id!==lib.assignment[hotelId])setCommerce(state=>setFavorite(state,owner,hotelId,id));
    close();
   }}/>}
   {sheet==='share'&&<><p>Поделитесь подборкой «{favoriteListName(list)}{novemberEditorialText("Т-0872", "». По ссылке можно сохранить копию списка с выбранными датами.", "». По ссылке можно сохранить копию подборки с выбранными датами")}</p><input className="favorite-share-url" aria-label={novemberEditorialText("Т-0873", "Ссылка на список", "Ссылка на подборку")} readOnly value={favoriteShareUrl({version:1,name:list.name,hotelIds:favoriteItems(commerce,owner,list.id),search:list.search})} onFocus={e=>e.currentTarget.select()}/><Button onClick={async()=>{const url=favoriteShareUrl({version:1,name:list.name,hotelIds:favoriteItems(commerce,owner,list.id),search:list.search});try{if(navigator.share){await navigator.share({title:list.name,url});}else{await navigator.clipboard.writeText(url);setShareMessage('Ссылка скопирована');}}catch(e){if((e as Error).name!=='AbortError')setShareMessage('Выделите и скопируйте ссылку выше');}}}><Icon outline name="share" size={18} inheritColor/>{novemberEditorialText("Т-0874", "Поделиться списком", "Поделиться подборкой")}</Button>{shareMessage&&<p role="status">{shareMessage}</p>}</>}
   {sheet==='received'&&received&&<><h2>{received.name}</h2><p>{compactDates(received.search)} · {guestLabel(received.search)}</p><div className="favorite-shared-hotels">{received.hotelIds.map(id=><div key={id}><img src={hotelVisual(id).photos[0]} alt=""/><span className="hotel-card-meta"><strong>{catalog.hotels.find(h=>h.id===id)?.name}</strong><HotelStarsBadge stars={hotelVisual(id).stars}/></span></div>)}</div><Button onClick={()=>{try{const id=crypto.randomUUID();let name=received.name,index=2;while(lib.lists.some(l=>l.name.toLocaleLowerCase()===name.toLocaleLowerCase()))name=received.name.slice(0,50)+' ('+(index++)+')';let next=saveFavoriteList(commerce,owner,id,name,received.search);for(const hotelId of received.hotelIds)next=setFavorite(next,owner,hotelId,id);setCommerce(next);close();onList(id);}catch(e){setError((e as Error).message);}}}>{novemberEditorialText("Т-0875", "Сохранить список себе", "Сохранить подборку")}</Button></>}
   {sheet==='dates'&&<DatePicker value={list.search} onSave={search=>{try{setCommerce(isDesktop&&!detail?lib.lists.reduce((state,l)=>saveFavoriteSearch(state,owner,l.id,search),commerce):saveFavoriteSearch(commerce,owner,list.id,search));close();}catch(e){setError((e as Error).message);}}}/>}
   {sheet==='guests'&&<GuestPicker value={list.search} onSave={search=>{try{setCommerce(isDesktop&&!detail?lib.lists.reduce((state,l)=>saveFavoriteSearch(state,owner,l.id,search),commerce):saveFavoriteSearch(commerce,owner,list.id,search));close();}catch(e){setError((e as Error).message);}}}/>}

  </div>
 </BottomSheet></div>;
}
