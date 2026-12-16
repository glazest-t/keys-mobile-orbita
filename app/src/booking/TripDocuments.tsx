import {usePrototypeText} from '../usePrototypeText';
import {editorialText} from '../../../prototype/domain/editorialText.mjs';
import {useNovember} from '../usePrototypeVariant';
import {bookingNumber} from './bookingNumber';
import {DialogActions} from '../dialogActions';
import {isDesktop} from '../desktop/surface';
import {useEffect,useRef,useState} from 'react';
import {BottomSheet,MobileScroll,useFlow,useKeyboard,type FlowScreen} from '../mobile';
import {Button,Field,Icon,IconButton,StatusBadge} from '../ui';
import {dateLabel,type Booking} from './model';
import {documentKinds,tripDocument,validDocumentEmail,type DocumentKind} from './documents';
import {formatTripDay} from './trip';
import {BookingVoucher} from './BookingVoucher';
import './documents.css';

function useDocumentDownload(){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),lock=useRef(false),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const run=async(work:(files:typeof import('./documentFiles'))=>Promise<{bytes:Uint8Array;name:string;type:string}>)=>{if(lock.current)return;lock.current=true;setBusy(true);setError('');try{const files=await import('./documentFiles'),result=await work(files);if(alive.current)files.downloadFile(result.bytes,result.name,result.type);}catch{if(alive.current)setError(editorialText("РШ-250", "Не удалось подготовить документ. Попробуйте ещё раз.", "Не удалось подготовить документ. Попробуйте ещё раз"));}finally{lock.current=false;if(alive.current)setBusy(false);}};
 return {busy,error,run};
}
const stayDates=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'});
function DocumentPreview({booking,kind,id}:{booking:Booking;kind:DocumentKind;id:string}){
 usePrototypeText();
 const flow=useFlow(),active=flow.current.id===id;
 return <MobileScroll className="page-scroll record-scroll">
  <header className="record-header record-details-header">
   <IconButton name="back" label="Назад к документам" onClick={flow.pop}/>
   <span>Просмотр документа</span>
   {isDesktop?<PreviewDownload booking={booking} kind={kind}/>:<span/>}
  </header>
  <main className="document-preview" inert={!active} aria-hidden={!active}>
   {kind==='confirmation'?<BookingVoucher booking={booking}/>:<DocumentSummary booking={booking} kind={kind}/>}
  </main>
 </MobileScroll>;
}
function DocumentSummary({booking,kind}:{booking:Booking;kind:DocumentKind}){
 const {checkIn,checkOut}=booking.draft.search;
 const doc=tripDocument(booking,kind,formatTripDay);
 const cancelled=booking.operation.status==='cancelled';
 return <article className="document-paper">
    <div className="record-card document-summary">
     <div className="document-heading">
      <span className="document-brand">Ключи</span>
      <StatusBadge tone={cancelled?'neutral':'success'} icon={cancelled?'close':'check'}>{doc.status}</StatusBadge>
     </div>
     <div className="document-stay">
      <h1>{doc.title}</h1>
      <p className="document-hotel">{doc.hotel}</p>
      <p>{stayDates.formatRange(new Date(checkIn+'T12:00:00'),new Date(checkOut+'T12:00:00'))}</p>
     </div>
     <span className="document-meta">{editorialText("РШ-252", `Бронь № ${doc.bookingNumber||doc.bookingId}`, `Бронь ${doc.bookingNumber||doc.bookingId}`)}</span>
    </div>
    {doc.sections.map(section=><section className="record-card document-section" key={section.title}>
     <h2>{section.title}</h2>
     {section.rows.map(([label,value],i)=><div className="record-info-row document-row" key={i}>
      <span>{label}</span><strong>{value}</strong>
     </div>)}
    </section>)}
 </article>;
}
function PreviewDownload({booking,kind}:{booking:Booking;kind:DocumentKind}){
 usePrototypeText();
 const {busy,error,run}=useDocumentDownload();
 const Container=isDesktop?'div':'footer';
 const download=()=>run(async files=>{
  const doc=tripDocument(booking,kind);
  return {bytes:await files.makeTripPdf(booking,doc),name:doc.filename,type:'application/pdf'};
 });
 return <Container className={isDesktop?'document-header-action':'document-footer'}>
  {error&&<p className="field-error" role="alert">{error}</p>}
  <Button busy={busy} onClick={download}><Icon name="document" size={20} inheritColor/>Скачать PDF</Button>
 </Container>;
}
function previewScreen(booking:Booking,kind:DocumentKind):FlowScreen{
 const id='document-'+crypto.randomUUID();
 return {id,headerHeight:0,footerHeight:isDesktop?0:112,
  footer:isDesktop?undefined:()=> <PreviewDownload booking={booking} kind={kind}/>,
  render:()=> <DocumentPreview booking={booking} kind={kind} id={id}/>};
}
const DownloadIcon=()=> <Icon name="download" size={16} inheritColor/>;
const ClockIcon=()=> <Icon name="pending" size={22} inheritColor/>;
export function TripDocuments({booking:b}:{booking:Booking}){
 const november=useNovember(),flow=useFlow(),{busy,error,run}=useDocumentDownload();
 const download=(doc:ReturnType<typeof tripDocument>)=>run(async f=>({bytes:await f.makeTripPdf(b,doc),name:doc.filename,type:'application/pdf'}));
 return <><section className="document-list">{documentKinds(b).map(kind=>{const doc=tripDocument(b,kind);return <div className="document-list-row" key={kind}><button className="document-open" onClick={()=>flow.push(previewScreen(b,kind))}><span className="icon-tile"><Icon name="document" size={22} inheritColor/></span><span><strong>{doc.title}</strong><small>{kind==='confirmation'?`№ ${bookingNumber(b)} · ${dateLabel(b.draft.search)}`:kind==='invoice'?'Итог проживания и услуг':'Возврат и удержание'}</small></span></button><button className="document-download" aria-label={`Скачать: ${doc.title}`} disabled={busy} onClick={()=>download(doc)}><DownloadIcon/></button></div>;})}
 {!november&&b.stay?.status!=='checked_out'&&<div className="document-unavailable"><span className="icon-tile pending"><ClockIcon/></span><span><strong>Счёт для отчёта</strong><small>{b.operation.status==='cancelled'?'Не требуется: бронь отменена':'Появится после выезда'}</small></span></div>}</section>
 {error&&<p className="field-error" role="alert">{error}</p>}</>;
}
export function TripDocumentsFooter({booking:b,onEmail}:{booking:Booking;onEmail:()=>void}){const november=useNovember(),{busy,error,run}=useDocumentDownload();
 return <div className="document-list-actions">{error&&<p className="field-error" role="alert">{error}</p>}<DialogActions>{!november&&<Button variant="ghost" busy={busy} onClick={()=>run(async f=>({bytes:await f.makeDocumentArchive(b),name:`trip-${b.id.replace(/[^a-zA-Z0-9_-]/g,'_')}.zip`,type:'application/zip'}))}><DownloadIcon/>Скачать всё · ZIP</Button>}<Button variant="secondary" onClick={onEmail}><Icon name="mail" size={20} inheritColor/>Отправить всё на почту</Button></DialogActions></div>;
}
export function DocumentMailSheet({booking,open,onClose,onSent}:{booking:Booking;open:boolean;onClose:()=>void;onSent:()=>void}){
 const keyboard=useKeyboard();
 const [email,setEmail]=useState(booking.draft.contact.email),[invalid,setInvalid]=useState(false);
 const close=()=>{keyboard.hide();onClose();};
 useEffect(()=>{if(open){setEmail(booking.draft.contact.email);setInvalid(false);}},[open,booking.draft.contact.email]);
 return <BottomSheet open={open} onOpenChange={v=>{if(!v)close();}} title="Документы на почту" snap={.65}>
  <form className="sheet-body document-mail" noValidate onSubmit={event=>{
   event.preventDefault();
   if(!validDocumentEmail(email.trim())){setInvalid(true);return;}
   // Prototype only. No documents or email addresses leave the device.
   close();
   onSent();
  }}>
   <Field label="Электронная почта" type="email" value={email} onChange={e=>{setEmail(e.target.value);setInvalid(false);}} error={invalid?'Проверьте адрес почты':undefined}/>
   <DialogActions><Button type="submit" variant="primary">Отправить</Button></DialogActions>
  </form>
 </BottomSheet>;
}
