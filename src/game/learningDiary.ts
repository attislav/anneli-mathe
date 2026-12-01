import {LAB_TOPICS} from "./lab";
import {isPathSkill,pathSkillHref} from "./pathPractice";
import {LAB_TOPIC_IDS} from "./schoolSelection";
import {SKILLS} from "./skills";
import {todayKey,type SaveState} from "./state";
import {topicHref} from "./topicLink";

export type DiaryPeriod="today"|"yesterday"|"week";
type Entry={id:string;title:string;count:number;last:number;href:string|null};
export type DiaryDay={day:string;date:number;topics:Entry[];count:number};
function restartHref(id:string,save:SaveState){
  if(isPathSkill(save.grade,id))return pathSkillHref(id);
  const related=LAB_TOPIC_IDS.find(topic=>LAB_TOPICS[topic].skillId===id);
  return related?topicHref(related):null;
}
export function diaryDays(save:SaveState,period:DiaryPeriod,now=new Date()):DiaryDay[]{
  const first=new Date(now),end=new Date(now);
  first.setHours(0,0,0,0);end.setHours(0,0,0,0);
  first.setDate(first.getDate()-(period==="week"?6:period==="yesterday"?1:0));
  if(period!=="yesterday")end.setDate(end.getDate()+1);
  const startTime=first.getTime()/1000,endTime=end.getTime()/1000;
  const buckets=new Map<string,{date:number;topics:Map<string,Entry>;count:number}>();
  for(const row of save.log){
    if(!row||!Number.isFinite(row.t)||row.t<startTime||row.t>=endTime||row.t>Math.ceil(now.getTime()/1000)||!Object.hasOwn(SKILLS,row.s))continue;
    const date=new Date(row.t*1000),day=todayKey(date);
    const bucket=buckets.get(day)??{date:date.getTime(),topics:new Map<string,Entry>(),count:0};
    const topic=bucket.topics.get(row.s)??{id:row.s,title:SKILLS[row.s].title,count:0,last:0,href:restartHref(row.s,save)};
    topic.count++;topic.last=Math.max(topic.last,row.t);bucket.count++;
    bucket.topics.set(row.s,topic);buckets.set(day,bucket);
  }
  return [...buckets].sort(([a],[b])=>b.localeCompare(a)).map(([day,b])=>({day,date:b.date,count:b.count,
    topics:[...b.topics.values()].sort((a,b)=>b.last-a.last||a.title.localeCompare(b.title,"de"))}));
}
