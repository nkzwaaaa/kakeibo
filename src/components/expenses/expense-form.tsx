"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiClientError } from "@/lib/api/client";
import { createExpense, updateExpense } from "@/features/expenses/api";
import { createIncome, updateIncome } from "@/features/incomes/api";
import {
  EXPENSE_AMOUNT_STEP,
  MAX_EXPENSE_AMOUNT,
  MAX_EXPENSE_MEMO_LENGTH,
  MIN_EXPENSE_AMOUNT,
  validateExpenseInput,
  type ExpenseValidationErrors,
} from "@/features/expenses/validation";

/** 登録・編集フォームで選択できるカテゴリの表示情報。 */
type ExpenseCategoryOption = {
  id: string;
  name: string;
  icon: string | null;
};

/** 取引フォームに渡す初期データと画面種別。 */
type ExpenseFormProps = {
  categories: ExpenseCategoryOption[];
  today: string;
  transactionType?: "expense" | "income";
  initialTransaction?: {
    id: string;
    amount: number;
    categoryId: string;
    date: string;
    memo: string | null;
  };
};

/** 金額、カテゴリ、日付、任意メモを入力する取引フォームを表示する。 */
export function ExpenseForm({
  categories,
  today,
  transactionType = "expense",
  initialTransaction,
}: ExpenseFormProps) {
  const router = useRouter();
  const transactionLabel = transactionType === "income" ? "収入" : "支出";
  const [amount, setAmount] = useState(initialTransaction ? String(initialTransaction.amount) : "");
  const [categoryId, setCategoryId] = useState(initialTransaction?.categoryId ?? "");
  const [date, setDate] = useState(initialTransaction?.date ?? today);
  const [memo, setMemo] = useState(initialTransaction?.memo ?? "");
  const [errors, setErrors] = useState<ExpenseValidationErrors>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setFormError("");

    const validation = validateExpenseInput({
      amount: amount.trim() ? Number(amount) : null,
      categoryId,
      date,
      memo,
    });
    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      if (initialTransaction && transactionType === "income") {
        await updateIncome(initialTransaction.id, validation.data);
        router.push("/incomes?updated=1");
      } else if (initialTransaction) {
        await updateExpense(initialTransaction.id, validation.data);
        router.push("/expenses?updated=1");
      } else if (transactionType === "income") {
        await createIncome(validation.data);
        router.push("/incomes?created=1");
      } else {
        await createExpense(validation.data);
        router.push("/expenses?created=1");
      }
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.details) {
          setErrors(error.details as ExpenseValidationErrors);
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError("通信に失敗しました。時間をおいて再度お試しください。");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function clearFieldError(field: keyof ExpenseValidationErrors) {
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError("");
  }

  return (
    <form
      className="mt-7 space-y-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:mt-9 sm:space-y-7 sm:p-8"
      noValidate
      onSubmit={handleSubmit}
    >
      <div>
        <label className="mb-2 block text-sm font-semibold text-stone-700" htmlFor="transaction-amount">
          金額
        </label>
        <div className="flex min-h-16 items-center gap-3 rounded-2xl border border-stone-300 px-4 transition focus-within:border-lime-800 focus-within:ring-2 focus-within:ring-lime-800/15 sm:min-h-20 sm:px-5">
          <span aria-hidden="true" className="text-xl font-semibold text-stone-500 sm:text-2xl">
            ¥
          </span>
          <input
            className="min-w-0 flex-1 border-0 bg-transparent text-3xl font-bold tracking-tight outline-none placeholder:text-stone-300 sm:text-4xl"
            id="transaction-amount"
            inputMode="numeric"
            max={MAX_EXPENSE_AMOUNT}
            min={MIN_EXPENSE_AMOUNT}
            onChange={(event) => {
              setAmount(event.target.value);
              clearFieldError("amount");
            }}
            placeholder="0"
            step={EXPENSE_AMOUNT_STEP}
            type="number"
            value={amount}
            aria-describedby={errors.amount ? "transaction-amount-error" : undefined}
            aria-invalid={Boolean(errors.amount)}
          />
          <span className="text-sm text-stone-500">円</span>
        </div>
        {errors.amount && (
          <p className="mt-2 text-sm text-red-700" id="transaction-amount-error" role="alert">
            {errors.amount}
          </p>
        )}
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-stone-700">{transactionLabel}カテゴリ</legend>
        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
            {categories.map((category) => {
              const isSelected = categoryId === category.id;

              return (
                <button
                  aria-pressed={isSelected}
                  className={`flex min-h-14 items-center gap-2 rounded-2xl border px-3 py-3 text-left text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-800 sm:min-h-16 sm:px-4 ${
                    isSelected
                      ? "border-lime-800 bg-lime-50 text-lime-950 ring-1 ring-lime-800"
                      : "border-stone-200 bg-white text-stone-700 hover:border-stone-400 hover:bg-stone-50"
                  }`}
                  key={category.id}
                  onClick={() => {
                    setCategoryId(category.id);
                    clearFieldError("categoryId");
                  }}
                  type="button"
                >
                  <span aria-hidden="true" className="shrink-0 text-lg">
                    {category.icon === "utensils" ? "🍴" : "↘"}
                  </span>
                  <span className="min-w-0 break-words">{category.name}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl bg-stone-50 p-4 text-sm text-stone-600 sm:p-5">
            <p>{transactionLabel}カテゴリがありません。</p>
            <Link className="mt-2 inline-block font-semibold text-lime-900 underline underline-offset-4" href="/categories">
              カテゴリを追加する
            </Link>
          </div>
        )}
        {errors.categoryId && (
          <p className="mt-2 text-sm text-red-700" id="transaction-category-error" role="alert">
            {errors.categoryId}
          </p>
        )}
      </fieldset>

      <div>
        <label className="mb-2 block text-sm font-semibold text-stone-700" htmlFor="transaction-date">
          日付
        </label>
        <input
          className="min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-base outline-none transition focus:border-lime-800 focus:ring-2 focus:ring-lime-800/15"
          id="transaction-date"
          onChange={(event) => {
            setDate(event.target.value);
            clearFieldError("date");
          }}
          required
          type="date"
          value={date}
          aria-describedby={errors.date ? "transaction-date-error" : undefined}
          aria-invalid={Boolean(errors.date)}
        />
        {errors.date && (
          <p className="mt-2 text-sm text-red-700" id="transaction-date-error" role="alert">
            {errors.date}
          </p>
        )}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <label className="text-sm font-semibold text-stone-700" htmlFor="transaction-memo">
            メモ <span className="font-normal text-stone-500">（任意）</span>
          </label>
          <span className="text-xs text-stone-500">
            {memo.length}/{MAX_EXPENSE_MEMO_LENGTH}
          </span>
        </div>
        <textarea
          className="min-h-24 w-full resize-y rounded-xl border border-stone-300 px-4 py-3 text-base outline-none transition placeholder:text-stone-400 focus:border-lime-800 focus:ring-2 focus:ring-lime-800/15"
          id="transaction-memo"
          maxLength={MAX_EXPENSE_MEMO_LENGTH}
          onChange={(event) => {
            setMemo(event.target.value);
            clearFieldError("memo");
          }}
          placeholder="例：昼食"
          rows={3}
          value={memo}
          aria-describedby={errors.memo ? "transaction-memo-error" : undefined}
          aria-invalid={Boolean(errors.memo)}
        />
        {errors.memo && (
          <p className="mt-2 text-sm text-red-700" id="transaction-memo-error" role="alert">
            {errors.memo}
          </p>
        )}
      </div>

      <div className="border-t border-stone-100 pt-5 sm:pt-6">
        <button
          className="min-h-12 w-full rounded-xl bg-stone-900 px-5 text-base font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isSubmitting || categories.length === 0}
          type="submit"
        >
          {isSubmitting
            ? initialTransaction
              ? "更新中…"
              : `${transactionLabel}を登録中…`
            : initialTransaction
              ? "変更を保存"
              : `${transactionLabel}を登録`}
        </button>
        {formError && <p className="mt-3 text-sm text-red-700" role="alert">{formError}</p>}
      </div>
    </form>
  );
}
