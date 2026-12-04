"use client";

import { useMemo, useState } from "react";
import { Topbar, DatePill, Panel, PanelHead, AdminBadge, SmallButton } from "@/components/admin/ui";
import type { AdminStatus } from "@/components/admin/ui";
import { useToast } from "@/components/ui/Toast";
import {
  DAY_END,
  DAY_LABEL,
  DAY_START,
  NURSE_SHIFTS,
  OKRUGS,
  PLANNED_VISITS,
  isNurseAvailable,
  toHours,
  type PlannedVisit,
} from "@/lib/content/day-plan";
import { cn } from "@/lib/utils/cn";

/**
 * Планировщик дня: визиты на временной шкале по округам.
 * Главное, что он даёт оператору — видно, кто свободен в нужный час,
 * поэтому бригаду можно назначить без ручной сверки расписаний.
 */

const STATUS_META: Record<PlannedVisit["status"], { label: string; badge: AdminStatus; bar: string }> = {
  done: { label: "выполнен", badge: "done", bar: "bg-ink-dim/40" },
  enroute: { label: "в пути", badge: "assigned", bar: "bg-status-pos/70" },
  confirmed: { label: "подтверждён", badge: "confirmed", bar: "bg-gold/70" },
  unassigned: { label: "нужна бригада", badge: "new", bar: "bg-status-info/60" },
};

const HOURS = Array.from({ length: DAY_END - DAY_START + 1 }, (_, i) => DAY_START + i);

