"use client";

import { useEffect, useState } from "react";
import {
  getCategoryExpenseSummary,
  type CategoryExpenseSummary as CategoryExpenseSummaryData,
} from "@/features/dashboard/api";
import { ApiClientError } from "@/lib/api/client";

type CategoryExpenseBreakdownProps = {
  yearMonth: string;
};

type BreakdownState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; summary: CategoryExpenseSummaryData };

const yenFormatter = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
  maximumFractionDigits: 0,
});

/** 指定月の支出をカテゴリごとに集計して表示する。 */
export function CategoryExpenseBreakdown({ yearMonth }: CategoryExpenseBreakdownProps) {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<BreakdownState>({ status: "loading" });

  useEffect(() => {
    let isCurrentRequest = true;

    void getCategoryExpenseSummary(yearMonth)
      .then((summary) => {
        if (isCurrentRequest) setState({ status: "success", summary });
      })
      .catch((error: unknown) => {
        if (!isCurrentRequest) return;
        setState({
          status: "error",
          message:
            error instanceof ApiClientError
              ? error.message
              : "カテゴリ別の支出を取得できませんでした。通信状態を確認してください。",
        });
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [yearMonth, reloadKey]);

  return (
    <section aria-labelledby="category-expense-title" className="mt-7 sm:mt-9">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold tracking-[0.16em] text-lime-950">支出の内訳</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900" id="category-expense-title">
            カテゴリ別
          </h2>
        </div>
        {state.status === "success" && (
          <p className="text-sm text-stone-600">{state.summary.yearMonth.replace("-", "年")}月</p>
        )}
      </div>

      {state.status === "loading" && (
        <div aria-busy="true" aria-label="カテゴリ別支出を読み込み中" className="mt-5 space-y-3 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
          <div aria-hidden="true" className="h-12 animate-pulse rounded-xl bg-stone-100" />
          <div aria-hidden="true" className="h-12 animate-pulse rounded-xl bg-stone-100" />
          <div aria-hidden="true" className="h-12 animate-pulse rounded-xl bg-stone-100" />
        </div>
      )}

      {state.status === "error" && (
        <div className="mt-5 rounded-2xl border border-red-200 bg-white p-5" role="alert">
          <p className="text-sm text-red-800">{state.message}</p>
          <button
            className="mt-4 min-h-10 rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white transition hover:bg-stone-700"
            onClick={() => {
              setState({ status: "loading" });
              setReloadKey((key) => key + 1);
            }}
            type="button"
          >
            再読み込み
          </button>
        </div>
      )}

      {state.status === "success" && (
        <div className="mt-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
          {state.summary.items.length === 0 ? (
            <p className="py-4 text-center text-sm text-stone-600" role="status">
              この月の支出はありません。
            </p>
          ) : (
            <>
              <ul className="divide-y divide-stone-100">
                {state.summary.items.map((item) => {
                  const proportion =
                    state.summary.expenseTotal === 0
                      ? 0
                      : (item.total / state.summary.expenseTotal) * 100;
                  return (
                    <li
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-4 first:pt-0 last:pb-4 sm:grid-cols-[minmax(8rem,0.7fr)_minmax(0,1fr)_auto]"
                      key={item.categoryId}
                    >
                      <span className="break-words text-sm font-semibold text-stone-800">
                        {item.categoryName}
                      </span>
                      <div
                        aria-hidden="true"
                        className="col-span-2 h-1.5 overflow-hidden rounded-full bg-stone-100 sm:col-span-1"
                      >
                        <div
                          className="h-full rounded-full bg-lime-700"
                          style={{ width: `${proportion}%` }}
                        />
                      </div>
                      <span className="text-right text-base font-bold tabular-nums text-stone-900">
                        {yenFormatter.format(item.total)}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="flex items-center justify-between gap-4 border-t border-stone-200 pt-4">
                <span className="text-sm font-semibold text-stone-600">カテゴリ合計</span>
                <span className="text-lg font-bold tabular-nums text-stone-900">
                  {yenFormatter.format(state.summary.expenseTotal)}
                </span>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
