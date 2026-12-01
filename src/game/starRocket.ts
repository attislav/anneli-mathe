import {pick,randInt} from "./random";

export const FLIGHTS = 5;
export const LANDING_POINTS = 10;
export type Flight = {start:number;target:number;low:number;high:number;jumps:number[]};

export function rocketFlight(index:number):Flight {
  // Jeden Ausschnitt über zwanzig Einer auf derselben gut lesbaren Skala zeigen.
  const low = index === 0 ? 0 : randInt(1,8)*10;
  const forward = index === 0 || (index !== 1 && pick([true,false]));
  const distance = index < 2 ? randInt(4,9) : randInt(11,17);
  const smaller = low + randInt(0,20-distance);
  return {low,high:low+20,start:forward?smaller:smaller+distance,target:forward?smaller+distance:smaller,
    jumps:index<2?[-5,-1,1,5]:[-10,-5,-1,1,5,10]};
}
