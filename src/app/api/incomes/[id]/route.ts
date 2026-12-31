import { auth } from "@/auth";
import { isValidIncomeId, validateIncomeInput } from "@/features/incomes/validation";
import {
  deleteIncomeForUserEmail,
  getIncomeForUserEmail,
  updateIncomeForUserEmail,
} from "@/services/income-service";

/** ログインユーザーが所有する収入を1件取得する。 */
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
  if (!isValidIncomeId(id)) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "収入が見つかりません。" } },
      { status: 404 },
    );
  }

  const result = await getIncomeForUserEmail(email, id);
  if (result.kind !== "found") {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "収入が見つかりません。" } },
      { status: 404 },
    );
  }

  return Response.json({ income: result.income });
}

/** ログインユーザーが所有する収入を検証して更新する。 */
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
  if (!isValidIncomeId(id)) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "収入が見つかりません。" } },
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

  const validation = validateIncomeInput(body);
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

  const result = await updateIncomeForUserEmail(email, id, validation.data);
  if (result.kind === "not-found" || result.kind === "user-not-found") {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "収入が見つかりません。" } },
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

  return Response.json({ income: result.income });
}

/** ログインユーザーが所有する収入を削除する。 */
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
  if (!isValidIncomeId(id)) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "収入が見つかりません。" } },
      { status: 404 },
    );
  }

  const result = await deleteIncomeForUserEmail(email, id);
  if (result.kind === "not-found") {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "収入が見つかりません。" } },
      { status: 404 },
    );
  }

  return new Response(null, { status: 204 });
}
