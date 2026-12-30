import { ExpenseForm } from "@/components/expenses/expense-form";

type IncomeFormProps = {
  categories: { id: string; name: string; icon: string | null }[];
  today: string;
};

/** 収入カテゴリを使う共通登録フォームを表示する。 */
export function IncomeForm({ categories, today }: IncomeFormProps) {
  return <ExpenseForm categories={categories} today={today} transactionType="income" />;
}
