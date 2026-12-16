import {PDFDocument,PageSizes,popGraphicsState,pushGraphicsState,rgb,setLineWidth,setStrokingColor,setTextRenderingMode,TextRenderingMode} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import type {VoucherRow} from './voucherData.ts';

const ink=rgb(.20,.23,.26),blue=rgb(.08,.34,.69),sky=rgb(.89,.93,.98),gray=rgb(.94,.95,.96),grid=rgb(.8,.82,.84);
const [width,height]=PageSizes.A4;
const left=65,span=width-left*2;

export async function makeVoucherPdf(pages:VoucherRow[][],fontBytes:ArrayBuffer|Uint8Array,mapBytes:ArrayBuffer|Uint8Array){
 const pdf=await PDFDocument.create();
 pdf.setTitle('Подтверждение брони');
 pdf.setAuthor('Ключи');
 pdf.setLanguage('ru-RU');
 pdf.registerFontkit(fontkit);
 const font=await pdf.embedFont(fontBytes,{subset:true});
 const map=await pdf.embedPng(mapBytes);
 const wrap=(value:string,limit:number,size:number)=>{
  const lines:string[]=[];
  for(const para of value.split('\n')){
   let line='';
   for(const word of para.split(' ')){
    const next=line?line+' '+word:word;
    if(line&&font.widthOfTextAtSize(next,size)>limit){lines.push(line);line=word;}
    else line=next;
   }
   lines.push(line);
  }
  return lines;
 };
 for(const rows of pages){
  const page=pdf.addPage([width,height]);
  let y=height-32;
  function text(value:string,x:number,baseline:number,size:number,bold=false,color=ink){
   if(bold)page.pushOperators(pushGraphicsState(),setStrokingColor(color),setLineWidth(size*.032),setTextRenderingMode(TextRenderingMode.FillAndOutline));
   page.drawText(value,{x,y:baseline,size,font,color});
   if(bold)page.pushOperators(popGraphicsState());
  }
  function line(value:string,size=10,bold=false,color=ink){
   for(const part of wrap(value,span,size)){
    text(part,left,y-size,size,bold,color);
    y-=size*1.35;
   }
  }
  for(const [index,{kind,cells}] of rows.entries()){
   const first=cells[0];
   switch(kind){
    case 'cover':
    case 'footer':{
     const header=kind==='cover';
     const sizes=header?[18,13,10,10]:[10,10,10,10];
     const h=24+cells.reduce((sum,c,i)=>sum+wrap(c,span,sizes[i]).length*sizes[i]*1.35+4,0);
     if(!header)y-=16;
     page.drawRectangle({x:left-13,y:y-h,width:span+26,height:h,color:header?sky:gray});
     if(header)page.drawRectangle({x:left-13,y:y-2,width:span+26,height:2,color:blue});
     y-=12;
     cells.forEach((value,i)=>{line(value,sizes[i],header?i===1:i===0);y-=4;});
     y-=12;
     break;
    }
    case 'label':y-=14;line(first.toUpperCase(),10,true);y-=5;break;
    case 'heading':
    case 'hotel':line(first,14,kind==='hotel',kind==='hotel'?blue:ink);y-=7;break;
    case 'notice':y-=10;line(first,10,true);y-=3;break;
    case 'text':y-=rows[index-1]?.kind==='field'?20:3;line(first);y-=6;break;
    case 'rule':
     y-=15;
     page.drawLine({start:{x:left,y},end:{x:left+span,y},color:rgb(.66,.7,.76),thickness:.8,dashArray:[4,4]});
     y-=15;
     break;
    case 'map':
     y-=span/3+10;
     page.drawImage(map,{x:left,y,width:span,height:span/3});
     break;
    default:{
     const plain=kind==='contact',stay=kind==='stay',strong=kind==='room'||kind==='total';
     const size=kind==='total'?11:10;
     const pad=plain?0:8;
     const fractions=cells.length===1?[1]:stay?[.26,.26,.16,.15,.17]:
      kind==='cost'?[.40,.32,.28]:kind==='field'||plain?[.30,.70]:[.67,.33];
     const columns=cells.map((c,i)=>wrap(c,span*fractions[i]-2*pad,size));
     const h=Math.max(...columns.map(c=>c.length))*size*1.3+(plain?3:8);
     if(kind==='room'&&y<height-32)y-=10;
     if(!plain)page.drawRectangle({x:left,y:y-h,width:span,height:h,borderColor:grid,borderWidth:.55,
      color:kind==='total'?sky:stay||kind==='balance'||kind==='room'?gray:undefined});
     let x=left;
     columns.forEach((parts,i)=>{
      const w=span*fractions[i];
      if(stay&&i)page.drawLine({start:{x,y},end:{x,y:y-h},thickness:.5,color:grid});
      const right=i>0&&i===cells.length-1&&!plain&&!stay&&kind!=='field';
      parts.forEach((s,j)=>{
       const bold=strong||(stay&&j===1)||(kind==='balance'&&i===0)||(kind==='field'&&i===1&&parts.length===1);
       text(s,right?x+w-pad-font.widthOfTextAtSize(s,size):x+pad,y-(plain?1:4)-size-j*size*1.3,size,bold);
      });
      x+=w;
     });
     y-=h;
    }
   }
  }
  // Fit long rate descriptions on their sheet without breaking a table across pages.
  if(y<32){
   const scale=(height-64)/(height-32-y);
   page.scaleContent(scale,scale);
   page.translateContent(width*(1-scale)/2,(height-32)*(1-scale));
  }
 }
 return pdf.save();
}
