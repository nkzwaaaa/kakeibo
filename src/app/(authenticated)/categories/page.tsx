import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CategoryForm } from "@/components/categories/category-form";
import { listCategoriesForUserEmail } from "@/services/category-service";

const categoryGroups = [
  { type: "EXPENSE", title: "支出カテゴリ", emptyMessage: "支出カテゴリはありません。" },
  { type: "INCOME", title: "収入カテゴリ", emptyMessage: "収入カテゴリはありません。" },
] as const;

const iconSymbols: Record<string, string> = {
  utensils: "🍴",
};

export default async function CategoriesPage() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) redirect("/login");

  const categories = await listCategoriesForUserEmail(email);

  return (
    <section aria-labelledby="page-title" className="mx-auto max-w-5xl">
      <p className="text-sm font-semibold tracking-[0.16em] text-lime-950">家計簿アプリ</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" id="page-title">
        カテゴリ
      </h1>
      <p className="mt-3 text-sm leading-6 text-stone-600 sm:text-base">
        支出と収入のカテゴリを確認できます。
      </p>

      <CategoryForm />

      <div className="mt-7 grid gap-5 md:mt-9 md:grid-cols-2 md:gap-6">
        {categoryGroups.map((group) => {
          const groupCategories = categories.filter((category) => category.type === group.type);

          return (
            <section
              aria-labelledby={`category-group-${group.type}`}
              className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
              key={group.type}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-stone-900" id={`category-group-${group.type}`}>
                  {group.title}
                </h2>
                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600">
                  {groupCategories.length}件
                </span>
              </div>

              {groupCategories.length > 0 ? (
                <ul className="mt-4 divide-y divide-stone-100">
                  {groupCategories.map((category) => (
                    <li className="flex min-h-16 items-center gap-3 py-2" key={category.id}>
                      <span
                        aria-hidden="true"
                        className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-lime-50 text-sm font-semibold text-lime-950"
                        title={category.icon ?? undefined}
                      >
                        {(category.icon && iconSymbols[category.icon]) ||
                          (category.type === "EXPENSE" ? "↘" : "↗")}
                      </span>
                      <span className="min-w-0 break-words font-medium text-stone-800">
                        {category.name}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-2xl bg-stone-50 px-4 py-5 text-sm text-stone-500">
                  {group.emptyMessage}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
