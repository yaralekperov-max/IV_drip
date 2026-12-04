"use client";

import { useMemo, useState } from "react";
import { Topbar, DatePill, Panel, AdminBadge, SmallButton, MobileCard } from "@/components/admin/ui";
import type { AdminStatus } from "@/components/admin/ui";
import { useToast } from "@/components/ui/Toast";
import { downloadCsv } from "@/lib/utils/csv";

type Req = {
  name: string;
  contact: string;
  program: string;
  when: string;
  district: string;
  status: AdminStatus;
  label: string;
  brigade: string;
  assign?: boolean;
};

const ROWS: Req[] = [
  { name: "Марина К.", contact: "+7 916 •••• 34", program: "Красота", when: "21 июня · 17:00", district: "Арбат", status: "new", label: "новая", brigade: "не назначена", assign: true },
  { name: "Сергей П.", contact: "+7 903 •••• 11", program: "Детокс", when: "21 июня · 19:30", district: "Тверской", status: "confirmed", label: "подтверждён", brigade: "Анна Л." },
  { name: "Елена В.", contact: "+7 925 •••• 87", program: "Иммунитет", when: "21 июня · 12:00", district: "Хамовники", status: "assigned", label: "в пути", brigade: "Ирина С." },
  { name: "Александр М.", contact: "Gold · +7 916 •••• 02", program: "Энергия+", when: "21 июня · 14:30", district: "Пресненский", status: "confirmed", label: "подтверждён", brigade: "Ольга К." },
  { name: "Дмитрий Р.", contact: "+7 999 •••• 45", program: "Drip-day (8 чел)", when: "23 июня · 11:00", district: "Москва-Сити", status: "new", label: "новая", brigade: "не назначена", assign: true },
];

export default function RequestsPage() {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | AdminStatus>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROWS.filter((r) => {
      if (status !== "all" && r.status !== status) return false;
      if (!q) return true;
      return [r.name, r.contact, r.program, r.district, r.brigade]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [query, status]);

  return (
    <>
      <Topbar
        title="Заявки"
        actions={
          <>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по клиенту…"
              aria-label="Поиск по заявкам"
              className="w-[180px] rounded-[10px] border border-line-soft bg-panel px-4 py-2 text-[13px] text-ink outline-none placeholder:text-ink-dim focus:border-gold sm:w-[220px]"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "all" | AdminStatus)}
              aria-label="Фильтр по статусу"
              className="cursor-pointer rounded-[10px] border border-line-soft bg-panel px-3 py-2 text-[13px] text-ink-muted outline-none focus:border-gold"
            >
              <option value="all">Все статусы</option>
              <option value="new">Новые</option>
              <option value="confirmed">Подтверждённые</option>
              <option value="assigned">В пути</option>
            </select>
            <DatePill>
              Найдено: <b className="text-ink">{filtered.length}</b>
            </DatePill>
            <SmallButton
              disabled={filtered.length === 0}
              onClick={() => {
                downloadCsv("vena-zayavki", filtered, [
                  { header: "Клиент", value: (r) => r.name },
                  { header: "Контакт", value: (r) => r.contact },
                  { header: "Программа", value: (r) => r.program },
                  { header: "Дата и время", value: (r) => r.when },
                  { header: "Район", value: (r) => r.district },
                  { header: "Статус", value: (r) => r.label },
                  { header: "Бригада", value: (r) => r.brigade },
                ]);
                toast.show(`Выгружено заявок: ${filtered.length}`);
              }}
            >
              ↓ CSV
            </SmallButton>
          </>
        }
      />

      {filtered.length === 0 && (
        <Panel className="py-12 text-center">
          <p className="text-[14px] text-ink-muted">Ничего не найдено</p>
          <p className="mt-1 text-[12.5px] text-ink-dim">Измените запрос или сбросьте фильтр статуса.</p>
        </Panel>
      )}

      {/* Телефон: карточки — все действия помещаются на экран */}
      <div className="space-y-3 md:hidden">
        {filtered.map((r, i) => (
          <MobileCard
            key={i}
            title={r.name}
            subtitle={r.contact}
            badge={<AdminBadge status={r.status}>{r.label}</AdminBadge>}
            rows={[
              { k: "Программа", v: r.program },
              { k: "Когда", v: r.when },
              { k: "Район", v: r.district },
              { k: "Бригада", v: r.brigade },
            ]}
            action={
              r.assign ? (
                <SmallButton gold className="w-full py-2.5" onClick={() => toast.show("Бригада назначена")}>
                  Назначить
                </SmallButton>
              ) : (
                <SmallButton className="w-full py-2.5" onClick={() => toast.show("Открыта карточка визита")}>
                  Открыть
                </SmallButton>
              )
            }
          />
        ))}
      </div>

      {/* Планшет и десктоп: таблица */}
      <Panel className="hidden overflow-x-auto p-0 md:block">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {["Клиент", "Программа", "Дата и время", "Район", "Статус", "Бригада", ""].map((h, i) => (
                <th
                  key={i}
                  className="border-b border-line-soft px-3.5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.06em] text-gold"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={i} className="transition-colors last:[&>td]:border-none hover:bg-[rgba(201,168,106,0.03)]">
                <td className="border-b border-line-soft px-3.5 py-3.5 text-[13.5px]">
                  <span className="font-medium text-ink">{r.name}</span>
                  <div className="text-[12px] text-ink-dim">{r.contact}</div>
                </td>
                <td className="border-b border-line-soft px-3.5 py-3.5 text-[13.5px] text-ink">{r.program}</td>
                <td className="border-b border-line-soft px-3.5 py-3.5 text-[13.5px] text-ink">{r.when}</td>
                <td className="border-b border-line-soft px-3.5 py-3.5 text-[13.5px] text-ink">{r.district}</td>
                <td className="border-b border-line-soft px-3.5 py-3.5">
                  <AdminBadge status={r.status}>{r.label}</AdminBadge>
                </td>
                <td className="border-b border-line-soft px-3.5 py-3.5 text-[12px] text-ink-dim">{r.brigade}</td>
                <td className="border-b border-line-soft px-3.5 py-3.5">
                  {r.assign ? (
                    <SmallButton gold onClick={() => toast.show("Бригада назначена")}>
                      Назначить
                    </SmallButton>
                  ) : (
                    <SmallButton onClick={() => toast.show("Открыта карточка визита")}>Открыть</SmallButton>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
