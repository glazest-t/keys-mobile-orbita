const dayMs=86_400_000;

export const demoStayDates={checkIn:'2026-11-13',checkOut:'2026-11-15'};

export function upcomingDemoStayDates(now:number,dates=demoStayDates){
 if(now<Date.parse(dates.checkIn+'T15:00:00+03:00'))return dates;
 const duration=Date.parse(dates.checkOut)-Date.parse(dates.checkIn);
 const checkIn=new Date(now+7*dayMs).toLocaleDateString('en-CA',{timeZone:'Europe/Moscow'});
 const checkOut=new Date(Date.parse(checkIn)+duration).toISOString().slice(0,10);
 return {checkIn,checkOut};
}
