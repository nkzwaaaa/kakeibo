"use server";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

export type SignupState = { error?: string; success?: boolean };

export async function signup(_previousState: SignupState, formData: FormData): Promise<SignupState> {
  const rawEmail = formData.get("email");
  const password = formData.get("password");
  if (typeof rawEmail !== "string" || typeof password !== "string") {
    return { error: "メールアドレスとパスワードを入力してください。" };
  }

  const email = rawEmail.trim().toLowerCase();
  if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "有効なメールアドレスを入力してください。" };
  }
  if (password.length < 8 || password.length > 128) {
    return { error: "パスワードは8文字以上128文字以内で入力してください。" };
  }

  try {
    await prisma.user.create({ data: { email, passwordHash: await hashPassword(password) } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "このメールアドレスは既に登録されています。" };
    }
    throw error;
  }
  return { success: true };
}
