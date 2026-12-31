/** `YYYY-MM` 形式で、月の値が 01 から 12 の範囲か判定する。 */
export function isValidYearMonth(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

/** 対象月の開始日と翌月の開始日を UTC の日付として返す。 */
export function getYearMonthRange(yearMonth: string) {
  const start = new Date(`${yearMonth}-01T00:00:00.000Z`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);

  return { start, end };
}
