const reviewPlural=new Intl.PluralRules('ru');
export function formatReviewCount(count:number){
 const form=reviewPlural.select(count);
 return `${count.toLocaleString('ru-RU')} ${form==='one'?'отзыв':form==='few'?'отзыва':'отзывов'}`;
}

export function ratingTone(value:number|string){const n=Number(String(value).replace(',','.'));return n>=4?'good':n>=3?'average':'poor';}
