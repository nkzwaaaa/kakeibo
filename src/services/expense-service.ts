import { prisma } from "@/lib/prisma";
import type { ExpenseInput } from "@/features/expenses/validation";

/** 認証ユーザーの支出カテゴリを検証して支出を登録する。 */
export async function createExpenseForUserEmail(email: string, input: ExpenseInput) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "user-not-found" as const };

  const category = await prisma.category.findFirst({
    where: {
      id: input.categoryId,
      userId: user.id,
      type: "EXPENSE",
    },
    select: { id: true },
  });
  if (!category) return { kind: "invalid-category" as const };

  const expense = await prisma.expense.create({
    data: {
      userId: user.id,
      categoryId: category.id,
      amount: input.amount,
      date: new Date(`${input.date}T00:00:00.000Z`),
      memo: input.memo,
    },
    select: {
      id: true,
      amount: true,
      categoryId: true,
      date: true,
      memo: true,
    },
  });

  return { kind: "created" as const, expense };
}
