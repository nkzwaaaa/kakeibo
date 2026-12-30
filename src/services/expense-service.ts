import { prisma } from "@/lib/prisma";
import type { ExpenseInput } from "@/features/expenses/validation";

/** 認証ユーザーの支出を日付の新しい順に取得する。 */
export async function listExpensesForUserEmail(
  email: string,
  range: { from?: string; to?: string } = {},
) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "user-not-found" as const };

  const date = {
    ...(range.from ? { gte: new Date(`${range.from}T00:00:00.000Z`) } : {}),
    ...(range.to ? { lt: new Date(`${range.to}T00:00:00.000Z`) } : {}),
  };

  const expenses = await prisma.expense.findMany({
    where: {
      userId: user.id,
      ...(range.from || range.to ? { date } : {}),
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      amount: true,
      categoryId: true,
      category: { select: { name: true } },
      date: true,
      memo: true,
    },
  });

  return {
    kind: "listed" as const,
    items: expenses.map(({ category, date: expenseDate, ...expense }) => ({
      ...expense,
      categoryName: category.name,
      date: expenseDate.toISOString().slice(0, 10),
    })),
  };
}

/** 認証ユーザーが所有する支出を ID で取得する。 */
export async function getExpenseForUserEmail(email: string, expenseId: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "user-not-found" as const };

  const expense = await prisma.expense.findFirst({
    where: { id: expenseId, userId: user.id },
    select: {
      id: true,
      amount: true,
      categoryId: true,
      category: { select: { name: true } },
      date: true,
      memo: true,
    },
  });
  if (!expense) return { kind: "not-found" as const };

  const { category, date, ...fields } = expense;
  return {
    kind: "found" as const,
    expense: {
      ...fields,
      categoryName: category.name,
      date: date.toISOString().slice(0, 10),
    },
  };
}

/** ログインユーザーが所有する支出を検証して更新する。 */
export async function updateExpenseForUserEmail(email: string, expenseId: string, input: ExpenseInput) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "user-not-found" as const };

  const ownedExpense = await prisma.expense.findFirst({
    where: { id: expenseId, userId: user.id },
    select: { id: true },
  });
  if (!ownedExpense) return { kind: "not-found" as const };

  const category = await prisma.category.findFirst({
    where: { id: input.categoryId, userId: user.id, type: "EXPENSE" },
    select: { id: true },
  });
  if (!category) return { kind: "invalid-category" as const };

  const updateResult = await prisma.expense.updateMany({
    where: { id: expenseId, userId: user.id },
    data: {
      amount: input.amount,
      categoryId: category.id,
      date: new Date(`${input.date}T00:00:00.000Z`),
      memo: input.memo,
    },
  });
  if (updateResult.count === 0) return { kind: "not-found" as const };

  const expense = await prisma.expense.findFirst({
    where: { id: expenseId, userId: user.id },
    select: { id: true, amount: true, categoryId: true, date: true, memo: true },
  });
  if (!expense) return { kind: "not-found" as const };

  return {
    kind: "updated" as const,
    expense: { ...expense, date: expense.date.toISOString().slice(0, 10) },
  };
}

/** ログインユーザーが所有する支出を削除する。 */
export async function deleteExpenseForUserEmail(email: string, expenseId: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "not-found" as const };

  const result = await prisma.expense.deleteMany({
    where: { id: expenseId, userId: user.id },
  });
  if (result.count === 0) return { kind: "not-found" as const };

  return { kind: "deleted" as const };
}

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
