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
