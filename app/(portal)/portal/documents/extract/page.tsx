"use client";

import Link from "next/link";
import { BIOMARKER_HISTORY, markerDelta, inReference } from "@/lib/content/biomarker-history";
import { DOCTOR_NOTES } from "@/lib/content/doctor-notes";

/**
 * Медицинская выписка по динамике биомаркеров — версия для печати и сохранения в PDF.
 *
 * Браузерная печать выбрана намеренно вместо генерации PDF на сервере: даёт корректную
 * кириллицу без вшивания шрифтов и ноль дополнительных зависимостей. Кнопка открывает
 * диалог печати, где выбирается «Сохранить как PDF».
 *
 * 152-ФЗ: выписка формируется в браузере клиента из уже подтверждённых врачом данных,
 * никуда не отправляется и нигде не сохраняется.
 */
export default function ExtractPage() {
  const today = new Date().toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const latestNote = DOCTOR_NOTES[0];

  return (
    <>
      {/* панель действий — не печатается */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/portal/documents"
          className="text-[13px] text-ink-dim transition-colors hover:text-gold"
        >
          ← Документы
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[12.5px] text-ink-dim">
            В окне печати выберите «Сохранить как PDF»
          </span>
          <button
            onClick={() => window.print()}
            className="rounded-full bg-gold px-6 py-3 text-[14px] font-medium text-bg transition-colors hover:bg-gold-light"
          >
            Скачать PDF
          </button>
        </div>
      </div>

      {/* лист выписки */}
      <div className="print-sheet mx-auto max-w-[820px] rounded-[18px] border border-line-soft bg-panel p-8 sm:p-12">
        {/* шапка */}
        <header className="print-rule mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-line-soft pb-6">
          <div>
            <div className="font-display text-[22px] tracking-[0.22em] text-ink">
              V<b className="print-accent text-gold">E</b>NA
            </div>
            <div className="print-muted mt-1 text-[11px] uppercase tracking-[0.14em] text-ink-dim">
              Выездная IV-терапия
            </div>
          </div>
          <div className="text-right">
            <h1 className="font-display text-[20px] font-normal text-ink">
              Выписка по динамике биомаркеров
            </h1>
            <div className="print-muted mt-1 text-[12.5px] text-ink-dim">
              Сформирована {today}
            </div>
          </div>
        </header>

        {/* пациент */}
        <section className="print-avoid-break mb-8">
          <h2 className="print-accent mb-3 text-[11px] uppercase tracking-[0.14em] text-gold">
            Пациент
          </h2>
          <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            <Field k="ФИО" v="Морозов Александр" />
            <Field k="Год рождения" v="1986" />
            <Field k="Наблюдающий врач" v="Соколова Е. А., терапевт, к.м.н." />
            <Field k="Период наблюдения" v="12 мая — 20 июля 2026" />
          </dl>
        </section>

        {/* таблица показателей */}
        <section className="mb-8">
          <h2 className="print-accent mb-3 text-[11px] uppercase tracking-[0.14em] text-gold">
            Показатели и динамика
          </h2>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {["Показатель", "Ед.", "Норма", "Было", "Стало", "Изменение"].map((h) => (
                  <th
                    key={h}
                    className="print-muted border-b border-line-soft px-2 py-2 text-left text-[11px] font-semibold uppercase tracking-[0.05em] text-ink-dim"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BIOMARKER_HISTORY.map((h) => {
                const d = markerDelta(h);
                if (!d) return null;
                const ok = inReference(h, d.last.value);
                return (
                  <tr key={h.code} className="print-avoid-break">
                    <td className="border-b border-line-soft px-2 py-2.5 text-[13px] text-ink">
                      {h.name}
                    </td>
                    <td className="print-muted border-b border-line-soft px-2 py-2.5 text-[13px] text-ink-muted">
                      {h.unit}
                    </td>
                    <td className="print-muted border-b border-line-soft px-2 py-2.5 text-[13px] text-ink-muted">
                      {h.refMin}–{h.refMax}
                    </td>
                    <td className="print-muted border-b border-line-soft px-2 py-2.5 text-[13px] text-ink-muted">
                      {d.first.value}
                      <span className="block text-[10.5px]">{d.first.label}</span>
                    </td>
                    <td className="border-b border-line-soft px-2 py-2.5 font-display text-[15px] text-ink">
                      {d.last.value}
                      <span className="print-muted block font-sans text-[10.5px] text-ink-dim">
                        {d.last.label}
                      </span>
                    </td>
                    <td className="border-b border-line-soft px-2 py-2.5 text-[13px]">
                      <span className={d.delta >= 0 ? "text-status-pos" : "text-status-neg"}>
                        {d.delta > 0 ? "+" : ""}
                        {d.delta}
                      </span>
                      <span className="print-muted block text-[10.5px] text-ink-dim">
                        {ok ? "в пределах нормы" : "вне нормы"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* заключение врача */}
        {latestNote && (
          <section className="print-avoid-break mb-8">
            <h2 className="print-accent mb-3 text-[11px] uppercase tracking-[0.14em] text-gold">
              Заключение и рекомендации врача
            </h2>
            <p className="mb-3 text-[13.5px] font-light leading-relaxed text-ink-muted">
              {latestNote.text}
            </p>
            {latestNote.points && (
              <ul className="space-y-1.5">
                {latestNote.points.map((p) => (
                  <li key={p} className="flex gap-2 text-[13px] font-light text-ink-muted">
                    <span className="print-accent text-gold">•</span>
                    {p}
                  </li>
                ))}
              </ul>
            )}
            <div className="print-rule mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-line-soft pt-4">
              <div>
                <div className="text-[13.5px] text-ink">{latestNote.doctor}</div>
                <div className="print-muted text-[12px] text-ink-dim">{latestNote.role}</div>
              </div>
              <div className="print-muted text-[12px] text-ink-dim">
                {latestNote.context} · {latestNote.date}
              </div>
            </div>
          </section>
        )}

        {/* дисклеймер */}
        <footer className="print-rule print-muted border-t border-line-soft pt-5 text-[11.5px] italic leading-relaxed text-ink-dim">
          Выписка сформирована в личном кабинете VENA на основании результатов, загруженных
          пациентом и проверенных врачом. Документ носит информационный характер и не заменяет
          очную консультацию и постановку диагноза. Интерпретация показателей — за лечащим врачом.
        </footer>
      </div>
    </>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line-soft py-1.5 sm:border-none">
      <dt className="print-muted text-[12.5px] text-ink-dim">{k}</dt>
      <dd className="text-right text-[13px] text-ink sm:text-left">{v}</dd>
    </div>
  );
}
