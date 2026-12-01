import {pick,randInt} from "./random";
import type {DataRow,Level,ScaleChartTask} from "./types";

export type ScaleChart = {step:number;rows:DataRow[]};
export type ScaleCharts = {charts:[ScaleChart,ScaleChart];target:number};
export const GRID_HEIGHT=8;
const fruit:DataRow[]=[
  {label:"Äpfel",icon:"apfel",value:0},{label:"Birnen",icon:"birne",value:0},
  {label:"Bananen",icon:"banane",value:0},{label:"Kirschen",icon:"kirsche",value:0},
];

export function chartAmounts(task:ScaleCharts){
  return task.charts.map(chart=>chart.rows[task.target].value);
}
export function chartWinner(task:ScaleCharts){
  const [monday,tuesday]=chartAmounts(task);
  return monday===tuesday?"gleich":monday>tuesday?"Montag":"Dienstag";
}
export function checkChartReading(task:ScaleCharts,entries:string[],choice:string){
  const values=chartAmounts(task);
  const mismatch=values.findIndex((value,i)=>!/^\d+$/.test(entries[i]??"")||Number(entries[i])!==value);
  if(mismatch>=0)return `Lies die Skala für ${mismatch===0?"Montag":"Dienstag"}. Jeder Schritt nach oben zählt ${task.charts[mismatch].step}.`;
  return choice===chartWinner(task)?null:"Vergleiche deine beiden Zahlen. Wenn sie gleich sind, gab es an beiden Tagen gleich viele.";
}
export function checkRedraw(task:ScaleCharts,cells:number){
  return Number.isInteger(cells)&&cells>=0&&cells<=GRID_HEIGHT&&cells*task.charts[0].step===chartAmounts(task)[1];
}

export function chartScales(level:Level):Omit<ScaleChartTask,"id"|"skillId"|"level">{
  const small=level<=2?1:level===3?2:pick([2,5]);
  const steps=level===1||pick([true,false])?[small,2*small]:[2*small,small];
  type Pair={left:number;right:number};
  const cases:Record<"equal"|"sameHeight"|"reversed"|"other"|"empty",Pair[]>={equal:[],sameHeight:[],reversed:[],other:[],empty:[]};
  for(let a=0;a<=GRID_HEIGHT;a++)for(let b=0;b<=GRID_HEIGHT;b++){
    const left=a*steps[0],right=b*steps[1];
    if(right%steps[0]!==0||right/steps[0]>GRID_HEIGHT||(a===0&&b===0))continue;
    const kind=a*b===0?"empty":left===right?"equal":a===b?"sameHeight":Math.sign(a-b)!==Math.sign(left-right)?"reversed":"other";
    cases[kind].push({left,right});
  }
  const available=level===1?[cases.equal,cases.sameHeight,cases.reversed,cases.other]:Object.values(cases);
  const pair=pick(pick(available));
  const first=pick(fruit),second=pick(fruit.filter(row=>row!==first));
  const target=randInt(0,1);
  function chart(day:0|1):ScaleChart{
    const step=steps[day];
    return {step,rows:[first,second].map((row,i)=>({...row,value:i===target?(day===0?pair.left:pair.right):randInt(1,GRID_HEIGHT)*step}))};
  }
  const charts:[ScaleChart,ScaleChart]=[chart(0),chart(1)];
  const label=charts[0].rows[target].label;
  const winner=chartWinner({charts,target});
  return {format:"chart-scales",charts,target,
    question:`Der Obststand vergleicht Montag und Dienstag. An welchem Tag wurden mehr ${label} verkauft?`,
    hint:"Schau bei jedem Bild auf die Zahlen links. Wie viel zählt dort ein Kästchen?",
    solution:`Montag: ${pair.left} Stück. Dienstag: ${pair.right} Stück. ${winner==="gleich"?"Beide Mengen sind gleich.":winner+" hat mehr."} Auf der Montagsskala braucht die Dienstagssäule ${pair.right/steps[0]} Kästchen.`};
}
