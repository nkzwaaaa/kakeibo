import { requestJson } from "@/lib/api/client";
import type { IncomeInput } from "@/features/incomes/validation";

/** 収入登録・更新 API の成功レスポンスに含まれる情報。 */
export type SavedIncome = {
  id: string;
  amount: number;
  categoryId: string;
  date: string;
  memo: string | null;
};

/** 収入一覧 API が返す1件分の表示情報。 */
export type IncomeListItem = SavedIncome & {
  categoryName: string;
};

/** ログインユーザーの収入一覧を API から取得する。 */
export async function listIncomes(): Promise<IncomeListItem[]> {
  const result = await requestJson<{ items: IncomeListItem[] }>("/api/incomes");
  return result.items;
}

/** 収入登録 API を呼び出し、登録結果を返す。 */
export function createIncome(input: IncomeInput) {
  return requestJson<{ income: SavedIncome }>("/api/incomes", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/** 収入更新 API を呼び出し、更新結果を返す。 */
export function updateIncome(id: string, input: IncomeInput) {
  return requestJson<{ income: SavedIncome }>(`/api/incomes/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

/** 収入削除 API を呼び出す。 */
export function deleteIncome(id: string) {
  return requestJson<void>(`/api/incomes/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
