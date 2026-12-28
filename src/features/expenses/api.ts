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

/** 支出登録 API を呼び出し、登録結果を返す。 */
export function createExpense(input: ExpenseInput) {
  return requestJson<{ expense: CreatedExpense }>("/api/expenses", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
