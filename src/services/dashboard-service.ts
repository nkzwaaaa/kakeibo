import { prisma } from "@/lib/prisma";
import { getYearMonthRange } from "@/features/dashboard/validation";

/** 認証ユーザーの指定月の収入合計・支出合計・収支を取得する。 */
export async function getMonthlySummaryForUserEmail(email: string, yearMonth: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "user-not-found" as const };

  const { start, end } = getYearMonthRange(yearMonth);
  const dateRange = { gte: start, lt: end };

  const [incomeResult, expenseResult] = await Promise.all([
    prisma.income.aggregate({
      where: { userId: user.id, date: dateRange },
      _sum: { amount: true },
    }),
    prisma.expense.aggregate({
      where: { userId: user.id, date: dateRange },
      _sum: { amount: true },
    }),
  ]);

  const incomeTotal = incomeResult._sum.amount ?? 0;
  const expenseTotal = expenseResult._sum.amount ?? 0;

  return {
    kind: "summarized" as const,
    summary: {
      yearMonth,
      incomeTotal,
      expenseTotal,
      balance: incomeTotal - expenseTotal,
    },
  };
}

/** 認証ユーザーの指定月の支出をカテゴリ別に合計する。 */
export async function getCategoryExpenseSummaryForUserEmail(email: string, yearMonth: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "user-not-found" as const };

  const { start, end } = getYearMonthRange(yearMonth);
  const groupedExpenses = await prisma.expense.groupBy({
    by: ["categoryId"],
    where: { userId: user.id, date: { gte: start, lt: end } },
    _sum: { amount: true },
  });

  const categories = await prisma.category.findMany({
    where: {
      id: { in: groupedExpenses.map((expense) => expense.categoryId) },
      userId: user.id,
      type: "EXPENSE",
    },
    select: { id: true, name: true },
  });
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));

  const items = groupedExpenses
    .map((expense) => ({
      categoryId: expense.categoryId,
      categoryName: categoryNames.get(expense.categoryId) ?? "カテゴリ不明",
      total: expense._sum.amount ?? 0,
    }))
    .sort((first, second) => second.total - first.total || first.categoryName.localeCompare(second.categoryName, "ja"));

  return {
    kind: "summarized" as const,
    summary: {
      yearMonth,
      expenseTotal: items.reduce((total, item) => total + item.total, 0),
      items,
    },
  };
}
