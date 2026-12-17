import {useEffect,useRef,useState,type ImgHTMLAttributes} from 'react';

// Native lazy loading can fetch several screens of a nested list or carousel.
// Observe the existing fixed-size image box, then keep the source on revisits.
const pending=new WeakMap<Element,()=>void>();
let observer:IntersectionObserver|undefined;
function observe(image:HTMLImageElement,load:()=>void){
 if(typeof IntersectionObserver==='undefined'){load();return;}
 const margin={rootMargin:'360px 180px',scrollMargin:'360px 180px'};
 const shared=observer??=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   pending.get(entry.target)?.();
   pending.delete(entry.target);
   shared.unobserve(entry.target);
  }
 },margin);
 pending.set(image,load);
 shared.observe(image);
 return ()=>{shared.unobserve(image);pending.delete(image);};
}

type Props=Pick<ImgHTMLAttributes<HTMLImageElement>,'className'|'width'|'height'|'draggable'|'style'> & {src:string;alt:string};
export function DeferredImage({src,...props}:Props){
 const ref=useRef<HTMLImageElement>(null);
 const [requested,setRequested]=useState(false);
 const [loaded,setLoaded]=useState<string>();
 useEffect(()=>{
  if(ref.current)return observe(ref.current,()=>setRequested(true));
 },[]);
 return <img {...props} ref={ref} decoding="async" src={requested?src:undefined}
  style={{...props.style,opacity:loaded===src?undefined:0}}
  onLoad={()=>setLoaded(src)} onError={()=>setLoaded(undefined)}/>;
}
