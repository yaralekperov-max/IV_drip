import { Reveal } from "./Reveal";
import { SectionHeading, Accent } from "./SectionHeading";
import {
  TESTIMONIALS_ARE_PLACEHOLDERS,
  averageRating,
  publishedTestimonials,
} from "@/lib/content/testimonials";

/**
 * Отзывы клиентов на лендинге. Показываются только опубликованные (прошедшие модерацию).
 * Если опубликованных нет — секция не рендерится вовсе, вместо пустого блока.
 */
export function TestimonialsSection() {
  const items = publishedTestimonials();
  if (items.length === 0) return null;

  const avg = averageRating(items);

  return (
    <section id="reviews" className="px-6 py-[130px] sm:px-10">
      <div className="mx-auto max-w-[1180px]">
        <Reveal className="mb-12">
          <SectionHeading eyebrow="Отзывы" centered>
            Что говорят те,
            <br />
            <Accent>кто уже попробовал</Accent>
          </SectionHeading>
          <div className="mt-6 flex items-center justify-center gap-3">
            <span className="font-display text-[28px] text-gold-light">{avg}</span>
            <span className="text-gold" aria-hidden>
              ★★★★★
            </span>
            <span className="text-[13px] text-ink-muted">
              средняя оценка · {items.length} отзыв{items.length === 1 ? "" : items.length < 5 ? "а" : "ов"}
            </span>
          </div>
        </Reveal>

        {TESTIMONIALS_ARE_PLACEHOLDERS && (
          <div className="mx-auto mb-8 max-w-[680px] rounded-xl border border-dashed border-status-warn/50 bg-[rgba(217,180,112,0.08)] px-5 py-3 text-center text-[12.5px] text-status-warn">
            Демонстрационные отзывы — заменить реальными перед запуском
          </div>
        )}

        <Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {items.map((t) => (
              <figure
                key={t.id}
                className="flex flex-col rounded-2xl border border-line-soft p-8 transition-all duration-500 hover:border-line hover:bg-panel"
              >
                <div className="mb-4 flex gap-0.5 text-[15px]" aria-label={`Оценка ${t.rating} из 5`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className={n <= t.rating ? "text-gold" : "text-line-soft"}>
                      ★
                    </span>
                  ))}
                </div>
                <blockquote className="flex-grow text-[14.5px] font-light leading-relaxed text-ink-muted">
                  «{t.text}»
                </blockquote>
                <figcaption className="mt-6 border-t border-line-soft pt-4">
                  <div className="text-[14px] font-medium text-ink">{t.author}</div>
                  <div className="text-[12.5px] text-ink-dim">
                    {t.program} · {t.date}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </Reveal>

        <p className="mt-8 text-center text-[12px] italic text-ink-dim">
          Отзывы публикуются с согласия клиентов. Индивидуальный результат зависит от исходного
          состояния и протокола — имеются противопоказания, необходима консультация специалиста.
        </p>
      </div>
    </section>
  );
}
