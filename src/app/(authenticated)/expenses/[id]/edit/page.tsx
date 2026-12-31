import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { isValidExpenseId } from "@/features/expenses/validation";
import { listCategoriesForUserEmail } from "@/services/category-service";
import { getExpenseForUserEmail } from "@/services/expense-service";

type EditExpensePageProps = {
  params: Promise<{ id: string }>;
};

/** 日本時間の今日を YYYY-MM-DD 形式で返す。 */
function getTodayInJapan() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

/** URL の支出 ID に対応する編集フォームを表示する。 */
export default async function EditExpensePage({ params }: EditExpensePageProps) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) redirect("/login");

  const { id } = await params;
  if (!isValidExpenseId(id)) notFound();

  const [result, allCategories] = await Promise.all([
    getExpenseForUserEmail(email, id),
    listCategoriesForUserEmail(email),
  ]);
  if (result.kind !== "found") notFound();

  const categories = allCategories
    .filter((category) => category.type === "EXPENSE")
    .map(({ id: categoryId, name, icon }) => ({ id: categoryId, name, icon }));

  return (
    <section aria-labelledby="page-title" className="mx-auto max-w-3xl">
      <Link
        className="inline-flex min-h-11 items-center text-sm font-semibold text-stone-700 underline-offset-4 hover:text-stone-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900"
        href={`/expenses/${result.expense.id}`}
      >
        ← 支出詳細へ戻る
      </Link>
      <p className="mt-5 text-sm font-semibold tracking-[0.16em] text-lime-950">家計簿アプリ</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" id="page-title">
        支出を編集
      </h1>
      <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-base">
        変更したい項目を入力し、保存してください。
      </p>
      <ExpenseForm categories={categories} initialTransaction={result.expense} today={getTodayInJapan()} />
    </section>
  );
}
