import { requestJson } from "@/lib/api/client";

/** 月間収支 API が返す集計情報。 */
export type MonthlySummary = {
  yearMonth: string;
  incomeTotal: number;
  expenseTotal: number;
  balance: number;
};

/** 指定月の収入合計・支出合計・収支を API から取得する。 */
export function getMonthlySummary(yearMonth: string): Promise<MonthlySummary> {
  return requestJson<MonthlySummary>(`/api/dashboard?yearMonth=${encodeURIComponent(yearMonth)}`);
}
