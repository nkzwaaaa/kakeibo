import Link from "next/link";

type IncomesPageProps = {
  searchParams: Promise<{ created?: string | string[] }>;
};

/** 収入の登録先と登録完了状態を表示する。 */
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
      <div className="mt-7 rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-sm sm:mt-9 sm:p-10">
        <h2 className="text-lg font-semibold text-stone-900">収入一覧は準備中です</h2>
        <p className="mt-2 text-sm text-stone-600">登録済みの収入はデータベースに保存されています。</p>
      </div>
    </section>
  );
}
