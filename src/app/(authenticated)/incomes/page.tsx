import Link from "next/link";
import { IncomeList } from "@/components/incomes/income-list";

type IncomesPageProps = {
  searchParams: Promise<{
    created?: string | string[];
    updated?: string | string[];
    deleted?: string | string[];
  }>;
};

/** 収入一覧と登録・更新・削除の完了状態を表示する。 */
export default async function IncomesPage({ searchParams }: IncomesPageProps) {
  const params = await searchParams;

  return (
    <section aria-labelledby="page-title" className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-[0.16em] text-lime-950">家計簿アプリ</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" id="page-title">
            収入
          </h1>
        </div>
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white transition hover:bg-stone-700"
          href="/incomes/new"
        >
          収入を登録
        </Link>
      </div>
      {params.created === "1" && (
        <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900" role="status">
          収入を登録しました。
        </p>
      )}
      {params.updated === "1" && (
        <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900" role="status">
          収入を更新しました。
        </p>
      )}
      {params.deleted === "1" && (
        <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900" role="status">
          収入を削除しました。
        </p>
      )}
      <IncomeList />
    </section>
  );
}
