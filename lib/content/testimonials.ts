/**
 * ⚠️ ОТЗЫВЫ-ПЛЕЙСХОЛДЕРЫ. ЗАМЕНИТЬ ПЕРЕД ЗАПУСКОМ.
 *
 * Тексты ниже — рыба для вёрстки, а НЕ настоящие отзывы клиентов. Публиковать
 * выдуманные отзывы как настоящие нельзя: это вводит в заблуждение и нарушает
 * требования к рекламе медуслуг.
 *
 * Пока TESTIMONIALS_ARE_PLACEHOLDERS = true, на странице над блоком выводится
 * заметная плашка «демонстрационные отзывы» — специально, чтобы плейсхолдеры
 * нельзя было незаметно увезти в прод.
 *
 * Как сделать правильно:
 *  1) Собрать реальные оценки (механика уже работает: ЛК → Мои визиты → «Оценить визит»).
 *  2) Получить у клиента согласие на публикацию отзыва и имени.
 *  3) Заменить массив реальными отзывами и поставить флаг в false.
 */

export const TESTIMONIALS_ARE_PLACEHOLDERS = true;

export type Testimonial = {
  id: string;
  /** Как подписан отзыв (с согласия клиента). */
  author: string;
  /** Программа, по которой был визит. */
  program: string;
  rating: number;
  text: string;
  date: string;
  /** Опубликован ли отзыв на лендинге (модерация). */
  published: boolean;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    author: "Александр М.",
    program: "Энергия+",
    rating: 5,
    text: "Приехали минута в минуту, всё аккуратно и спокойно. Отдельно ценно, что видно динамику по анализам — понятно, за что платишь.",
    date: "июнь 2026",
    published: true,
  },
  {
    id: "t2",
    author: "Елена В.",
    program: "Иммунитет",
    rating: 5,
    text: "Записалась вечером, приехали на следующий день. Медсестра всё объяснила, перед процедурой уточнила противопоказания.",
    date: "июнь 2026",
    published: true,
  },
  {
    id: "t3",
    author: "Сергей П.",
    program: "Детокс",
    rating: 4,
    text: "Удобно, что не нужно никуда ехать — провёл процедуру между встречами в офисе. Час, и дальше по делам.",
    date: "май 2026",
    published: true,
  },
];

export function publishedTestimonials(): Testimonial[] {
  return TESTIMONIALS.filter((t) => t.published);
}

/** Средняя оценка по опубликованным отзывам. */
export function averageRating(list = publishedTestimonials()): number {
  if (list.length === 0) return 0;
  return Math.round((list.reduce((s, t) => s + t.rating, 0) / list.length) * 10) / 10;
}
