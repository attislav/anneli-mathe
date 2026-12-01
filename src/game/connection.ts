import {busTime} from "./busTable";
import {pick,randInt} from "./random";
import type {ConnectionTask,Level} from "./types";

export type Trip = {leave:number;arrive:number};
export type ConnectionPlan = {
  trains:Trip[]; buses:Trip[]; walk:number; deadline:number; delay:number; destination:string;
};
export type Ticket = {train:number;bus:number};

export function possibleBuses(plan:ConnectionPlan,train:number,delay=0) {
  const ride=plan.trains[train];
  if(!ride)return [];
  const ready=ride.arrive+delay+plan.walk;
  return plan.buses.flatMap((bus,index)=>bus.leave>=ready && bus.arrive<=plan.deadline ? [index] : []);
}

export function waitingMinutes(plan:ConnectionPlan,ticket:Ticket) {
  return plan.buses[ticket.bus].leave-plan.trains[ticket.train].arrive-plan.walk;
}

export function firstPlanIssue(plan:ConnectionPlan,ticket:Ticket,wait:string) {
  const train=plan.trains[ticket.train],bus=plan.buses[ticket.bus];
  if(!train||!bus)return "Wähle zuerst einen Zug und einen Anschlussbus.";
  const ready=train.arrive+plan.walk;
  if(bus.leave<ready)return `Nach der Ankunft um ${busTime(train.arrive)} Uhr brauchst du ${plan.walk} Minuten bis zur Haltestelle. Ist der Bus dann noch da?`;
  if(bus.arrive>plan.deadline)return `Der Termin beginnt um ${busTime(plan.deadline)} Uhr. Prüfe die Ankunft am Ziel.`;
  if(!/^\d+$/.test(wait)||Number(wait)!==waitingMinutes(plan,ticket))
    return "Gehe zuerst vom Gleis zur Haltestelle. Zähle erst von dort die Minuten bis zur Abfahrt.";
  return null;
}

export function changedPlanIssue(plan:ConnectionPlan,ticket:Ticket,prediction:boolean,alternative:number) {
  const options=possibleBuses(plan,ticket.train,plan.delay);
  if(options.includes(ticket.bus)!==prediction)return "Beginne mit der verspäteten Ankunft. Rechne den Fußweg dazu und vergleiche mit der Abfahrt deines ersten Busses.";
  if(options.length===0?alternative!==-1:!options.includes(alternative))
    return "Prüfe für jeden Bus beide Zeiten: Er muss nach deinem Fußweg erreichbar sein und spätestens zum Termin ankommen.";
  return null;
}

export function connection(level:Level):Omit<ConnectionTask,"id"|"skillId"|"level"> {
  const firstArrival = randInt(8,15)*60+pick([10,25,40,50,55]);
  const gap = level<=2?15:pick([8,10,12,15]);
  const walk = level<=2?5:pick([3,5,7,8]);
  const ride = level<=2?15:pick([12,15,18,20]);
  const trains = Array.from({length:level>=4?3:2},(_,i)=>{
    const arrive=firstArrival+i*gap;
    return {leave:arrive-ride,arrive};
  });
  const firstDeparture=firstArrival+walk+pick(level<=2?[0,5]:[0,2,4,6]);
  const busRide=level<=2?10:pick([10,12,15]);
  const buses=Array.from({length:level>=3?3:2},(_,i)=>{
    const leave=firstDeparture+i*gap;
    return {leave,arrive:leave+busRide};
  });
  const deadline=buses[level>=3&&pick([true,false])?1:buses.length-1].arrive+pick([0,5]);
  const delay=pick(level<=2?[5,10]:[3,5,8,12,15]);
  const destination=pick(["Museum","Sporthalle","Theater","Bücherei"]);
  const plan={trains,buses,walk,deadline,delay,destination};
  return {...plan,format:"connection",question:`Fahre mit Zug und Bus zum Ziel „${destination}“. Komm spätestens um ${busTime(deadline)} Uhr an.`,
    hint:`Addiere zur Ankunft des Zuges ${walk} Minuten Fußweg. Vergleiche dann Abfahrt und Ankunft der Busse.`,
    solution:"Im Fahrplan siehst du die verspätete Ankunft, die Zeit an der Haltestelle und den passenden Anschluss."};
}
