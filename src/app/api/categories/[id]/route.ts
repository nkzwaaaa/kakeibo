import { Prisma } from "@/generated/prisma/client";
import { auth } from "@/auth";
import {
  deleteCategoryForUserEmail,
  updateCategoryForUserEmail,
} from "@/services/category-service";

type CategoryRouteContext = {
  params: Promise<{ id: string }>;
};

function hasValidCategoryId(id: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

export async function PATCH(request: Request, { params }: CategoryRouteContext) {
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

  const rawName = (body as Record<string, unknown>).name;
  const name = typeof rawName === "string" ? rawName.trim() : "";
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

  const { id } = await params;
  if (!hasValidCategoryId(id)) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "カテゴリが見つかりません。" } },
      { status: 404 },
    );
  }

  try {
    const category = await updateCategoryForUserEmail(email, id, name);
    if (!category) {
      return Response.json(
        { error: { code: "NOT_FOUND", message: "カテゴリが見つかりません。" } },
        { status: 404 },
      );
    }
    return Response.json({ category });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return Response.json(
          { error: { code: "CONFLICT", message: "同じ種別に同じカテゴリ名が登録されています。" } },
          { status: 409 },
        );
      }
      if (error.code === "P2025") {
        return Response.json(
          { error: { code: "NOT_FOUND", message: "カテゴリが見つかりません。" } },
          { status: 404 },
        );
      }
    }
    throw error;
  }
}

export async function DELETE(_request: Request, { params }: CategoryRouteContext) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return Response.json(
      { error: { code: "UNAUTHENTICATED", message: "ログインしてください。" } },
      { status: 401 },
    );
  }

  const { id } = await params;
  if (!hasValidCategoryId(id)) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "カテゴリが見つかりません。" } },
      { status: 404 },
    );
  }

  try {
    const category = await deleteCategoryForUserEmail(email, id);
    if (!category) {
      return Response.json(
        { error: { code: "NOT_FOUND", message: "カテゴリが見つかりません。" } },
        { status: 404 },
      );
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return Response.json(
          {
            error: {
              code: "CONFLICT",
              message: "支出または収入で使用中のカテゴリは削除できません。",
            },
          },
          { status: 409 },
        );
      }
      if (error.code === "P2025") {
        return Response.json(
          { error: { code: "NOT_FOUND", message: "カテゴリが見つかりません。" } },
          { status: 404 },
        );
      }
    }
    throw error;
  }
}
