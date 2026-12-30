import { requestJson } from "@/lib/api/client";
import type { IncomeInput } from "@/features/incomes/validation";

/** 収入登録 API を呼び出し、登録結果を返す。 */
export function createIncome(input: IncomeInput) {
  return requestJson<{ income: { id: string } }>("/api/incomes", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
