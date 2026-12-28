import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { listCategoriesForUserEmail } from "@/services/category-service";

/** 今日の日付を日本時間の YYYY-MM-DD 形式で返す。 */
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

/** 支出登録フォームとログインユーザーの支出カテゴリを表示する。 */
export default async function NewExpensePage() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) redirect("/login");

  const allCategories = await listCategoriesForUserEmail(email);
  const categories = allCategories
    .filter((category) => category.type === "EXPENSE")
    .map(({ id, name, icon }) => ({ id, name, icon }));

  return (
    <section aria-labelledby="page-title" className="mx-auto max-w-3xl">
      <Link
        className="text-sm font-semibold text-stone-600 underline decoration-stone-300 underline-offset-4 hover:text-stone-950"
        href="/expenses"
      >
        支出一覧へ戻る
      </Link>
      <p className="mt-7 text-sm font-semibold tracking-[0.16em] text-lime-950">家計簿アプリ</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" id="page-title">
        支出を登録
      </h1>
      <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-base">
        金額、カテゴリ、日付を入力してください。メモは任意です。
      </p>
      <ExpenseForm categories={categories} today={getTodayInJapan()} />
    </section>
  );
}
