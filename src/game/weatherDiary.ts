import { pick, randInt, shuffle } from "./random";
import type { Level, WeatherTask } from "./types";

export const weatherDays = ["Montag", "Dienstag", "Mittwoch"] as const;

export function compareDays(days: WeatherTask["days"]) {
  const highs = days.map(day => day.noon);
  const changes = days.map(day => day.noon - day.morning);
  return { warmest: highs.indexOf(Math.max(...highs)), strongest: changes.indexOf(Math.max(...changes)), changes };
}

export function weatherDiary(level: Level): Omit<WeatherTask, "id" | "skillId" | "level"> {
  const base = randInt(1, 6 + level);
  const rise = randInt(3, 5 + level);
  const smaller = randInt(1, rise - 1);
  const warmNoon = pick([base + rise + randInt(1, 4), base + rise - randInt(1, rise - 1)]);
  const coldDay = pick([true,false]);
  const thirdNoon = coldDay ? randInt(0, base - 1) : base + randInt(0, rise - 1);
  const thirdMorning = coldDay ? randInt(thirdNoon,base-1) : thirdNoon + randInt(0, level + 1);
  const days = shuffle([
    { morning: base, noon: base + rise },
    { morning: warmNoon - smaller, noon: warmNoon },
    { morning: thirdMorning, noon: thirdNoon },
  ]);
  const jump = randInt(1, 3 + level);
  const change = pick([jump,-jump]);
  const morning = randInt(jump, 30 - jump);
  return { format: "weather-diary", days, thursdayNoon: morning + change, thursdayChange: change,
    question: "Was kannst du im Wettertagebuch unserer Klasse entdecken?",
    hint: "Schau für den wärmsten Mittag nur in die Mittagsspalte. Für eine Erwärmung brauchst du beide Messungen eines Tages.",
    solution: "Die Mittagstemperatur und die Veränderung seit dem Morgen beantworten zwei verschiedene Fragen." };
}
