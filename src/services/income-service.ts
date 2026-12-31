import { prisma } from "@/lib/prisma";
import type { IncomeInput } from "@/features/incomes/validation";

/** 支出一覧と同じ表示形式で収入一覧を返す。 */
export async function listIncomesForUserEmail(email: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "user-not-found" as const };

  const incomes = await prisma.income.findMany({
    where: { userId: user.id },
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
    items: incomes.map(({ category, date, ...income }) => ({
      ...income,
      categoryName: category.name,
      date: date.toISOString().slice(0, 10),
    })),
  };
}

/** ログインユーザーが所有する収入を1件取得する。 */
export async function getIncomeForUserEmail(email: string, incomeId: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "user-not-found" as const };

  const income = await prisma.income.findFirst({
    where: { id: incomeId, userId: user.id },
    select: {
      id: true,
      amount: true,
      categoryId: true,
      category: { select: { name: true } },
      date: true,
      memo: true,
    },
  });
  if (!income) return { kind: "not-found" as const };

  const { category, date, ...fields } = income;
  return {
    kind: "found" as const,
    income: {
      ...fields,
      categoryName: category.name,
      date: date.toISOString().slice(0, 10),
    },
  };
}

/** 認証ユーザーの収入カテゴリを検証して収入を登録する。 */
export async function createIncomeForUserEmail(email: string, input: IncomeInput) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "user-not-found" as const };

  const category = await prisma.category.findFirst({
    where: { id: input.categoryId, userId: user.id, type: "INCOME" },
    select: { id: true },
  });
  if (!category) return { kind: "invalid-category" as const };

  const income = await prisma.income.create({
    data: {
      userId: user.id,
      categoryId: category.id,
      amount: input.amount,
      date: new Date(`${input.date}T00:00:00.000Z`),
      memo: input.memo,
    },
    select: { id: true, amount: true, categoryId: true, date: true, memo: true },
  });

  return { kind: "created" as const, income };
}

/** ログインユーザーが所有する収入を検証して更新する。 */
export async function updateIncomeForUserEmail(email: string, incomeId: string, input: IncomeInput) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "user-not-found" as const };

  const ownedIncome = await prisma.income.findFirst({
    where: { id: incomeId, userId: user.id },
    select: { id: true },
  });
  if (!ownedIncome) return { kind: "not-found" as const };

  const category = await prisma.category.findFirst({
    where: { id: input.categoryId, userId: user.id, type: "INCOME" },
    select: { id: true },
  });
  if (!category) return { kind: "invalid-category" as const };

  const updateResult = await prisma.income.updateMany({
    where: { id: incomeId, userId: user.id },
    data: {
      amount: input.amount,
      categoryId: category.id,
      date: new Date(`${input.date}T00:00:00.000Z`),
      memo: input.memo,
    },
  });
  if (updateResult.count === 0) return { kind: "not-found" as const };

  const income = await prisma.income.findFirst({
    where: { id: incomeId, userId: user.id },
    select: { id: true, amount: true, categoryId: true, date: true, memo: true },
  });
  if (!income) return { kind: "not-found" as const };

  return {
    kind: "updated" as const,
    income: { ...income, date: income.date.toISOString().slice(0, 10) },
  };
}

/** ログインユーザーが所有する収入を削除する。 */
export async function deleteIncomeForUserEmail(email: string, incomeId: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return { kind: "not-found" as const };

  const result = await prisma.income.deleteMany({
    where: { id: incomeId, userId: user.id },
  });
  if (result.count === 0) return { kind: "not-found" as const };

  return { kind: "deleted" as const };
}
