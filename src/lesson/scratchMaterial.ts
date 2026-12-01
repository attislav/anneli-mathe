export type PlaceCounts = [number,number,number];
export type PlaceMove = { kind:"add"|"remove";place:0|1|2 } | {kind:"bundle"|"unbundle";lower:0|1};
export const placeNames=["Einer","Zehner","Hunderter"] as const;
export function placeTotal(counts:PlaceCounts){return counts[0]+counts[1]*10+counts[2]*100;}
export function movePlaces(counts:PlaceCounts,move:PlaceMove):PlaceCounts|null {
  const next:PlaceCounts=[...counts];
  switch(move.kind){
    case "add":
      if(placeTotal(counts)+10**move.place>1000)return null;
      next[move.place]++;break;
    case "remove":
      if(counts[move.place]<1)return null;
      next[move.place]--;break;
    case "bundle":
      if(counts[move.lower]<10)return null;
      next[move.lower]-=10;next[move.lower+1]++;break;
    case "unbundle":
      if(counts[move.lower+1]<1)return null;
      next[move.lower+1]--;next[move.lower]+=10;break;
  }
  return next;
}
