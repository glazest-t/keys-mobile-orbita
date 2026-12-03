const rubleFormatter=new Intl.NumberFormat('ru-RU',{
 style:'currency',
 currency:'RUB',
 maximumFractionDigits:0,
});

export function roundToRubles(minor:number){
 const rubles=Math.round(Math.abs(minor)/100);
 return minor<0&&rubles!==0?-rubles:rubles;
}

export function formatMoney(minor:number){
 return rubleFormatter.format(roundToRubles(minor));
}
