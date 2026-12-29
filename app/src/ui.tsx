import {usePrototypeIcons} from './usePrototypeIcons';
import {iconAsset,isColorIcon} from './iconAssets';
import {useDesktopDialog} from './dialogActions';
import './list-components.css';
import './status-badge.css';
import './header-actions.css';
import './icon-color.css';
import {type ReactNode,type ComponentProps,type CSSProperties, useId} from 'react';
import {KeyboardInput,useKeyboard} from './mobile';
function keepFieldFocus(event:{preventDefault:()=>void}){if(document.activeElement instanceof HTMLInputElement||document.activeElement instanceof HTMLTextAreaElement)event.preventDefault();}
export function Icon({name,size=24,inheritColor=false,outline=false}:{name:string;size?:number;inheritColor?:boolean;outline?:boolean}){
 // Outline controls presentation, never substitutes the approved atlas with the old set.
 const variant=usePrototypeIcons(),src=iconAsset(name,variant),colored=isColorIcon(name,variant);
 const style={display:'inline-block',width:size,height:size,'--icon-image':`url("${src}")`} as CSSProperties;
 if(colored)return <span className="k-icon k-icon-artwork" aria-hidden="true" style={style}/>;
 if(inheritColor||variant==='new'||outline)return <span className={'k-icon'+(inheritColor?'':' k-icon-contour')} aria-hidden="true" style={{...style,...(inheritColor?{color:'inherit'}:outline?{color:'var(--theme-icon,var(--k-action-primary,#2f5bff))'}:{}),backgroundColor:'currentColor',mask:`url("${src}") center / contain no-repeat`}}/>;
 return <span className="k-icon k-icon-default" aria-hidden="true" style={style}/>;
}
export function Mark(){return <img src="/brand/assets/logo/mark-cobalt-ui.svg" width="28" height="28" alt="Ключи"/>;}
export function StatusBadge({children,tone='neutral',icon='info',className=''}:{children:ReactNode;tone?:'neutral'|'success'|'warning'|'info'|'error';icon?:string|null;className?:string}){return <span className={`k-status k-status--${tone} ${className}`}>{icon&&<Icon name={icon} size={14} inheritColor/>}<span className="k-status-label">{children}</span></span>;}
export function Button({children,variant='primary',busy=false,busyLabel='Подождите',success=false,dismissOnly=false,keepFocusOnTouch=true,...props}:ComponentProps<'button'>&{variant?:'primary'|'secondary'|'ghost'|'danger';busy?:boolean;busyLabel?:string;success?:boolean;dismissOnly?:boolean;keepFocusOnTouch?:boolean}){const desktopDialog=useDesktopDialog();if(desktopDialog&&dismissOnly)return null;const buttonVariant=desktopDialog?(variant==='ghost'?'secondary':variant==='danger'?'primary':variant):variant;return <button {...props} onPointerDown={e=>{
 // WebKit can suppress the click if touch pointerdown is cancelled while editing a field.
 if(keepFocusOnTouch||e.pointerType!=='touch')keepFieldFocus(e);
 props.onPointerDown?.(e);
}} disabled={props.disabled||busy||success} aria-busy={busy||undefined} className={`k-button ${buttonVariant} ${success?'is-success':''} ${props.className||''}`}>{busy?<><span className="k-spinner"/>{busyLabel}</>:<>{success&&<span className="button-success-icon"><Icon name="check" size={20} inheritColor/></span>}{children}</>}</button>;}
export function RadioMark({checked}:{checked:boolean}){const variant=usePrototypeIcons();return checked&&variant==='new'?<Icon name="ui-radio" size={20}/>:<span className={'radio-dot '+(checked?'checked':'')} aria-hidden="true"/>;}
export function IconButton({name,label,onClick,disabled=false,inheritColor=false,outline=false,mirrored=false}:{name:string;label:string;onClick:()=>void;disabled?:boolean;inheritColor?:boolean;outline?:boolean;mirrored?:boolean}){
 return <button className={'k-icon-button'+(mirrored?' k-icon-button-mirrored':'')} disabled={disabled} aria-label={label} onPointerDown={keepFieldFocus} onClick={onClick}><Icon name={name} size={20} inheritColor={inheritColor} outline={outline}/></button>;
}
export function Field({label,error,hint,prefix,endAdornment,...props}:ComponentProps<typeof KeyboardInput>&{label:string;error?:string;hint?:string;prefix?:string;endAdornment?:ReactNode}){
 const id=useId(),keyboard=useKeyboard();return <div className="k-field"><label htmlFor={id}>{label}</label><div className={`k-field-box ${error?'invalid':''}`}>{prefix&&<span className="field-prefix">{prefix}</span>}<KeyboardInput {...props} id={id} aria-invalid={!!error} aria-describedby={error||hint?id+'-help':undefined} onBlur={e=>{if(!(e.relatedTarget instanceof HTMLInputElement||e.relatedTarget instanceof HTMLTextAreaElement))keyboard.hide();props.onBlur?.(e);}}/>{endAdornment}</div>{(error||hint)&&<p id={id+'-help'} className={error?'field-error':'field-hint'} role={error?'alert':undefined}>{error||hint}</p>}</div>;
}
export function Empty({icon,illustration,title,children,action,outline=true}:{icon:string;illustration?:string;title:string;children:ReactNode;action?:ReactNode;outline?:boolean}){return <section className={"k-empty"+(illustration?" k-empty-illustrated":"")}>{illustration?<img className="k-empty-art" src={illustration} alt="" width="180" height="168" draggable={false}/>:<span className="icon-tile"><Icon name={icon==='heart'?'favorite-outline':icon} outline={outline}/></span>}<h2>{title}</h2><p>{children}</p>{action}</section>;}
export function Row({icon,iconSize=22,title,subtitle,onClick,danger=false}:{
 icon:string;iconSize?:number;title:ReactNode;subtitle?:string;onClick:()=>void;danger?:boolean;
}){
 return <button className={`k-row k-list-row ${danger?'danger-text':''}`} onPointerDown={keepFieldFocus} onClick={onClick}>
  <span className="icon-tile"><Icon name={icon} size={iconSize} inheritColor/></span>
  <span><strong>{title}</strong>{subtitle&&<small>{subtitle}</small>}</span>
  <Icon name="chevron-right" size={18} inheritColor/>
 </button>;
}
export function Switch({checked,onChange,children,disabled=false,labelledBy}:{checked:boolean;onChange:(checked:boolean)=>void;children?:ReactNode;disabled?:boolean;labelledBy?:string}){
 return <button type="button" role="switch" aria-checked={checked} aria-labelledby={labelledBy} disabled={disabled} className="switch-row" onPointerDown={keepFieldFocus} onClick={()=>onChange(!checked)}>{children}<span aria-hidden="true" className={'switch '+(checked?'on':'')}/></button>;
}

export function ServiceTile({icon,children,...props}:ComponentProps<'button'>&{icon:string;children:ReactNode}){return <button {...props} className={`k-service-tile ${props.className||''}`}><span className="icon-tile"><Icon name={icon} size={22} inheritColor/></span><span className="service-tile-label">{children}</span></button>;}
