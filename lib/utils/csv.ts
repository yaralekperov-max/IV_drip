/**
 * Выгрузка таблиц админки в CSV.
 *
 * Кириллица: Excel на Windows читает CSV в системной кодировке, поэтому добавляем BOM —
 * иначе вместо «Клиент» получается «Ð Ð»Ð¸ÐµÐ½Ñ‚». Разделитель — точка с запятой:
 * в русской локали Excel именно он считается разделителем столбцов.
 */

export type CsvColumn<T> = {
  header: string;
  value: (row: T) => string | number | null | undefined;
};

/** Экранирует значение по RFC 4180 (кавычки удваиваются, спецсимволы — в кавычках). */
function escapeCell(value: string | number | null | undefined): string {
  const s = value === null || value === undefined ? "" : String(value);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const head = columns.map((c) => escapeCell(c.header)).join(";");
  const body = rows.map((r) => columns.map((c) => escapeCell(c.value(r))).join(";"));
  return [head, ...body].join("\r\n");
}

/** Отдаёт CSV пользователю как файл. Имя дополняется сегодняшней датой. */
export function downloadCsv<T>(fileBase: string, rows: T[], columns: CsvColumn<T>[]): void {
  const csv = toCsv(rows, columns);
  // BOM — чтобы Excel не ломал кириллицу
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().slice(0, 10);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${fileBase}-${date}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
