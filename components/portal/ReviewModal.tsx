"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";

/** Звёзды: интерактивные для выставления оценки или только для показа. */
export function Stars({
  value,
  onChange,
  size = 20,
  label,
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
  label?: string;
}) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const readonly = !onChange;

  return (
    <div
      className="flex items-center gap-1"
      role={readonly ? "img" : "radiogroup"}
      aria-label={label ?? (readonly ? `Оценка ${value} из 5` : "Поставьте оценку")}
    >
      {[1, 2, 3, 4, 5].map((n) =>
        readonly ? (
          <span
            key={n}
            style={{ fontSize: size }}
            className={cn("leading-none", n <= shown ? "text-gold" : "text-line-soft")}
          >
            ★
          </span>
        ) : (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} из 5`}
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(0)}
            style={{ fontSize: size }}
            className={cn(
              "leading-none transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-panel",
              n <= shown ? "text-gold" : "text-line-soft",
            )}
          >
            ★
          </button>
        ),
      )}
    </div>
  );
}

/** Модалка оценки визита: звёзды + необязательный комментарий. */
export function ReviewModal({
  visitTitle,
  nurse,
  onClose,
  onSubmit,
}: {
  visitTitle: string;
  nurse?: string;
  onClose: () => void;
  onSubmit: (rating: number, text: string) => void;
}) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  return (
    <div
      className="fixed inset-0 z-[400] flex items-start justify-center overflow-y-auto bg-[rgba(5,9,7,0.78)] p-5 backdrop-blur-sm sm:py-10"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Оценка визита"
    >
      <div className="relative w-full max-w-[520px] rounded-[22px] border border-line bg-panel p-8">
        <button
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-[22px] top-5 flex h-9 w-9 items-center justify-center rounded-full border border-line-soft text-lg text-ink"
        >
          ✕
        </button>

        <h3 className="mb-1.5 font-display text-[23px] font-normal text-ink">Как прошёл визит?</h3>
        <p className="mb-6 text-[13px] text-ink-muted">
          {visitTitle}
          {nurse && ` · медсестра ${nurse}`}
        </p>

        <div className="mb-6 flex flex-col items-center gap-2 rounded-xl border border-line-soft bg-bg-2 py-6">
          <Stars value={rating} onChange={setRating} size={32} />
          <span className="text-[12.5px] text-ink-dim">
            {rating === 0
              ? "Выберите оценку"
              : ["", "Плохо", "Так себе", "Нормально", "Хорошо", "Отлично"][rating]}
          </span>
        </div>

        <label className="mb-2 block text-[12.5px] text-ink-muted">
          Комментарий <span className="text-ink-dim">(необязательно)</span>
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Что понравилось или что стоит улучшить?"
          className="mb-1 w-full resize-y rounded-[10px] border border-line-soft bg-bg-2 px-4 py-3 text-[14px] leading-relaxed text-ink outline-none placeholder:text-ink-dim focus:border-gold"
        />
        <div className="mb-5 text-right text-[11px] text-ink-dim">{text.length}/500</div>

        <button
          disabled={rating === 0 || sending}
          onClick={() => {
            setSending(true);
            onSubmit(rating, text.trim());
          }}
          className="w-full rounded-full bg-gold py-3.5 text-[14px] font-medium text-bg transition-colors hover:bg-gold-light disabled:pointer-events-none disabled:opacity-40"
        >
          {sending ? "Отправляем…" : "Отправить оценку"}
        </button>
        <p className="mt-3 text-center text-[11.5px] italic text-ink-dim">
          Оценка видна только команде VENA и помогает нам держать качество.
        </p>
      </div>
    </div>
  );
}
