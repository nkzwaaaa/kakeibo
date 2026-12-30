import { auth } from "@/auth";
import { isValidExpenseId, validateExpenseInput } from "@/features/expenses/validation";
import {
  deleteExpenseForUserEmail,
  getExpenseForUserEmail,
  updateExpenseForUserEmail,
} from "@/services/expense-service";

/** ログインユーザーが所有する支出を1件取得する。 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return Response.json(
      { error: { code: "UNAUTHENTICATED", message: "ログインしてください。" } },
      { status: 401 },
    );
  }

  const { id } = await params;
  if (!isValidExpenseId(id)) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "支出が見つかりません。" } },
      { status: 404 },
    );
  }

  const result = await getExpenseForUserEmail(email, id);
  if (result.kind !== "found") {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "支出が見つかりません。" } },
      { status: 404 },
    );
  }

  return Response.json({ expense: result.expense });
}

/** ログインユーザーが所有する支出を検証して更新する。 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return Response.json(
      { error: { code: "UNAUTHENTICATED", message: "ログインしてください。" } },
      { status: 401 },
    );
  }

  const { id } = await params;
  if (!isValidExpenseId(id)) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "支出が見つかりません。" } },
      { status: 404 },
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

  const validation = validateExpenseInput(body);
  if (!validation.success) {
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "入力内容を確認してください。",
          details: validation.errors,
        },
      },
      { status: 422 },
    );
  }

  const result = await updateExpenseForUserEmail(email, id, validation.data);
  if (result.kind === "not-found" || result.kind === "user-not-found") {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "支出が見つかりません。" } },
      { status: 404 },
    );
  }
  if (result.kind === "invalid-category") {
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "選択したカテゴリを利用できません。",
          details: { categoryId: "選択したカテゴリを利用できません。" },
        },
      },
      { status: 422 },
    );
  }

  return Response.json({ expense: result.expense });
}

/** ログインユーザーが所有する支出を削除する。 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return Response.json(
      { error: { code: "UNAUTHENTICATED", message: "ログインしてください。" } },
      { status: 401 },
    );
  }

  const { id } = await params;
  if (!isValidExpenseId(id)) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "支出が見つかりません。" } },
      { status: 404 },
    );
  }

  const result = await deleteExpenseForUserEmail(email, id);
  if (result.kind === "not-found") {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "支出が見つかりません。" } },
      { status: 404 },
    );
  }

  return new Response(null, { status: 204 });
}
