import { prisma } from "../src/lib/prisma";

const seedUserEmail =
  process.env.SEED_USER_EMAIL ?? "seed-user@kakeibo.local";

const expenseCategories = [
  "食費",
  "住居",
  "交通",
  "日用品",
  "娯楽",
  "光熱費",
  "通信",
  "その他",
];

async function main() {
  const user = await prisma.user.upsert({
    where: { email: seedUserEmail },
    update: {},
    create: {
      email: seedUserEmail,
      // Seed用アカウントではログインできないよう、認証不能な値を設定する。
      passwordHash: "!seed-user-disabled",
    },
  });

  const result = await prisma.category.createMany({
    data: expenseCategories.map((name) => ({
      userId: user.id,
      name,
      type: "EXPENSE",
    })),
    skipDuplicates: true,
  });

  console.log(
    `Seeded ${result.count} expense categories for ${seedUserEmail}.`,
  );
}

try {
  await main();
} catch (error) {
  console.error("Failed to seed development categories.", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
