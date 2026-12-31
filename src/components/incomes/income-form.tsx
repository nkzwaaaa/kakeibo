import { ExpenseForm } from "@/components/expenses/expense-form";

type IncomeFormProps = {
  categories: { id: string; name: string; icon: string | null }[];
  today: string;
  initialIncome?: {
    id: string;
    amount: number;
    categoryId: string;
    date: string;
    memo: string | null;
  };
};

/** 収入カテゴリを使う登録・編集フォームを表示する。 */
export function IncomeForm({ categories, today, initialIncome }: IncomeFormProps) {
  return (
    <ExpenseForm
      categories={categories}
      initialTransaction={initialIncome}
      today={today}
      transactionType="income"
    />
  );
}
