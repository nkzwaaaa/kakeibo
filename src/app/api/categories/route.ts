import { auth } from "@/auth";
import { Prisma } from "@/generated/prisma/client";
import { createCategoryForUserEmail, listCategoriesForUserEmail } from "@/services/category-service";

export async function GET() {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    return Response.json(
      { error: { code: "UNAUTHENTICATED", message: "ログインしてください。" } },
      { status: 401 },
    );
  }

  const categories = await listCategoriesForUserEmail(email);
  return Response.json({ categories });
}

export async function POST(request: Request) {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    return Response.json(
      { error: { code: "UNAUTHENTICATED", message: "ログインしてください。" } },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: { code: "INVALID_REQUEST", message: "リクエストの形式が正しくありません。" } },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { error: { code: "INVALID_REQUEST", message: "リクエストの形式が正しくありません。" } },
      { status: 400 },
    );
  }

  const input = body as Record<string, unknown>;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const type = input.type;
  const rawIcon = input.icon;
  const icon = typeof rawIcon === "string" ? rawIcon.trim() || null : null;

  if (!name || name.length > 100) {
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "カテゴリ名を1〜100文字で入力してください。",
          details: { name: "カテゴリ名を1〜100文字で入力してください。" },
        },
      },
      { status: 422 },
    );
  }

  if (type !== "EXPENSE" && type !== "INCOME") {
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "カテゴリ種別を選択してください。",
          details: { type: "支出または収入を選択してください。" },
        },
      },
      { status: 422 },
    );
  }

  if (rawIcon !== undefined && rawIcon !== null && typeof rawIcon !== "string") {
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "アイコンの値が正しくありません。",
          details: { icon: "アイコンの値が正しくありません。" },
        },
      },
      { status: 422 },
    );
  }

  if (icon && icon.length > 50) {
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "アイコンは50文字以内で入力してください。",
          details: { icon: "アイコンは50文字以内で入力してください。" },
        },
      },
      { status: 422 },
    );
  }

  try {
    const category = await createCategoryForUserEmail(email, {
      name,
      type,
      icon,
    });

    if (!category) {
      return Response.json(
        { error: { code: "NOT_FOUND", message: "ユーザー情報が見つかりません。" } },
        { status: 404 },
      );
    }

    return Response.json({ category }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json(
        {
          error: {
            code: "CONFLICT",
            message: "同じ種別に同じカテゴリ名が登録されています。",
          },
        },
        { status: 409 },
      );
    }
    throw error;
  }
}
