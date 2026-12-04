/**
 * История визитов клиента (моки) с состоянием оценки.
 * После подключения БД — таблицы visits + medical-независимые visit_reviews
 * в операционном контуре (отзыв не является медданными).
 */

export type PastVisit = {
  id: string;
  day: string;
  month: string;
  title: string;
  details: string;
  status: "done" | "cancel";
  statusLabel: string;
  /** Кого оцениваем (медсестра выезда). Нет у отменённых визитов. */
  nurse?: string;
  /** Поставленная оценка 1–5, если клиент уже оценил. */
  rating?: number;
  reviewText?: string;
};

export const PAST_VISITS: PastVisit[] = [
  {
    id: "v3",
    day: "14",
    month: "июн",
    title: "Энергия+ · визит 3/4",
    details: "Дома · Ольга · 60 мин",
    status: "done",
    statusLabel: "выполнен",
    nurse: "Ольга К.",
  },
  {
    id: "v2",
    day: "07",
    month: "июн",
    title: "Энергия+ · визит 2/4",
    details: "Офис · Ольга · 55 мин",
    status: "done",
    statusLabel: "выполнен",
    nurse: "Ольга К.",
    rating: 5,
    reviewText: "Приехали минута в минуту, всё аккуратно.",
  },
  {
    id: "v1",
    day: "31",
    month: "мая",
    title: "Энергия+ · визит 1/4",
    details: "Дома · Ольга · 60 мин",
    status: "done",
    statusLabel: "выполнен",
    nurse: "Ольга К.",
    rating: 5,
  },
  {
    id: "v0",
    day: "12",
    month: "мая",
    title: "Детокс · разовый",
    details: "Дома · Иванов · отменён клиентом",
    status: "cancel",
    statusLabel: "отменён",
  },
];
