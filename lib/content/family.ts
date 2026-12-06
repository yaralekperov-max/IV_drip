/**
 * Семейный доступ (моки).
 *
 * 152-ФЗ, важное ограничение: близкий — это отдельный субъект персональных данных.
 * Поэтому:
 *  - добавление требует его подтверждения (код на его номер), а не просто ввода данных;
 *  - в своём кабинете вы видите визиты и платежи, которые оформили для него,
 *    и НЕ видите его анализы, биомаркеры и рекомендации врача — медданные остаются
 *    только в его собственном кабинете;
 *  - доступ можно отозвать с любой стороны.
 */

export type FamilyStatus = "active" | "pending" | "declined";

export type FamilyMember = {
  id: string;
  name: string;
  relation: string;
  phoneMasked: string;
  status: FamilyStatus;
  /** Сколько визитов вы оформили для этого человека. */
  visitsBooked: number;
  addedAt: string;
};

export const FAMILY_LABELS: Record<FamilyStatus, string> = {
  active: "доступ подтверждён",
  pending: "ждём подтверждения",
  declined: "отклонено",
};

export const FAMILY: FamilyMember[] = [
  {
    id: "f1",
    name: "Морозова Ирина",
    relation: "супруга",
    phoneMasked: "+7 916 ••• •• 18",
    status: "active",
    visitsBooked: 3,
    addedAt: "2 июня",
  },
  {
    id: "f2",
    name: "Морозов Виктор",
    relation: "отец",
    phoneMasked: "+7 903 ••• •• 74",
    status: "pending",
    visitsBooked: 0,
    addedAt: "20 июля",
  },
];

export const RELATIONS = ["супруг(а)", "родитель", "ребёнок (18+)", "другой близкий"];
