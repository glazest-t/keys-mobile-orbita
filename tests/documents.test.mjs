import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PDFDocument} from '../app/node_modules/pdf-lib/cjs/index.js';
import {initialCommerce,ensureAccount,startDraft,quoteDraft,commitBooking,cancelBooking} from '../app/src/booking/model.ts';
import {documentKinds,tripDocument,validDocumentEmail} from '../app/src/booking/documents.ts';
import {makeDocumentPdf,makeDocumentEmail} from '../app/src/booking/documentFiles.ts';
import {bookingVoucher} from '../app/src/booking/voucherData.ts';
import {makeVoucherPdf} from '../app/src/booking/voucherPdf.ts';
import {bookingNumber} from '../app/src/booking/bookingNumber.ts';
import {formatMoney} from '../app/src/booking/formatMoney.ts';
const owner='+79001234567';
function fixture(method='online',usePoints=true,hotelId='orbit-sea'){let s=ensureAccount(initialCommerce(),owner);s.search={...s.search,checkIn:'2026-11-13',checkOut:'2026-11-15'};s=startDraft(s,hotelId,'document-test');Object.assign(s.draft,{method,usePoints,contact:{name:'Анна',surname:'Примерова',phone:owner,email:'anna@example.test'}});return commitBooking(s,owner,quoteDraft(s,owner),'success','2026-10-22T12:00:00Z');}
test('Документы читают актуальную бронь; чек исключён при любом способе оплаты',()=>{const s=fixture(),b=s.bookings[0],snapshot=structuredClone(b);assert.deepEqual(documentKinds(b),['confirmation']);const doc=tripDocument(b,'confirmation');assert.match(JSON.stringify(doc),/Анна Примерова/);assert.ok(doc.sections.flatMap(s=>s.rows).some(([label,v])=>label==='Списано баллов «Ключей»'&&v!=='0'));assert.deepEqual(b,snapshot);const unpaid=fixture('at_hotel').bookings[0];assert.deepEqual(documentKinds(unpaid),['confirmation']);assert.throws(()=>tripDocument(unpaid,'payment'),/недоступен/);b.revision=4;b.draft.search.checkOut='2026-11-16';assert.match(tripDocument(b,'confirmation').dates,/16/);assert.match(tripDocument(b,'confirmation').filename,/-v4.pdf$/);});
test('Отмена добавляет документ возврата и статус во все документы',()=>{const s=fixture(),next=cancelBooking(s,owner,s.bookings[0].id,'2026-10-22T12:00:00Z'),b=next.bookings[0];assert.deepEqual(documentKinds(b),['confirmation','cancellation']);for(const kind of documentKinds(b))assert.equal(tripDocument(b,kind).status,'Отменена');assert.match(JSON.stringify(tripDocument(b,'cancellation')),/Возврат денег/);});
test('Письмо - локальный черновик с ZIP, адрес защищён от переноса заголовков',()=>{assert.equal(validDocumentEmail('anna@example.test'),true);assert.equal(validDocumentEmail('anna@example.test\r\nBcc: x@y.test'),false);const b=fixture().bookings[0];assert.throws(()=>makeDocumentEmail('invalid',b,new Uint8Array([1])),/Проверьте/);const text=new TextDecoder().decode(makeDocumentEmail('anna@example.test',b,new Uint8Array([80,75,3,4])));assert.match(text,/X-Unsent: 1/);assert.match(text,/Content-Type: application\/zip/);assert.match(text,/UEsDBA==/);});
test('PDF с кириллицей формируется и длинные пожелания переносятся на новые страницы',async()=>{const doc=tripDocument(fixture().bookings[0],'confirmation');doc.sections.push({title:'Длинные пожелания',rows:[['Пожелания','Тихий номер рядом с лифтом. '.repeat(240)]]});const font=await readFile(new URL('../app/public/brand/fonts/Onest-Variable.ttf',import.meta.url));const bytes=await makeDocumentPdf(doc,font),pdf=await PDFDocument.load(bytes);assert.ok(pdf.getPageCount()>1);assert.equal(pdf.getTitle(),'Подтверждение брони');for(const page of pdf.getPages())assert.ok(page.getHeight()>800);});

test('Ваучер не переносит персональные данные и сохраняет номер и стоимость брони',async()=>{
 const booking=fixture().bookings[0];
 const pages=bookingVoucher(booking);
 const modified=structuredClone(booking);
 Object.assign(modified.draft,{
  contact:{name:'PRIVATE',surname:'OTHER',phone:'+70000000000',email:'private@example.test'},
  otherGuests:[{name:'PRIVATE',surname:'GUEST'}],
  stayWishes:{options:[],note:'PRIVATE'},
 });
 assert.deepEqual(bookingVoucher(modified),pages);
 const text=pages.flat().flatMap(row=>row.cells).join('\n');
 assert.doesNotMatch(text,/Примерова|anna@example|79001234567|версия|демонстрационный документ/iu);
 assert.ok(text.includes(bookingNumber(booking)));
 assert.ok(text.includes(formatMoney(booking.quote.orderTotalMinor)));
 const font=await readFile(new URL('../app/public/brand/fonts/Onest-Variable.ttf',import.meta.url));
 const pdf=await PDFDocument.load(await makeVoucherPdf(pages,font));
 assert.equal(pdf.getPageCount(),3);
 assert.ok(pdf.getPages().every(page=>!page.node.Annots()?.size()));
});

