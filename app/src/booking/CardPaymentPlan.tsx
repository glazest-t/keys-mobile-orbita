import {duration,spaBasket} from './sanatorium.ts';
import {RadioMark} from '../ui';
import type {Draft} from './model';

const plans=[
 {id:'full',label:'Полностью'},
 {id:'night',label:'Предоплата за первые сутки'},
 {id:'percent30',label:'Предоплата 30%'},
] as const;

/** Shared booking choices; service payments intentionally do not offer instalments. */
export function CardPaymentPlan({draft,onChange,onlineOnly=false}:{draft:Draft;onChange:(value:Partial<Draft>)=>void;onlineOnly?:boolean}){
 if(onlineOnly||draft.method!=='online'||(draft.spa?duration(draft.search)===1||spaBasket(draft).fullPayment:draft.paymentOption!=='card'))return null;
 const options=draft.spa?plans.filter(plan=>plan.id!=='percent30'):plans;
 const selected=options.find(plan=>plan.id===draft.cardPaymentPlan)??plans[0];
 return <div className="card-payment-plan" role="group" aria-label={draft.spa?'Размер оплаты':'Размер оплаты картой'}>
  {options.map(plan=>{
   const checked=selected.id===plan.id;
   return <button type="button" key={plan.id} aria-pressed={checked} onClick={()=>onChange({cardPaymentPlan:plan.id})}>
    <span>{plan.label}</span>
    <span className="payment-plan-mark" aria-hidden="true"><RadioMark checked={checked}/></span>
   </button>;
  })}
 </div>;
}
