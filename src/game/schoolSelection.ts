export const LAB_GROUPS = [
  { title: "Zahlen und Rechnen", topics: ["columnAdd", "columnSubtract", "targetSteps", "pairs", "dotWays", "countTrail", "sumGap", "queue", "twiceMore", "nearDoubles", "covered", "window", "middle", "pencils", "questionCards", "detective", "machine", "reverseChain", "wallLab", "packets", "split", "repack", "chocolate", "fractionBands", "bread", "portions", "claims", "methods", "family", "rest", "restPacking", "balance", "code", "swap", "numberWords", "roundReport", "estimateLine"] },
  { title: "Raum und Formen", topics: ["paperPunch", "viewpoint", "scaleMap", "pegs", "foldCorner", "shapeFamily", "growth", "ribbon", "folds", "tiles", "cubeNet", "rollCube", "cubes", "shadowBuild", "stamps", "tower", "route", "stairs", "map"] },
  { title: "Messen, Zeit und Geld", topics: ["tareScale", "rodMeasure", "stopwatch", "rope", "glueStrips", "parcels", "calibration", "walk", "boxes", "fence", "equalFence", "juice", "bus", "connection", "morning", "sharedTime", "calendar", "robotPace", "weekly", "monthLoan", "shopping", "shops", "groupRates", "exchange", "receipt"] },
  { title: "Daten und Sachsituationen", topics: ["weatherDiary", "attributes", "flagChain", "library", "wheelChance", "survey", "openVotes", "boundWords", "strips", "bag", "bagChances", "wheels", "recipe", "pictures", "crossTable", "chartScales", "questions", "ways", "clarify"] },
] as const;
export type LabTopic = typeof LAB_GROUPS[number]["topics"][number];
export const LAB_TOPIC_IDS = LAB_GROUPS.flatMap<LabTopic>(group => group.topics);

export function schoolTopics(value: unknown): LabTopic[] {
  if (!Array.isArray(value)) return [];
  const valid = value.filter((id): id is LabTopic => LAB_TOPIC_IDS.some(known => id === known));
  const unique = [...new Set(valid)].slice(0, 3);
  return unique.length >= 2 ? unique : [];
}

export function assignmentFromLink(values:string[]):LabTopic[]|null{
  if(values.length!==1 || values[0].length>120)return null;
  const ids=values[0].split(",");
  const valid=schoolTopics(ids);
  return valid.length>=2 && valid.length===ids.length ? valid : null;
}

export function assignmentHref(topics:LabTopic[]){
  const value=topics.join(",");
  return assignmentFromLink([value])?"/labor/schulauftrag/?themen="+encodeURIComponent(value):null;
}
