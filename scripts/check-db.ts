import "dotenv/config";
import { prisma } from "../src/lib/prisma";

try {
  const result = await prisma.$queryRaw<{ database: string }[]>`
    SELECT current_database() AS database
  `;

  console.log(`Connected to PostgreSQL database: ${result[0]?.database}`);
} catch (error) {
  console.error("Failed to connect to PostgreSQL.", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
