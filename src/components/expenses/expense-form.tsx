"use client";

import Link from "next/link";
import { useState } from "react";

/** 支出登録画面で選択できるカテゴリの表示情報。 */
type ExpenseCategoryOption = {
  id: string;
  name: string;
  icon: string | null;
};

/** 支出フォームに渡す初期データ。 */
type ExpenseFormProps = {
  categories: ExpenseCategoryOption[];
  today: string;
};

/** 金額、支出カテゴリ、日付、任意メモの入力 UI を表示する。 */
export function ExpenseForm({ categories, today }: ExpenseFormProps) {
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(today);
  const [memo, setMemo] = useState("");

  return (
    <form
      className="mt-7 space-y-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:mt-9 sm:space-y-7 sm:p-8"
      onSubmit={(event) => event.preventDefault()}
    >
      <div>
        <label className="mb-2 block text-sm font-semibold text-stone-700" htmlFor="expense-amount">
          金額
        </label>
        <div className="flex min-h-16 items-center gap-3 rounded-2xl border border-stone-300 px-4 transition focus-within:border-lime-800 focus-within:ring-2 focus-within:ring-lime-800/15 sm:min-h-20 sm:px-5">
          <span aria-hidden="true" className="text-xl font-semibold text-stone-500 sm:text-2xl">
            ¥
          </span>
          <input
            className="min-w-0 flex-1 border-0 bg-transparent text-3xl font-bold tracking-tight outline-none placeholder:text-stone-300 sm:text-4xl"
            id="expense-amount"
            inputMode="numeric"
            min="1"
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0"
            step="1"
            type="number"
            value={amount}
          />
          <span className="text-sm text-stone-500">円</span>
        </div>
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-stone-700">カテゴリ</legend>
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
                  onClick={() => setCategoryId(category.id)}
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
            <p>支出カテゴリがありません。</p>
            <Link className="mt-2 inline-block font-semibold text-lime-900 underline underline-offset-4" href="/categories">
              カテゴリを追加する
            </Link>
          </div>
        )}
      </fieldset>

      <div>
        <label className="mb-2 block text-sm font-semibold text-stone-700" htmlFor="expense-date">
          日付
        </label>
        <input
          className="min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-base outline-none transition focus:border-lime-800 focus:ring-2 focus:ring-lime-800/15"
          id="expense-date"
          onChange={(event) => setDate(event.target.value)}
          required
          type="date"
          value={date}
        />
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <label className="text-sm font-semibold text-stone-700" htmlFor="expense-memo">
            メモ <span className="font-normal text-stone-500">（任意）</span>
          </label>
          <span className="text-xs text-stone-500">{memo.length}/500</span>
        </div>
        <textarea
          className="min-h-24 w-full resize-y rounded-xl border border-stone-300 px-4 py-3 text-base outline-none transition placeholder:text-stone-400 focus:border-lime-800 focus:ring-2 focus:ring-lime-800/15"
          id="expense-memo"
          maxLength={500}
          onChange={(event) => setMemo(event.target.value)}
          placeholder="例：昼食"
          rows={3}
          value={memo}
        />
      </div>

      <div className="border-t border-stone-100 pt-5 sm:pt-6">
        <button
          className="min-h-12 w-full rounded-xl bg-stone-900 px-5 text-base font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
          disabled
          type="submit"
        >
          支出を登録
        </button>
        <p className="mt-3 text-center text-xs text-stone-500" role="status">
          登録処理は準備中です。
        </p>
      </div>
    </form>
  );
}
