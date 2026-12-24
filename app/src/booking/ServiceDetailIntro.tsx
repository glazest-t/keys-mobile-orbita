import {stayServicePhotos} from './servicePhotos';
import {tripEditorialText} from '../../../prototype/domain/tripEditorialText.mjs';
import './mobile-service-details.css';

// Presentation only: availability and pricing stay in the service domain models.
const content:Record<string,{image:string;description:string}>={
 buffet:{image:stayServicePhotos['breakfast-buffet'],get description(){return tripEditorialText("ПР-125", 'Горячие блюда, свежая выпечка, фрукты и напитки в ресторане отеля. Приходите в любое время в часы завтрака.', "Горячие блюда, свежая выпечка, фрукты и напитки в ресторане. Приходите в любое время в часы завтрака");}},
 room:{image:stayServicePhotos['breakfast'],get description(){return tripEditorialText("ПР-126", 'Круассан, омлет, фрукты и кофе с доставкой в номер. Выберите дату, количество гостей и удобное время доставки.', "Круассан, омлет, фрукты и кофе с доставкой в номер. Выберите дату, количество гостей и удобное время доставки");}},
 spa:{image:stayServicePhotos['spa'],get description(){return tripEditorialText("ПР-127", 'Два часа отдыха: термальная зона и массаж. Выберите дату и время начала программы.', "Два часа отдыха: термальная зона и массаж. Выберите дату и время начала программы");}},
 early:{image:stayServicePhotos['early'],get description(){return tripEditorialText("ПР-128", 'Заселитесь раньше стандартного времени. Здесь доступны только часы, которые отель уже может предложить.', "Заселитесь раньше стандартного времени. Показаны только доступные часы");}},
 late:{image:stayServicePhotos['late'],get description(){return tripEditorialText("ПР-129", 'Останьтесь в номере дольше в день отъезда. Выберите доступное время выезда — услуга сразу добавится в бронь.', "Останьтесь в номере дольше в день отъезда. Выберите доступное время выезда — услуга сразу добавится в бронь");}},
 food:{image:stayServicePhotos['food'],get description(){return tripEditorialText("ПР-130", 'Выберите блюда из меню, затем укажите дату и время доставки.', "Выберите блюда из меню, затем укажите дату и время доставки");}},
 cleaning:{image:stayServicePhotos['cleaning'],get description(){return tripEditorialText("ПР-131", 'Выберите вид уборки и удобное время — сотрудники подготовят ваш номер.', "Выберите вид уборки и удобное время — сотрудники подготовят ваш номер");}},
 towels:{image:stayServicePhotos['towels'],get description(){return tripEditorialText("ПР-132", 'Свежие полотенца, бельё и необходимые мелочи с доставкой в номер. Укажите нужное количество и время.', "Свежие полотенца, бельё и необходимые мелочи с доставкой в номер. Укажите нужное количество и время");}},
 pillow:{image:stayServicePhotos['pillow'],get description(){return tripEditorialText("ПР-133", 'Выберите комфортную для вас подушку и время доставки в номер.', "Выберите подушку и время доставки в номер");}},
 cot:{image:stayServicePhotos['cot'],get description(){return tripEditorialText("ПР-134", 'Подготовим детскую кроватку в вашем номере. Выберите дату и время, к которому она понадобится.', "Подготовим детскую кроватку в вашем номере. Выберите дату и время");}},
 transfer:{image:stayServicePhotos['transfer'],get description(){return tripEditorialText("ПР-135", 'Поездка от отеля до аэропорта. Выберите дату и время подачи автомобиля.', "Поездка до аэропорта. Выберите дату и время подачи машины");}},
 parking:{image:stayServicePhotos['parking'],get description(){return tripEditorialText("ПР-136", 'Место для вашего автомобиля на парковке отеля. Укажите дату и время прибытия.', "Место для вашей машины на парковке. Укажите дату и время прибытия");}},
 other:{image:stayServicePhotos['other'],get description(){return tripEditorialText("ПР-137", 'Расскажите, какая помощь вам нужна. При необходимости приложите фото — оно поможет сотрудникам разобраться в запросе.', "Расскажите, какая помощь вам нужна. Если нужно, добавьте фото");}},
};
export function ServiceDetailIntro({kind,description,image}:{kind:string;description?:string;image?:string}){
 const item=content[kind]||content.other,src=image||item.image;
 return <div className="service-detail-intro">
  <img className="service-detail-cover" src={import.meta.env.BASE_URL+src} alt=""/>
  <p>{description||item.description}</p>
 </div>;
}
