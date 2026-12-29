import Link from "next/link";

/** 支出一覧画面に表示する URL クエリ。 */
type ExpensesPageProps = {
  searchParams: Promise<{ created?: string | string[] }>;
};

/** 支出画面と支出登録画面へのリンクを表示する。 */
export default async function ExpensesPage({ searchParams }: ExpensesPageProps) {
  const params = await searchParams;
  const isCreated = params.created === "1";

  return (
    <section aria-labelledby="page-title" className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold tracking-[0.16em] text-lime-950">家計簿アプリ</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" id="page-title">
            支出
          </h1>
        </div>
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white transition hover:bg-stone-700"
          href="/expenses/new"
        >
          支出を登録
        </Link>
      </div>
      {isCreated && (
        <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900" role="status">
          支出を登録しました。
        </p>
      )}
      <div className="mt-7 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:mt-9 sm:p-8">
        <p className="text-stone-600">支出一覧は準備中です。</p>
      </div>
    </section>
  );
}
