import {BottomSheet,useKeyboard} from '../mobile';
import {Button,Field} from '../ui';

type Props={
 value:string|null;
 keys:number;
 hotel:number;
 max:number;
 busy:boolean;
 onInput:(value:string|null)=>void;
 onApply:(amount:number|undefined)=>void;
};

export function PartialPoints({value,keys,hotel,max,busy,onInput,onApply}:Props){
 const keyboard=useKeyboard();
 const close=()=>{keyboard.hide();onInput(null);};
 const amount=Number(value);
 const invalid=!/^\d+$/.test(value??'')||!Number.isSafeInteger(amount)||amount<1||amount>max;
 return <BottomSheet snap={.82} title="Списание баллов" open={value!==null} onOpenChange={open=>{if(!open)close();}}>
   <form className="sheet-body cart-points-editor" onSubmit={event=>{
    event.preventDefault();
    if(invalid||busy)return;
    onApply(amount===max?undefined:amount);
    close();
   }}>
    <dl>
     {keys>0&&<div><dt>Баллы «Ключей»</dt><dd>{keys.toLocaleString('ru-RU')}</dd></div>}
     {hotel>0&&<div><dt>Баллы отеля</dt><dd>{hotel.toLocaleString('ru-RU')}</dd></div>}
    </dl>
    <Field label="Сколько баллов списать" inputMode="numeric" enterKeyHint="done" value={value??''}
     onFocus={e=>e.currentTarget.select()}
     onChange={e=>onInput(e.target.value.replace(/\s/g,''))}
     error={value&&invalid?'Введите целое число от 1 до '+max.toLocaleString('ru-RU'):undefined}
     hint="1 балл = 1 ₽"
     endAdornment={<button type="button" className="text-action" onClick={()=>onInput(String(max))}>Максимум</button>}/>
    <Button type="submit" disabled={busy||invalid}>Применить</Button>
   </form>
  </BottomSheet>;
}
