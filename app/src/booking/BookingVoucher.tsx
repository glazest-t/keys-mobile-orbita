import type {Booking} from './model';
import {bookingVoucher,voucherMap,type VoucherRow} from './voucherData';
import './voucher.css';

function VoucherLine({row:{kind,cells}}:{row:VoucherRow}){
 if(kind==='rule')return <hr/>;
 if(kind==='map')return <img width="1350" height="450" src={voucherMap} alt={cells[0]}/>;
 const Tag=kind==='heading'||kind==='label'||kind==='hotel'?'h2':'div';
 return <Tag className={'voucher-'+kind}>
  {cells.map((value,i)=>{
   if(kind==='cover'&&i===0)return <h1 key={i}>{value}</h1>;
   if(kind==='cover'&&i===1){
    const split=value.lastIndexOf(' ')+1;
    return <span key={i}>{value.slice(0,split)}<bdi>{value.slice(split)}</bdi></span>;
   }
   if(kind==='stay'){
    const [label,day,time]=value.split('\n');
    return <span key={i}>{label}<strong>{day}</strong>{time}</span>;
   }
   return <span key={i}>{value}</span>;
  })}
 </Tag>;
}

export function BookingVoucher({booking}:{booking:Booking}){
 return <article className="voucher" aria-label="Подтверждение бронирования">
  {bookingVoucher(booking).map((page,n)=>
   <section className="voucher-page" key={n} aria-label={`Страница ${n+1}`}>
    {page.map((row,i)=><VoucherLine key={i} row={row}/>)}
   </section>
  )}
 </article>;
}
