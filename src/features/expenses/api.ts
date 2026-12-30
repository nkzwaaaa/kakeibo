import { requestJson } from "@/lib/api/client";
import type { ExpenseInput } from "@/features/expenses/validation";

/** POST /api/expenses の成功レスポンスに含まれる支出情報。 */
export type CreatedExpense = {
  id: string;
  amount: number;
  categoryId: string;
  date: string;
  memo: string | null;
};

/** 支出一覧 API が返す1件分の表示情報。 */
export type ExpenseListItem = {
  id: string;
  amount: number;
  categoryId: string;
  categoryName: string;
  date: string;
  memo: string | null;
};

/** ログインユーザーの支出一覧を API から取得する。 */
export async function listExpenses(): Promise<ExpenseListItem[]> {
  const result = await requestJson<{ items: ExpenseListItem[] }>("/api/expenses");
  return result.items;
}

/** 支出登録 API を呼び出し、登録結果を返す。 */
export function createExpense(input: ExpenseInput) {
  return requestJson<{ expense: CreatedExpense }>("/api/expenses", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/** 支出更新 API を呼び出し、更新結果を返す。 */
export function updateExpense(id: string, input: ExpenseInput) {
  return requestJson<{ expense: CreatedExpense }>(`/api/expenses/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

/** 支出削除 API を呼び出す。 */
export function deleteExpense(id: string) {
  return requestJson<void>(`/api/expenses/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