export default function DayPlanPage() {
  const toast = useToast();
  const [visits, setVisits] = useState<PlannedVisit[]>(PLANNED_VISITS);
  const [assigning, setAssigning] = useState<PlannedVisit | null>(null);

  const unassigned = visits.filter((v) => v.status === "unassigned").length;
  const byOkrug = useMemo(
    () => OKRUGS.map((o) => ({ okrug: o, items: visits.filter((v) => v.okrug === o) })).filter((g) => g.items.length > 0),
    [visits],
  );

  function assign(visit: PlannedVisit, nurseName: string) {
    setVisits((prev) =>
      prev.map((v) => (v.id === visit.id ? { ...v, nurse: nurseName, status: "confirmed" } : v)),
    );
    setAssigning(null);
    toast.show(`${nurseName} назначена на ${visit.time}`);
  }

  return (
    <>
      <Topbar
        title="План дня"
        accent={DAY_LABEL}
        actions={
          <>
            <DatePill>
              Визитов: <b className="text-ink">{visits.length}</b>
            </DatePill>
            <DatePill>
              {unassigned > 0 ? (
                <>
                  Без бригады: <b className="text-status-warn">{unassigned}</b>
                </>
              ) : (
                <span className="text-status-pos">Все визиты распределены</span>
              )}
            </DatePill>
          </>
        }
      />

      {/* временная шкала по округам */}
      {byOkrug.map((group) => (
        <Panel key={group.okrug} className="overflow-x-auto">
          <PanelHead
            title={group.okrug}
            action={
              <span className="text-[11px] uppercase tracking-[0.1em] text-gold">
                {group.items.length} визит{group.items.length === 1 ? "" : group.items.length < 5 ? "а" : "ов"}
              </span>
            }
          />

          <div className="min-w-[760px]">
            {/* часовая разметка — выровнена по дорожке, без правой колонки управления */}
            <div className="flex">
              <div className="relative mb-2 h-5 flex-grow border-b border-line-soft">
                {HOURS.map((h) => (
                  <span
                    key={h}
                    className="absolute -translate-x-1/2 text-[10.5px] text-ink-dim"
                    style={{ left: `${((h - DAY_START) / (DAY_END - DAY_START)) * 100}%` }}
                  >
                    {h}:00
                  </span>
                ))}
              </div>
              <div className="w-[240px] flex-shrink-0" />
            </div>

            {/* визиты */}
            <div className="space-y-2">
              {group.items
                .slice()
                .sort((a, b) => toHours(a.time) - toHours(b.time))
                .map((v) => {
                  const start = ((toHours(v.time) - DAY_START) / (DAY_END - DAY_START)) * 100;
                  const width = (v.durationMin / 60 / (DAY_END - DAY_START)) * 100;
                  const meta = STATUS_META[v.status];
                  return (
                    <div key={v.id} className="flex items-center gap-3">
                      {/* дорожка времени */}
                      <div className="relative h-[52px] flex-grow rounded-lg bg-bg-2">
                        {HOURS.map((h) => (
                          <span
                            key={h}
                            className="absolute top-0 h-full w-px bg-line-soft"
                            style={{ left: `${((h - DAY_START) / (DAY_END - DAY_START)) * 100}%` }}
                          />
                        ))}
                        <div
                          title={`${v.time}–${v.durationMin} мин · ${v.program} · ${v.client} · ${v.district}${v.nurse ? ` · ${v.nurse}` : " · бригада не назначена"}`}
                          className={cn(
                            "absolute top-1.5 flex h-[40px] items-center gap-2 overflow-hidden rounded-md px-2.5",
                            meta.bar,
                            v.status === "unassigned" && "ring-1 ring-status-info",
                          )}
                          style={{
                            left: `${start}%`,
                            width: `${Math.max(width, 9)}%`,
                            maxWidth: `${Math.max(0, 100 - start)}%`,
                          }}
                        >
                          <div className="min-w-0 flex-grow">
                            <div className="truncate text-[12px] font-medium text-bg">
                              {v.time} · {v.program}
                            </div>
                            <div className="truncate text-[11px] text-bg/75">
                              {v.client} · {v.district}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* кто и действие — отдельная колонка, не пересекается со шкалой */}
                      <div className="flex w-[240px] flex-shrink-0 items-center justify-end gap-2">
                        {v.nurse ? (
                          <span className="truncate text-[12px] text-ink-muted">{v.nurse}</span>
                        ) : (
                          <SmallButton gold onClick={() => setAssigning(v)}>
                            Назначить
                          </SmallButton>
                        )}
                        <AdminBadge status={meta.badge}>{meta.label}</AdminBadge>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </Panel>
      ))}

      {/* смены медсестёр */}
      <Panel className="overflow-x-auto">
        <PanelHead
          title="Смены медсестёр"
          action={<span className="text-[11px] uppercase tracking-[0.1em] text-gold">доступность на день</span>}
        />
        <div className="min-w-[760px] space-y-2">
          {NURSE_SHIFTS.map((n) => {
            const busy = visits.filter((v) => v.nurse === n.name);
            return (
              <div key={n.id} className="flex items-center gap-3">
                {/* имя слева, отдельной колонкой */}
                <div className="w-[240px] flex-shrink-0">
                  <div className="text-[12.5px] font-medium text-ink">{n.name}</div>
                  <div className="text-[11px] text-ink-dim">
                    {n.okrug} · {n.from}:00–{n.to}:00{n.note ? ` · ${n.note}` : ""}
                  </div>
                </div>
                <div className="relative h-[42px] flex-grow rounded-lg bg-bg-2">
                  <div
                    className="absolute top-1.5 h-[30px] rounded-md bg-line-soft"
                    style={{
                      left: `${((Math.max(n.from, DAY_START) - DAY_START) / (DAY_END - DAY_START)) * 100}%`,
                      width: `${((Math.min(n.to, DAY_END) - Math.max(n.from, DAY_START)) / (DAY_END - DAY_START)) * 100}%`,
                    }}
                  />
                  {busy.map((v) => (
                    <div
                      key={v.id}
                      title={`${v.time} · ${v.client}`}
                      className="absolute top-1.5 h-[30px] rounded-md bg-gold/70"
                      style={{
                        left: `${((toHours(v.time) - DAY_START) / (DAY_END - DAY_START)) * 100}%`,
                        width: `${(v.durationMin / 60 / (DAY_END - DAY_START)) * 100}%`,
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-[12px] italic text-ink-dim">
          Серым — смена, золотым — занятое время. Свободные окна видно сразу.
        </p>
      </Panel>

      {/* выбор бригады */}
      {assigning && (
        <div
          className="fixed inset-0 z-[200] flex items-start justify-center overflow-y-auto bg-[rgba(5,9,7,0.8)] p-5 backdrop-blur-sm sm:py-10"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAssigning(null);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-[560px] rounded-[20px] border border-line bg-panel p-8">
            <button
              onClick={() => setAssigning(null)}
              aria-label="Закрыть"
              className="absolute right-[22px] top-5 flex h-9 w-9 items-center justify-center rounded-full border border-line-soft text-lg text-ink"
            >
              ✕
            </button>
            <h2 className="mb-1 font-display text-[22px] font-normal text-ink">Назначить бригаду</h2>
            <p className="mb-6 text-[13px] text-ink-muted">
              {assigning.time} · {assigning.program} · {assigning.client} · {assigning.district}
            </p>

            <div className="space-y-2.5">
              {NURSE_SHIFTS.map((n) => {
                const free = isNurseAvailable(n, assigning, visits);
                const sameOkrug = n.okrug === assigning.okrug;
                return (
                  <button
                    key={n.id}
                    disabled={!free}
                    onClick={() => assign(assigning, n.name)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                      free
                        ? "border-line-soft hover:border-gold hover:bg-[rgba(201,168,106,0.06)]"
                        : "cursor-not-allowed border-line-soft opacity-45",
                    )}
                  >
                    <div>
                      <div className="text-[14px] font-medium text-ink">{n.name}</div>
                      <div className="text-[12px] text-ink-dim">
                        {n.okrug} · смена {n.from}:00–{n.to}:00
                        {n.note ? ` · ${n.note}` : ""}
                      </div>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-2">
                      {sameOkrug && free && <AdminBadge status="confirmed">свой округ</AdminBadge>}
                      <AdminBadge status={free ? "active" : "busy"}>
                        {free ? "свободна" : "занята"}
                      </AdminBadge>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="mt-5 text-[12px] italic text-ink-dim">
              «Занята» — смена не покрывает это время или визит пересекается с другим.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