test('Все страницы ваучера относятся к выбранной брони, без чужих контактов и схемы проезда',()=>{
 for(const [hotelId,name,address] of [
  ['orbit-sea','Mantera Resort & Congress','Голубая улица, 1а'],
  ['kazan-miras','Сияние Казанки','улица Сибгата Хакима, 9Б'],
  ['moscow-prechistenka','Дом на Пречистенке','улица Пречистенка, 19Б'],
  ['spb-severnaya','Северная сюита','набережная реки Мойки, 36Б'],
  ['pine-sochi','Сосновый бор','Сочи, Курортный район'],
 ]){
  const b=fixture('online',true,hotelId).bookings[0];
  const pages=bookingVoucher(b);
  assert.equal(tripDocument(b,'confirmation').hotel,name);
  for(const rows of pages){
   assert.ok(rows.some(row=>row.kind==='hotel'&&row.cells[0]===name),hotelId);
   assert.ok(rows.some(row=>row.cells.some(cell=>cell.includes(bookingNumber(b)))),hotelId);
   assert.ok(!rows.some(row=>row.kind==='map'));
  }
  for(const page of [pages[0],pages.at(-1)]){
   assert.ok(page.some(row=>row.cells[0]==='Адрес'&&row.cells[1].includes(address)),hotelId);
  }
  const text=pages.flat().flatMap(row=>row.cells).join('\n');
  assert.doesNotMatch(text,/Лазурный мыс|Светломорск|azure-cape|Кедрова|Код доступа|Маячной|ID транзакции|\(000\)/u);
  if(hotelId==='orbit-sea')assert.ok(text.includes('+7 (800) 101-33-33'));
  else assert.doesNotMatch(text,/Mantera|Голубая улица|Телефон|Координаты/);
 }
});

test('Ваучер различает ожидание оплаты, оплату в отеле и отмену',()=>{
 const state=fixture('at_hotel',false),booking=state.bookings[0];
 const pending={...booking,operation:{...booking.operation,status:'awaiting_payment'}};
 const cancelled=cancelBooking(state,owner,booking.id,'2026-10-22T12:00:00Z').bookings[0];
 for(const [b,expected] of [[booking,'Оплата при заселении'],[pending,'Ожидает оплаты'],[cancelled,'Бронь отменена']]){
  const cells=bookingVoucher(b).flat().flatMap(r=>r.cells);
  assert.ok(cells.includes(expected));
  assert.ok(!cells.includes('Платёж прошёл успешно'));
  assert.ok(!cells.includes('ID транзакции'));
 }
});

test('November excludes reporting invoice, Full keeps it after checkout',()=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'location');
 try{
  const b=fixture().bookings[0];b.stay={status:'checked_out'};
  globalThis.location={href:'http://localhost/?variant=november'};
  assert.deepEqual(documentKinds(b),['confirmation']);assert.throws(()=>tripDocument(b,'invoice'),/недоступен/);
  globalThis.location.href='http://localhost/?variant=full';assert.deepEqual(documentKinds(b),['confirmation','invoice']);
 }finally{if(descriptor)Object.defineProperty(globalThis,'location',descriptor);else delete globalThis.location;}
});

test('Две тестовые брони в одном профиле сохраняют свои ваучеры при выборе третьего отеля',()=>{
 let state=fixture('at_hotel',false,'kazan-miras');
 const first=state.bookings[0];
 state=startDraft(state,'spb-severnaya','second-document-test',owner);
 Object.assign(state.draft,{method:'at_hotel',usePoints:false,contact:{...first.draft.contact}});
 state=commitBooking(state,owner,quoteDraft(state,owner),'success','2026-10-22T13:00:00Z');
 assert.equal(state.selectedBooking,'second-document-test');
 state=startDraft(state,'moscow-prechistenka','third-draft',owner);
 assert.equal(state.bookings.length,2);
 for(const [index,hotel] of ['Сияние Казанки','Северная сюита'].entries()){
  const b=state.bookings[index];
  const pages=bookingVoucher(b);
  assert.equal(tripDocument(b,'confirmation').hotel,hotel);
  for(const rows of pages){
   const text=rows.flatMap(row=>row.cells).join('\n');
   assert.ok(text.includes(hotel)&&text.includes(bookingNumber(b)));
   assert.ok(!text.includes(bookingNumber(state.bookings[1-index])));
   assert.doesNotMatch(text,/Дом на Пречистенке|Mantera|Лазурный мыс/);
  }
 }
});
