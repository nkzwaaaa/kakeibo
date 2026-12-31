import { auth } from "@/auth";
import { validateIncomeInput } from "@/features/incomes/validation";
import { createIncomeForUserEmail, listIncomesForUserEmail } from "@/services/income-service";

/** ログインユーザーの収入一覧を日付の新しい順に取得する。 */
export async function GET() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return Response.json(
      { error: { code: "UNAUTHENTICATED", message: "ログインしてください。" } },
      { status: 401 },
    );
  }

  const result = await listIncomesForUserEmail(email);
  if (result.kind === "user-not-found") {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "ユーザー情報が見つかりません。" } },
      { status: 404 },
    );
  }

  return Response.json({ items: result.items });
}

/** 認証ユーザーの収入を検証して登録する。 */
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

  const result = await createIncomeForUserEmail(email, validation.data);
  if (result.kind === "user-not-found") {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "ユーザー情報が見つかりません。" } },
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

  return Response.json({ income: result.income }, { status: 201 });
}
