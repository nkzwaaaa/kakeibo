import Link from "next/link";

/** 指定された支出が存在しない場合に表示する。 */
export default function ExpenseNotFound() {
  return (
    <section className="mx-auto max-w-3xl rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-sm sm:p-10">
      <h1 className="text-2xl font-bold text-stone-900">支出が見つかりません</h1>
      <p className="mt-3 text-sm text-stone-600">
        削除されたか、表示する権限がない可能性があります。
      </p>
      <Link
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white transition hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
        href="/expenses"
      >
        支出一覧へ戻る
      </Link>
    </section>
  );
}
