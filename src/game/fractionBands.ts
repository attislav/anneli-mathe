import { pick, randInt } from "./random";
import type { FractionBandTask, Level } from "./types";

export function bandLengths(task: FractionBandTask, colored: number) {
  const piece = task.centimeters / task.parts;
  return { fine:colored*task.factor, piece, length:piece*colored };
}

export function fractionBands(level:Level):Omit<FractionBandTask,"id"|"skillId"|"level"> {
  const parts=pick(level===1?[2,3]:level<=3?[2,3,4]:[3,4,5,6]);
  const factor=level>=3 && parts<=4 ? pick([2,3]) : 2;
  const centimeters=parts*randInt(2,2+level*3);
  return {format:"fraction-bands",parts,factor,centimeters,
    question:"Kannst du auf zwei gleich langen Bändern gleich viel färben?",
    hint:"Vergleiche, wo deine Farbe endet. Beide Bänder beginnen links am selben Punkt.",
    solution:"Der farbige Abschnitt bleibt gleich lang. Je feiner du das Band einteilst, desto mehr Stücke brauchst du für denselben Anteil."};
}
