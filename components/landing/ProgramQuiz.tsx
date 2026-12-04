"use client";

import { useMemo, useState } from "react";
import { PRODUCTS, type ProductKey } from "@/lib/content/products";
import { Reveal } from "./Reveal";
import { SectionHeading, Accent } from "./SectionHeading";
import { ProductModal } from "./ProductModal";
import { cn } from "@/lib/utils/cn";

/**
 * Квиз подбора программы: 3 вопроса → рекомендация одной из программ.
 *
 * ВАЖНО (честность бренда): это не диагностика и не медицинское заключение —
 * подсказка, с чего начать разговор. Финальный протокол подбирает врач.
 * Поэтому результат всегда сопровождается дисклеймером и ведёт к консультации.
 */

type Option = { label: string; weights: Partial<Record<ProductKey, number>> };
type Question = { id: string; title: string; options: Option[] };

const QUESTIONS: Question[] = [
  {
    id: "q1",
    title: "Что беспокоит сильнее всего?",
    options: [
      { label: "Усталость и упадок сил", weights: { energy: 3 } },
      { label: "Тяжесть после перелётов или застолий", weights: { detox: 3 } },
      { label: "Часто простужаюсь", weights: { immune: 3 } },
      { label: "Тусклая кожа, внешний вид", weights: { beauty: 3 } },
      { label: "Трудно сосредоточиться", weights: { clarity: 3 } },
      { label: "Не знаю — хочу разобраться по показателям", weights: { custom: 4 } },
    ],
  },
  {
    id: "q2",
    title: "Как часто чувствуете, что «сели батарейки»?",
    options: [
      { label: "Почти каждый день", weights: { energy: 2, clarity: 1 } },
      { label: "После нагрузок и поездок", weights: { detox: 2 } },
      { label: "В сезон простуд", weights: { immune: 2 } },
      { label: "Редко — хочу поддержать форму", weights: { beauty: 1, custom: 1 } },
    ],
  },
  {
    id: "q3",
    title: "Сдавали анализы за последние полгода?",
    options: [
      { label: "Да, результаты на руках", weights: { custom: 3 } },
      { label: "Нет, давно не сдавал(а)", weights: {} },
      { label: "Не помню", weights: {} },
    ],
  },
];

export function ProgramQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null]);
  const [openProduct, setOpenProduct] = useState<ProductKey | null>(null);

  const finished = step >= QUESTIONS.length;

  const result = useMemo<ProductKey>(() => {
    const score: Partial<Record<ProductKey, number>> = {};
    answers.forEach((ans, i) => {
      if (ans === null) return;
      const weights = QUESTIONS[i].options[ans].weights;
      for (const [key, w] of Object.entries(weights)) {
        score[key as ProductKey] = (score[key as ProductKey] ?? 0) + (w ?? 0);
      }
    });
    let best: ProductKey = "custom";
    let bestScore = -1;
    for (const [key, value] of Object.entries(score)) {
      if ((value ?? 0) > bestScore) {
        bestScore = value ?? 0;
        best = key as ProductKey;
      }
    }
    return best;
  }, [answers]);

  function choose(optionIndex: number) {
    setAnswers((prev) => prev.map((a, i) => (i === step ? optionIndex : a)));
    setStep((s) => s + 1);
  }

  function restart() {
    setAnswers([null, null, null]);
    setStep(0);
  }

  const product = PRODUCTS[result];

  return (
    <section id="quiz" className="bg-bg-2 px-6 py-[130px] sm:px-10">
      <div className="mx-auto max-w-[1180px]">
        <Reveal className="mb-12">
          <SectionHeading eyebrow="Подбор за минуту" centered>
            Не знаете, что выбрать?
            <br />
            <Accent>Ответьте на три вопроса</Accent>
          </SectionHeading>
        </Reveal>

        <Reveal>
          <div className="mx-auto max-w-[680px] rounded-[20px] border border-line bg-gradient-to-br from-panel to-bg-2 p-6 sm:p-10">
            {/* прогресс */}
            <div className="mb-7 flex items-center gap-2">
              {QUESTIONS.map((q, i) => (
                <div
                  key={q.id}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors",
                    i < step ? "bg-gold" : i === step ? "bg-gold/40" : "bg-line-soft",
                  )}
                />
              ))}
            </div>

            {!finished ? (
              <>
                <div className="mb-1.5 text-[12px] uppercase tracking-[0.14em] text-gold">
                  Вопрос {step + 1} из {QUESTIONS.length}
                </div>
                <h3 className="mb-7 font-display text-[26px] font-light leading-tight text-ink">
                  {QUESTIONS[step].title}
                </h3>
                <div className="flex flex-col gap-2.5">
                  {QUESTIONS[step].options.map((o, i) => (
                    <button
                      key={o.label}
                      onClick={() => choose(i)}
                      className="rounded-xl border border-line-soft px-5 py-4 text-left text-[15px] text-ink-muted transition-all hover:border-gold hover:bg-[rgba(201,168,106,0.06)] hover:text-ink"
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
                {step > 0 && (
                  <button
                    onClick={() => setStep((s) => s - 1)}
                    className="mt-5 text-[13px] text-ink-dim transition-colors hover:text-gold"
                  >
                    ← Назад
                  </button>
                )}
              </>
            ) : (
              <div className="text-center">
                <div className="mb-1.5 text-[12px] uppercase tracking-[0.14em] text-gold">
                  Вам, скорее всего, подойдёт
                </div>
                <div className="mb-3 text-[40px]">{product.icon}</div>
                <h3 className="mb-2 font-display text-[32px] font-light text-ink">{product.name}</h3>
                <p className="mx-auto mb-7 max-w-[420px] font-display text-[16px] italic text-gold-light">
                  {product.tagline}
                </p>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => setOpenProduct(result)}
                    className="rounded-full border border-gold px-6 py-3.5 text-[14px] text-gold transition-colors hover:bg-gold hover:text-bg"
                  >
                    Посмотреть состав
                  </button>
                  <a
                    href="#contact"
                    className="rounded-full bg-gold px-7 py-3.5 text-[14px] font-medium text-bg transition-colors hover:bg-gold-light"
                  >
                    Записаться на консультацию
                  </a>
                </div>

                <button
                  onClick={restart}
                  className="mt-5 text-[13px] text-ink-dim transition-colors hover:text-gold"
                >
                  Пройти заново
                </button>

                <p className="mx-auto mt-7 max-w-[460px] text-[11.5px] italic leading-relaxed text-ink-dim">
                  Это подсказка, а не диагностика. Итоговый протокол подбирает врач после
                  консультации и — при необходимости — анализов. Имеются противопоказания.
                </p>
              </div>
            )}
          </div>
        </Reveal>
      </div>

      {openProduct && (
        <ProductModal product={PRODUCTS[openProduct]} onClose={() => setOpenProduct(null)} />
      )}
    </section>
  );
}
