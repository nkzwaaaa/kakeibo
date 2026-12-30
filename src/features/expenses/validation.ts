/** 支出登録時に検証する入力値。 */
export type ExpenseInput = {
  amount: number;
  categoryId: string;
  date: string;
  memo: string | null;
};

/** 支出金額の最小値。 */
export const MIN_EXPENSE_AMOUNT = 1;

/** Prisma の Int 列に保存できる支出金額の最大値。 */
export const MAX_EXPENSE_AMOUNT = 2_147_483_647;

/** 金額入力で許可する刻み幅。 */
export const EXPENSE_AMOUNT_STEP = 1;

/** 支出メモに許可する最大文字数。 */
export const MAX_EXPENSE_MEMO_LENGTH = 500;

/** 支出フォームの入力項目ごとのエラーメッセージ。 */
export type ExpenseValidationErrors = Partial<
  Record<"amount" | "categoryId" | "date" | "memo", string>
>;

/** 支出入力値の検証結果。 */
export type ExpenseValidationResult =
  | { success: true; data: ExpenseInput }
  | { success: false; errors: ExpenseValidationErrors };

/** 支出 ID が UUID の形式か判定する。 */
export function isValidExpenseId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
}

/** 値が実在する YYYY-MM-DD の日付か判定する。 */
export function isValidExpenseDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return (
    date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day)
  );
}

/** 支出の金額・カテゴリ・日付・メモを画面と API 共通のルールで検証する。 */
export function validateExpenseInput(input: unknown): ExpenseValidationResult {
  const errors: ExpenseValidationErrors = {};
  const values = input && typeof input === "object" ? (input as Record<string, unknown>) : {};

  const rawAmount = values.amount;
  let amount = 0;
  if (rawAmount === undefined || rawAmount === null || rawAmount === "") {
    errors.amount = "金額を入力してください。";
  } else if (typeof rawAmount !== "number" || !Number.isFinite(rawAmount)) {
    errors.amount = "正しい金額を入力してください。";
  } else if (!Number.isInteger(rawAmount)) {
    errors.amount = "金額は整数で入力してください。";
  } else if (rawAmount < MIN_EXPENSE_AMOUNT) {
    errors.amount = `金額は${MIN_EXPENSE_AMOUNT}円以上で入力してください。`;
  } else if (rawAmount > MAX_EXPENSE_AMOUNT) {
    errors.amount = "金額が大きすぎます。";
  } else {
    amount = rawAmount;
  }

  const categoryId = typeof values.categoryId === "string" ? values.categoryId.trim() : "";
  if (!categoryId) {
    errors.categoryId = "カテゴリを選択してください。";
  } else if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(categoryId)) {
    errors.categoryId = "選択したカテゴリを利用できません。";
  }

  const date = values.date;
  if (!date) {
    errors.date = "正しい日付を入力してください。";
  } else if (!isValidExpenseDate(date)) {
    errors.date = "正しい日付を入力してください。";
  }

  const rawMemo = values.memo;
  let memo: string | null = null;
  if (rawMemo !== undefined && rawMemo !== null && typeof rawMemo !== "string") {
    errors.memo = "メモの値が正しくありません。";
  } else if (typeof rawMemo === "string" && rawMemo.length > MAX_EXPENSE_MEMO_LENGTH) {
    errors.memo = `メモは${MAX_EXPENSE_MEMO_LENGTH}文字以内で入力してください。`;
  } else if (typeof rawMemo === "string" && rawMemo.length > 0) {
    memo = rawMemo;
  }

  if (Object.keys(errors).length > 0) return { success: false, errors };
  return { success: true, data: { amount, categoryId, date: date as string, memo } };
}
