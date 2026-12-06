/**
 * Планирование дня: визиты и доступность медсестёр (моки).
 * После подключения БД — выборка visits на дату + смены персонала.
 */

export type PlannedVisit = {
  id: string;
  time: string;
  /** Длительность в минутах — нужна, чтобы видеть наложения. */
  durationMin: number;
  client: string;
  program: string;
  district: string;
  okrug: "Центр" | "Запад" | "Юг" | "Север";
  /** Кому назначен визит; null — бригада ещё не назначена. */
  nurse: string | null;
  status: "done" | "enroute" | "confirmed" | "unassigned";
};

export type NurseShift = {
  id: string;
  name: string;
  okrug: PlannedVisit["okrug"];
  /** Часы смены (начало и конец, целые часы). */
  from: number;
  to: number;
  note?: string;
};

export const DAY_LABEL = "21 июня, воскресенье";

/** Рабочее окно планировщика. */
export const DAY_START = 9;
export const DAY_END = 21;

export const PLANNED_VISITS: PlannedVisit[] = [
  { id: "p1", time: "09:00", durationMin: 60, client: "Александр М.", program: "Энергия+", district: "Пресненский", okrug: "Центр", nurse: "Ольга К.", status: "done" },
  { id: "p2", time: "12:00", durationMin: 60, client: "Елена В.", program: "Иммунитет", district: "Хамовники", okrug: "Центр", nurse: "Ирина С.", status: "enroute" },
  { id: "p3", time: "14:30", durationMin: 60, client: "Александр М.", program: "Энергия+", district: "Пресненский", okrug: "Центр", nurse: "Ольга К.", status: "confirmed" },
  { id: "p4", time: "17:00", durationMin: 70, client: "Марина К.", program: "Красота", district: "Арбат", okrug: "Центр", nurse: null, status: "unassigned" },
  { id: "p5", time: "19:30", durationMin: 60, client: "Сергей П.", program: "Детокс", district: "Тверской", okrug: "Центр", nurse: "Анна Л.", status: "confirmed" },
  { id: "p6", time: "15:00", durationMin: 60, client: "Ольга Н.", program: "Ясность", district: "Кунцево", okrug: "Запад", nurse: "Мария Д.", status: "confirmed" },
  { id: "p7", time: "18:00", durationMin: 60, client: "Дмитрий Р.", program: "Энергия+", district: "Чертаново", okrug: "Юг", nurse: null, status: "unassigned" },
];

export const NURSE_SHIFTS: NurseShift[] = [
  { id: "n1", name: "Ольга К.", okrug: "Центр", from: 8, to: 18 },
  { id: "n2", name: "Ирина С.", okrug: "Центр", from: 10, to: 20 },
  { id: "n3", name: "Анна Л.", okrug: "Центр", from: 14, to: 22 },
  { id: "n4", name: "Мария Д.", okrug: "Запад", from: 9, to: 19 },
  { id: "n5", name: "Татьяна В.", okrug: "Юг", from: 12, to: 22, note: "дежурная" },
];

export const OKRUGS: PlannedVisit["okrug"][] = ["Центр", "Запад", "Юг", "Север"];

/** Время «ЧЧ:ММ» → часы с дробной частью. */
export function toHours(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h + m / 60;
}

/** Свободна ли медсестра в момент визита: попадает в смену и не занята другим визитом. */
export function isNurseAvailable(
  nurse: NurseShift,
  visit: PlannedVisit,
  visits: PlannedVisit[],
): boolean {
  const start = toHours(visit.time);
  const end = start + visit.durationMin / 60;
  if (start < nurse.from || end > nurse.to) return false;

  return !visits.some((v) => {
    if (v.id === visit.id || v.nurse !== nurse.name) return false;
    const vs = toHours(v.time);
    const ve = vs + v.durationMin / 60;
    return start < ve && vs < end; // пересечение интервалов
  });
}
