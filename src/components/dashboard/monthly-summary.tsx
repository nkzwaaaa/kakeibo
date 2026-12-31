"use client";

import { useEffect, useState } from "react";
import { CategoryExpenseBreakdown } from "@/components/dashboard/category-expense-breakdown";
import { getMonthlySummary, type MonthlySummary as MonthlySummaryData } from "@/features/dashboard/api";
import { ApiClientError } from "@/lib/api/client";

type MonthlySummaryProps = {
  initialYearMonth: string;
};

type SummaryState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; summary: MonthlySummaryData };

const yenFormatter = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
  maximumFractionDigits: 0,
});

const summaryCards = [
  { key: "incomeTotal", label: "今月の収入", color: "text-emerald-800" },
  { key: "expenseTotal", label: "今月の支出", color: "text-orange-800" },
  { key: "balance", label: "今月の収支", color: "text-stone-900" },
] as const;

/** YYYY-MM を日本語の年月表示へ変換する。 */
function formatYearMonth(yearMonth: string) {
  const [year, month] = yearMonth.split("-");
  return `${year}年${Number(month)}月`;
}

/** 指定月を変更しながら収入・支出・収支の集計カードを表示する。 */
export function MonthlySummary({ initialYearMonth }: MonthlySummaryProps) {
  const [yearMonth, setYearMonth] = useState(initialYearMonth);
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<SummaryState>({ status: "loading" });

  useEffect(() => {
    let isCurrentRequest = true;

    void getMonthlySummary(yearMonth)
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
              : "月間収支を取得できませんでした。通信状態を確認してください。",
        });
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [yearMonth, reloadKey]);

  const summary = state.status === "success" ? state.summary : null;

  return (
    <section aria-labelledby="monthly-summary-title" className="mt-7 sm:mt-9">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-[0.16em] text-lime-950">月間の家計状況</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900" id="monthly-summary-title">
            {formatYearMonth(yearMonth)}
          </h2>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-stone-700" htmlFor="dashboard-month">
            表示する月
          </label>
          <input
            className="min-h-11 rounded-xl border border-stone-300 bg-white px-3 text-base text-stone-900 outline-none transition focus:border-lime-800 focus:ring-2 focus:ring-lime-800/15"
            id="dashboard-month"
            onChange={(event) => {
              if (event.target.value) {
                setState({ status: "loading" });
                setYearMonth(event.target.value);
              }
            }}
            type="month"
            value={yearMonth}
          />
        </div>
      </div>

      {state.status === "error" ? (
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
      ) : (
        <div aria-busy={state.status === "loading"} className="mt-5 grid gap-3 sm:grid-cols-3 sm:gap-4">
          {summaryCards.map((card) => {
            const amount = summary?.[card.key];
            const isNegativeBalance = card.key === "balance" && amount !== undefined && amount < 0;
            return (
              <article
                className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${
                  isNegativeBalance ? "border-rose-200 bg-rose-50/70" : "border-stone-200 bg-white"
                }`}
                key={card.key}
              >
                <h3 className="text-sm font-medium text-stone-600">{card.label}</h3>
                {amount === undefined ? (
                  <div aria-hidden="true" className="mt-4 h-8 w-32 animate-pulse rounded bg-stone-100" />
                ) : (
                  <p
                    aria-label={
                      isNegativeBalance
                        ? `${card.label} マイナス${yenFormatter.format(Math.abs(amount))}`
                        : undefined
                    }
                    className={`mt-3 break-words text-2xl font-bold tabular-nums sm:text-3xl ${
                      isNegativeBalance ? "text-rose-800" : card.color
                    }`}
                  >
                    {isNegativeBalance ? (
                      <>
                        <span aria-hidden="true">−</span>
                        {yenFormatter.format(Math.abs(amount))}
                      </>
                    ) : (
                      yenFormatter.format(amount)
                    )}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
      {state.status === "success" && state.summary.incomeTotal === 0 && state.summary.expenseTotal === 0 && (
        <p className="mt-4 text-sm text-stone-600" role="status">
          この月の収入・支出はありません。合計を 0 円として表示しています。
        </p>
      )}
      <CategoryExpenseBreakdown yearMonth={yearMonth} />
    </section>
  );
}
