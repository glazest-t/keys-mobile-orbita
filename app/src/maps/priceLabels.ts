// Pixel coordinates relative to the map. Only labels move, never the hotel coordinates.
type Box={x:number;y:number;w:number;h:number};
type Label=Box&{id:string};
const gap=7;
const overlaps=(a:Box,b:Box)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+gap-0.01&&Math.abs(a.y-b.y)<(a.h+b.h)/2+gap-0.01;

export function priceLabelOffsets(labels:Label[],selected:string|undefined,width:number,height:number,controls:Box[]){
 const occupied=[...controls];
 const offsets=new Map<string,{dx:number;dy:number}>();
 const ordered=[...labels].sort((a,b)=>Number(b.id===selected)-Number(a.id===selected)||b.w-a.w);
 for(const label of ordered){
  const {x,y,w,h}=label;
  if(x<0||x>width||y<0||y>height)continue;
  let best:Box=label;
  const outside=x<w/2+5||x>width-w/2-5||y<h/2||y>height-h/2;
  if(outside||occupied.some(box=>overlaps(label,box))){
   // Look for the nearest free space beside another price or floating control.
   const xs=[x,w/2+6,width-w/2-6],ys=[y,h/2+6,height-h/2-6];
   for(const box of occupied){
    const sx=(w+box.w)/2+gap,sy=(h+box.h)/2+gap;
    xs.push(box.x-sx,box.x+sx);
    ys.push(box.y-sy,box.y+sy);
   }
   // Limit the visual displacement when the viewport is too crowded.
   let distance=175**2;
   for(const cy of ys)for(const cx of xs){
    const cost=(cx-x)**2+(cy-y)**2;
    if(cost>=distance||cx<w/2+5||cx>width-w/2-5||cy<h/2||cy>height-h/2)continue;
    const candidate={x:cx,y:cy,w,h};
    if(occupied.some(box=>overlaps(candidate,box)))continue;
    best=candidate;
    distance=cost;
   }
  }
  occupied.push(best);
  offsets.set(label.id,{dx:best.x-x,dy:best.y-y});
 }
 return offsets;
}
