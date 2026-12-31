import { requestJson } from "@/lib/api/client";

/** 月間収支 API が返す集計情報。 */
export type MonthlySummary = {
  yearMonth: string;
  incomeTotal: number;
  expenseTotal: number;
  balance: number;
};

/** カテゴリ別支出 API が返す1件分の集計情報。 */
export type CategoryExpenseItem = {
  categoryId: string;
  categoryName: string;
  total: number;
};

/** 指定月のカテゴリ別支出 API のレスポンス。 */
export type CategoryExpenseSummary = {
  yearMonth: string;
  expenseTotal: number;
  items: CategoryExpenseItem[];
};

/** 指定月の収入合計・支出合計・収支を API から取得する。 */
export function getMonthlySummary(yearMonth: string): Promise<MonthlySummary> {
  return requestJson<MonthlySummary>(`/api/dashboard?yearMonth=${encodeURIComponent(yearMonth)}`);
}

/** 指定月のカテゴリ別支出とその合計を API から取得する。 */
export function getCategoryExpenseSummary(yearMonth: string): Promise<CategoryExpenseSummary> {
  return requestJson<CategoryExpenseSummary>(
    `/api/analytics/categories?yearMonth=${encodeURIComponent(yearMonth)}`,
  );
}
