import { prisma } from "@/lib/prisma";
import type { CategoryType } from "@/generated/prisma/enums";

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
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) return null;

  return prisma.category.create({
    data: {
      userId: user.id,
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
