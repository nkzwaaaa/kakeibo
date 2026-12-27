import { prisma } from "@/lib/prisma";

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
