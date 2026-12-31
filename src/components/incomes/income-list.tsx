"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listIncomes, type IncomeListItem } from "@/features/incomes/api";
import { ApiClientError } from "@/lib/api/client";

type IncomeListState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; items: IncomeListItem[] };

const yenFormatter = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
  maximumFractionDigits: 0,
});

/** YYYY-MM-DD を日本語の日付表示へ変換する。 */
function formatIncomeDate(date: string) {
  const [year, month, day] = date.split("-");
  return `${year}年${Number(month)}月${Number(day)}日`;
}

/** 収入一覧を取得し、Loading・Error・Empty・Success 状態を表示する。 */
export function IncomeList() {
  const [state, setState] = useState<IncomeListState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCurrentRequest = true;

    void listIncomes()
      .then((items) => {
        if (isCurrentRequest) setState({ status: "success", items });
      })
      .catch((error: unknown) => {
        if (!isCurrentRequest) return;
        setState({
          status: "error",
          message:
            error instanceof ApiClientError
              ? error.message
              : "収入を取得できませんでした。通信状態を確認してください。",
        });
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [reloadKey]);

  if (state.status === "loading") {
    return (
      <section aria-label="収入を読み込み中" aria-live="polite" className="mt-7 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:mt-9 sm:p-8">
        <p className="text-sm font-medium text-stone-600">収入を読み込んでいます…</p>
        <div aria-hidden="true" className="mt-5 space-y-3">
          <div className="h-16 animate-pulse rounded-2xl bg-stone-100" />
          <div className="h-16 animate-pulse rounded-2xl bg-stone-100" />
        </div>
      </section>
    );
  }

  if (state.status === "error") {
    return (
      <section aria-labelledby="income-list-error-title" className="mt-7 rounded-3xl border border-red-200 bg-white p-5 shadow-sm sm:mt-9 sm:p-8">
        <h2 className="font-semibold text-red-900" id="income-list-error-title">
          収入を読み込めませんでした
        </h2>
        <p className="mt-2 text-sm text-red-800" role="alert">{state.message}</p>
        <button
          className="mt-5 min-h-11 rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white transition hover:bg-stone-700"
          onClick={() => {
            setState({ status: "loading" });
            setReloadKey((key) => key + 1);
          }}
          type="button"
        >
          再読み込み
        </button>
      </section>
    );
  }

  if (state.items.length === 0) {
    return (
      <section className="mt-7 rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-sm sm:mt-9 sm:p-10">
        <h2 className="text-lg font-semibold text-stone-900">収入はまだありません</h2>
        <p className="mt-2 text-sm text-stone-600">最初の収入を登録して、家計の記録を始めましょう。</p>
        <Link className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white transition hover:bg-stone-700" href="/incomes/new">
          収入を登録
        </Link>
      </section>
    );
  }

  return (
    <section aria-label="収入一覧" className="mt-7 sm:mt-9">
      <p className="mb-3 text-sm text-stone-600">{state.items.length}件</p>
      <ul className="space-y-3">
        {state.items.map((income) => (
          <li className="list-none" key={income.id}>
            <Link
              aria-label={`${formatIncomeDate(income.date)}、${income.categoryName}、${yenFormatter.format(income.amount)}の収入詳細`}
              className="block rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-stone-400 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 sm:p-5"
              href={`/incomes/${income.id}`}
            >
              <article className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <time className="text-sm text-stone-500" dateTime={income.date}>
                      {formatIncomeDate(income.date)}
                    </time>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-950">
                      {income.categoryName}
                    </span>
                  </div>
                  <p className="mt-2 break-words text-sm text-stone-600">{income.memo || "メモなし"}</p>
                </div>
                <p className="shrink-0 text-xl font-bold tabular-nums text-stone-900">
                  {yenFormatter.format(income.amount)}
                </p>
              </article>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
