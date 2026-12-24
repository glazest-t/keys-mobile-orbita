import type {Program} from './sanatorium.ts';
import type {Search} from './model.ts';
import {sourceProgramContent} from './sourceVouchers.ts';

// TravelLine 23199, 23.12.2026. Суммы на гостя за ночь в копейках, скидка уже учтена.
// Два взрослых, а в семейном поиске ещё ребёнок 8 лет. Порядок в строке:
// взрослый, взрослый по раннему тарифу, ребёнок, ребёнок по раннему тарифу.
type Prices=Record<string,[number,number,number?,number?]>;
const beshtau:Prices={
 light:[945000,892500,603000,670000],rest:[1035000,977500,660600,623900],
 health:[1125000,1062500,717300,677450],anti:[1260000,1190000],reset:[1080000,1020000],
 women:[1215000,1147500],men:[1215000,1147500],diabetes:[1215000,1147500],balance:[1395000,1317500],
};
// На 11 января в «Джуниоре» с двуспальной кроватью доступен вид на Железную.
const zheleznaya:Prices={
 light:[1035000,0,660600],rest:[1125000,0,717300],health:[1215000,0,774900],
 anti:[1350000,0],women:[1305000,0],men:[1305000,0],diabetes:[1305000,0],balance:[1485000,0],
};
const familyTwo:Prices={
 light:[1336500,1262300],rest:[1435500,1355750],health:[1534500,1449250],
 anti:[1683000,1589500],reset:[1485000,1402500],women:[1633500,1542750],
 men:[1633500,1542750],diabetes:[1633500,1542750],balance:[1831500,1729750],
};
const familyThree:Prices={
 light:[1215000,1147500,1033200,975800],rest:[1305000,1232500,1109700,1048050],
 health:[1395000,1317500,1186200,1120300],anti:[1530000,1445000],reset:[1350000,1275000],
 women:[1485000,1402500],men:[1485000,1402500],diabetes:[1215000,1147500],balance:[1665000,1572500],
};

export function sourceSample(search:Search){
 if(search.adults!==2||search.childrenAges.length>1||search.childrenAges.some(age=>age!==8))return;
 if(search.checkIn==='2027-01-11'&&search.checkOut==='2027-01-21')return 'january';
 if(search.checkIn==='2027-02-01'&&['2027-02-05','2027-02-08','2027-02-11'].includes(search.checkOut))return 'february';
}

export function sourceOffers(programs:Program[],search:Search,roomId?:string):Program[]{
 const sample=sourceSample(search);
 if(!sample)return programs;
 const prices=roomId==='istochnik-family'?(search.childrenAges.length?familyThree:familyTwo):
  roomId==='istochnik-double'&&sample==='january'?zheleznaya:beshtau;
 return programs.flatMap(p=>{
  const amounts=prices[p.id];
  if(!amounts)return [p];
  const rate=(early:boolean):Program=>{
   const fullPayment=early&&['rest','health','men','women','diabetes'].includes(p.id);
   const discount=early?15:10;
   // В форме у «Лайт» на дополнительном месте в Джуниоре скидки по раннему тарифу нет.
   const childDiscount=early&&p.id==='light'&&prices===beshtau?0:discount;
   return {...p,...sourceProgramContent(early?'early-'+p.id:p.id),
    offer:{baseId:p.id,early,fullPayment,discount,childDiscount},
    night:amounts[early?1:0],childNight:amounts[early?3:2],
    week:undefined,first:undefined,childWeek:undefined};
  };
  return sample==='february'?[rate(true),rate(false)]:[rate(false)];
 });
}
