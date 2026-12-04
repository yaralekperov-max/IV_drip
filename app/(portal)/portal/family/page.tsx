"use client";

import Link from "next/link";
import { useState } from "react";
import { usePortalState } from "@/components/portal/PortalState";
import { useToast } from "@/components/ui/Toast";
import {
  PCard,
  CardHead,
  Row,
  ScreenHeader,
  StatusBadge,
  EmptyState,
  PLink,
} from "@/components/portal/ui";
import { FAMILY, FAMILY_LABELS, RELATIONS, type FamilyMember } from "@/lib/content/family";
import { cn } from "@/lib/utils/cn";

/**
 * Семейный доступ: записывать и оплачивать визиты близким.
 * Медданные близкого здесь намеренно не показываются (см. lib/content/family.ts).
 */
export default function FamilyPage() {
  const { state } = usePortalState();
  const toast = useToast();
  const [members, setMembers] = useState<FamilyMember[]>(state === "new" ? [] : FAMILY);
  const [addOpen, setAddOpen] = useState(false);

  return (
    <>
      <ScreenHeader
        title="Семейный"
        accent="доступ"
        subtitle="Записывайте и оплачивайте визиты для близких из своего кабинета."
      />

      <PCard>
        <CardHead
          title="Близкие"
          action={<PLink onClick={() => setAddOpen(true)}>+ Добавить</PLink>}
        />

        {members.length === 0 ? (
          <EmptyState
            icon="✦"
            title="Пока никого нет"
            text="Добавьте супруга, родителя или взрослого ребёнка — после их подтверждения сможете записывать и оплачивать визиты за них."
            action={
              <button
                onClick={() => setAddOpen(true)}
                className="inline-block rounded-full bg-gold px-7 py-3.5 text-[14px] font-medium text-bg transition-colors hover:bg-gold-light"
              >
                Добавить близкого
              </button>
            }
          />
        ) : (
          members.map((m) => (
            <Row key={m.id}>
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-line bg-gradient-to-br from-[#2a4a3c] to-[#1a2e24] text-[13px] font-medium text-ink">
                {m.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
              </div>
              <div className="min-w-0 flex-grow">
                <h4 className="text-[14px] font-medium text-ink">{m.name}</h4>
                <p className="text-[12.5px] text-ink-dim">
                  {m.relation} · {m.phoneMasked}
                  {m.visitsBooked > 0 && ` · визитов оформлено: ${m.visitsBooked}`}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge
                  status={m.status === "active" ? "done" : m.status === "pending" ? "pending" : "cancel"}
                >
                  {FAMILY_LABELS[m.status]}
                </StatusBadge>
                <div className="flex gap-2">
                  {m.status === "active" && (
                    <Link href="/portal/booking">
                      <PLink>Записать</PLink>
                    </Link>
                  )}
                  {m.status === "pending" && (
                    <PLink onClick={() => toast.show("Приглашение отправлено повторно")}>
                      Напомнить
                    </PLink>
                  )}
                  <PLink
                    className="text-status-neg"
                    onClick={() => {
                      setMembers((prev) => prev.filter((x) => x.id !== m.id));
                      toast.show("Доступ отозван");
                    }}
                  >
                    Отозвать
                  </PLink>
                </div>
              </div>
            </Row>
          ))
        )}
      </PCard>

      <PCard>
        <CardHead title="Что видно, а что нет" />
        <div className="space-y-3">
          <Line ok text="Визиты, которые вы оформили для близкого, и их статусы" />
          <Line ok text="Оплата этих визитов с вашей карты и бонусами" />
          <Line text="Анализы, биомаркеры и динамика близкого" />
          <Line text="Рекомендации врача, адресованные близкому" />
        </div>
        <p className="mt-4 text-[12px] italic leading-relaxed text-ink-dim">
          Медицинские данные — особая категория персональных данных (152-ФЗ). Они остаются
          только в личном кабинете самого человека, даже если визит оплатили вы. Доступ можно
          отозвать с любой стороны в любой момент.
        </p>
      </PCard>

      {addOpen && (
        <AddMemberModal
          onClose={() => setAddOpen(false)}
          onAdd={(name, relation, phone) => {
            setMembers((prev) => [
              ...prev,
              {
                id: `f${Date.now()}`,
                name,
                relation,
                phoneMasked: phone,
                status: "pending",
                visitsBooked: 0,
                addedAt: "сегодня",
              },
            ]);
            setAddOpen(false);
            toast.show("Приглашение отправлено — ждём подтверждения");
          }}
        />
      )}
    </>
  );
}

function Line({ text, ok }: { text: string; ok?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <span className={cn("mt-0.5 text-[14px]", ok ? "text-status-pos" : "text-status-neg")}>
        {ok ? "✓" : "✕"}
      </span>
      <span className="text-[13.5px] font-light text-ink-muted">{text}</span>
    </div>
  );
}

function AddMemberModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (name: string, relation: string, phone: string) => void;
}) {
  const [name, setName] = useState("");
  const [relation, setRelation] = useState(RELATIONS[0]);
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);

  const ready = name.trim().length > 1 && phone.replace(/\D/g, "").length >= 10 && consent;

  return (
    <div
      className="fixed inset-0 z-[400] flex items-start justify-center overflow-y-auto bg-[rgba(5,9,7,0.78)] p-5 backdrop-blur-sm sm:py-10"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-[520px] rounded-[22px] border border-line bg-panel p-8">
        <button
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-[22px] top-5 flex h-9 w-9 items-center justify-center rounded-full border border-line-soft text-lg text-ink"
        >
          ✕
        </button>
        <h3 className="mb-1.5 font-display text-[23px] font-normal text-ink">Добавить близкого</h3>
        <p className="mb-6 text-[13px] text-ink-muted">
          Мы отправим ему SMS — доступ появится только после его подтверждения.
        </p>

        <Field label="Имя и фамилия">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Как к нему обращаться"
            className={inputCls}
          />
        </Field>

        <Field label="Кем приходится">
          <select value={relation} onChange={(e) => setRelation(e.target.value)} className={inputCls}>
            {RELATIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Телефон">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            placeholder="+7 ··· ··· ·· ··"
            className={inputCls}
          />
        </Field>

        <div
          onClick={() => setConsent((v) => !v)}
          className={cn(
            "mb-5 flex cursor-pointer items-start gap-3 rounded-xl border bg-bg-2 p-4 transition-colors",
            consent ? "border-gold" : "border-line-soft hover:border-line",
          )}
        >
          <div
            className={cn(
              "flex h-[22px] w-[22px] flex-shrink-0 items-center justify-center rounded-md border text-[13px] text-bg",
              consent ? "border-gold bg-gold" : "border-line",
            )}
          >
            {consent && "✓"}
          </div>
          <div className="text-[13px] font-light leading-relaxed text-ink-muted">
            Подтверждаю, что человек <b className="font-medium text-ink">согласен</b> на добавление
            и на обработку его данных для организации визитов. Ему придёт SMS для подтверждения.
          </div>
        </div>

        <button
          disabled={!ready}
          onClick={() => onAdd(name.trim(), relation, phone.trim())}
          className="w-full rounded-full bg-gold py-3.5 text-[14px] font-medium text-bg transition-colors hover:bg-gold-light disabled:pointer-events-none disabled:opacity-40"
        >
          Отправить приглашение
        </button>
        <p className="mt-3 text-center text-[11.5px] italic text-ink-dim">
          Его анализы и рекомендации врача вам видны не будут.
        </p>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-[10px] border border-line-soft bg-bg-2 px-4 py-3 text-[14px] text-ink outline-none placeholder:text-ink-dim focus:border-gold";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-[18px]">
      <label className="mb-[7px] block text-[12.5px] text-ink-muted">{label}</label>
      {children}
    </div>
  );
}
