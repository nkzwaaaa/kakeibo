import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { DeleteIncomeButton } from "@/components/incomes/delete-income-button";
import { isValidIncomeId } from "@/features/incomes/validation";
import { getIncomeForUserEmail } from "@/services/income-service";

type IncomeDetailPageProps = {
  params: Promise<{ id: string }>;
};

const yenFormatter = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
  maximumFractionDigits: 0,
});

/** URL の収入 ID に対応する収入詳細を表示する。 */
export default async function IncomeDetailPage({ params }: IncomeDetailPageProps) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) redirect("/login");

  const { id } = await params;
  if (!isValidIncomeId(id)) notFound();

  const result = await getIncomeForUserEmail(email, id);
  if (result.kind !== "found") notFound();

  const { income } = result;
  const [year, month, day] = income.date.split("-");
  const displayDate = `${year}年${Number(month)}月${Number(day)}日`;

  return (
    <section aria-labelledby="page-title" className="mx-auto max-w-3xl">
      <Link
        className="inline-flex min-h-11 items-center text-sm font-semibold text-stone-700 underline-offset-4 hover:text-stone-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
        href="/incomes"
      >
        ← 収入一覧へ戻る
      </Link>
      <div className="mt-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:mt-7 sm:p-8">
        <p className="text-sm font-semibold tracking-[0.16em] text-lime-950">家計簿アプリ</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900" id="page-title">
          収入詳細
        </h1>
        <dl className="mt-7 divide-y divide-stone-200">
          <div className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-sm font-medium text-stone-500">金額</dt>
            <dd className="text-2xl font-bold tabular-nums text-stone-900">
              {yenFormatter.format(income.amount)}
            </dd>
          </div>
          <div className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-sm font-medium text-stone-500">カテゴリ</dt>
            <dd>
              <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-950">
                {income.categoryName}
              </span>
            </dd>
          </div>
          <div className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-sm font-medium text-stone-500">日付</dt>
            <dd className="text-sm font-medium text-stone-900">
              <time dateTime={income.date}>{displayDate}</time>
            </dd>
          </div>
          <div className="flex flex-col gap-2 py-5 sm:flex-row sm:items-start sm:justify-between">
            <dt className="text-sm font-medium text-stone-500">メモ</dt>
            <dd className="max-w-xl whitespace-pre-wrap break-words text-sm text-stone-900 sm:text-right">
              {income.memo || "メモなし"}
            </dd>
          </div>
        </dl>
        <div className="flex flex-wrap items-center gap-3 border-t border-stone-100 pt-5">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white transition hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            href={`/incomes/${income.id}/edit`}
          >
            この収入を編集
          </Link>
          <DeleteIncomeButton incomeId={income.id} />
        </div>
      </div>
    </section>
  );
}
