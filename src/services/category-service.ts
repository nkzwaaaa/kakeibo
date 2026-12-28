import { prisma } from "@/lib/prisma";
import type { CategoryType } from "@/generated/prisma/enums";

async function findUserIdByEmail(email: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  return user?.id ?? null;
}

export function listCategoriesForUserEmail(email: string) {
  return prisma.category.findMany({
    where: {
      user: {
        is: { email: email.trim().toLowerCase() },
      },
    },
    orderBy: [{ type: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      type: true,
      icon: true,
    },
  });
}

export async function createCategoryForUserEmail(
  email: string,
  input: { name: string; type: CategoryType; icon: string | null },
) {
  const userId = await findUserIdByEmail(email);
  if (!userId) return null;

  return prisma.category.create({
    data: {
      userId,
      name: input.name,
      type: input.type,
      icon: input.icon,
    },
    select: {
      id: true,
      name: true,
      type: true,
      icon: true,
    },
  });
}

export async function updateCategoryForUserEmail(email: string, id: string, name: string) {
  const userId = await findUserIdByEmail(email);
  if (!userId) return null;

  return prisma.category.update({
    where: { id, userId },
    data: { name },
    select: { id: true, name: true, type: true, icon: true },
  });
}

export async function deleteCategoryForUserEmail(email: string, id: string) {
  const userId = await findUserIdByEmail(email);
  if (!userId) return null;

  return prisma.category.delete({
    where: { id, userId },
    select: { id: true },
  });
}
