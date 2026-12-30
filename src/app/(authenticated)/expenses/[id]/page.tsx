import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { DeleteExpenseButton } from "@/components/expenses/delete-expense-button";
import { isValidExpenseId } from "@/features/expenses/validation";
import { getExpenseForUserEmail } from "@/services/expense-service";

type ExpenseDetailPageProps = {
  params: Promise<{ id: string }>;
};

const yenFormatter = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
  maximumFractionDigits: 0,
});

/** URL の支出 ID に対応する支出詳細を表示する。 */
export default async function ExpenseDetailPage({ params }: ExpenseDetailPageProps) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) redirect("/login");

  const { id } = await params;
  if (!isValidExpenseId(id)) notFound();

  const result = await getExpenseForUserEmail(email, id);
  if (result.kind !== "found") notFound();

  const { expense } = result;
  const [year, month, day] = expense.date.split("-");
  const displayDate = `${year}年${Number(month)}月${Number(day)}日`;

  return (
    <section aria-labelledby="page-title" className="mx-auto max-w-3xl">
      <Link
        className="inline-flex min-h-11 items-center text-sm font-semibold text-stone-700 underline-offset-4 hover:text-stone-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
        href="/expenses"
      >
        ← 支出一覧へ戻る
      </Link>

      <div className="mt-5 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:mt-7 sm:p-8">
        <p className="text-sm font-semibold tracking-[0.16em] text-lime-950">支出の記録</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900" id="page-title">
          支出詳細
        </h1>

        <dl className="mt-7 divide-y divide-stone-200">
          <div className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-sm font-medium text-stone-500">金額</dt>
            <dd className="text-2xl font-bold tabular-nums text-stone-900">
              {yenFormatter.format(expense.amount)}
            </dd>
          </div>
          <div className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-sm font-medium text-stone-500">カテゴリ</dt>
            <dd>
              <span className="inline-flex rounded-full bg-lime-50 px-3 py-1 text-sm font-semibold text-lime-950">
                {expense.categoryName}
              </span>
            </dd>
          </div>
          <div className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="text-sm font-medium text-stone-500">日付</dt>
            <dd className="text-sm font-medium text-stone-900">
              <time dateTime={expense.date}>{displayDate}</time>
            </dd>
          </div>
          <div className="flex flex-col gap-2 py-5 sm:flex-row sm:items-start sm:justify-between">
            <dt className="text-sm font-medium text-stone-500">メモ</dt>
            <dd className="max-w-xl whitespace-pre-wrap break-words text-sm text-stone-900 sm:text-right">
              {expense.memo || "メモなし"}
            </dd>
          </div>
        </dl>
        <div className="flex flex-wrap items-center gap-3 border-t border-stone-100 pt-5">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white transition hover:bg-stone-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
            href={`/expenses/${expense.id}/edit`}
          >
            この支出を編集
          </Link>
          <DeleteExpenseButton expenseId={expense.id} />
        </div>
      </div>
    </section>
  );
}
