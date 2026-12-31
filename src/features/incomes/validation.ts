import {
  isValidExpenseId,
  validateExpenseInput,
  type ExpenseInput,
  type ExpenseValidationErrors,
  type ExpenseValidationResult,
} from "@/features/expenses/validation";

/** 収入登録時に検証する入力値。 */
export type IncomeInput = ExpenseInput;

/** 収入フォームの入力項目ごとのエラーメッセージ。 */
export type IncomeValidationErrors = ExpenseValidationErrors;

/** 収入入力値の検証結果。 */
export type IncomeValidationResult = ExpenseValidationResult;

/** 収入 ID が UUID の形式か判定する。 */
export function isValidIncomeId(value: unknown): value is string {
  return isValidExpenseId(value);
}

/** 収入の金額・カテゴリ・日付・メモを共通ルールで検証する。 */
export function validateIncomeInput(input: unknown): IncomeValidationResult {
  return validateExpenseInput(input);
}
