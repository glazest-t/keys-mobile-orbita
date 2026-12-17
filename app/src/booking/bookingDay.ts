// The demo catalogue uses Moscow time for arrival, cancellation and service hours.
const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'});
export function bookingDay(at:number|Date=Date.now()){
 return calendar.format(at);
}
