export const ratingSkills = {
  freunde10:"Zahlen zur 10 oder 20 ergänzen",
  plus20:"Bis 20 addieren und subtrahieren",
  zehnerEiner:"Zahlen mit Zehnern und Einern legen, lesen und verändern",
  verteilen:"Eine Menge gerecht aufteilen",
  uhrLesen:"Uhrzeiten ablesen",
  einkaufen:"Mit Geld einkaufen",
  lineal:"Am Lineal Längen ablesen und Strecken zeichnen",
  rasterwege:"Wege auf einem Raster verfolgen",
  strichliste:"Strichlisten lesen",
} as const;
export type RatingSkill=keyof typeof ratingSkills;
export const ratingSkillIds=Object.keys(ratingSkills) as RatingSkill[];
export type ParentRating="familiar"|"practice";
export type ParentRatings=Partial<Record<RatingSkill,ParentRating>>;
export function normalizeRatings(value:unknown):ParentRatings {
  const result:ParentRatings={};
  if(!value||typeof value!=="object"||Array.isArray(value))return result;
  for(const id of ratingSkillIds){
    if(!Object.prototype.hasOwnProperty.call(value,id))continue;
    const rating=(value as Record<string,unknown>)[id];
    if(rating==="familiar"||rating==="practice")result[id]=rating;
  }
  return result;
}
