import { auth } from "@/auth";
import { isValidExpenseDate, validateExpenseInput } from "@/features/expenses/validation";
import { createExpenseForUserEmail, listExpensesForUserEmail } from "@/services/expense-service";

/** ログインユーザーの支出を日付の新しい順に取得する。 */
export async function GET(request: Request) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return Response.json(
      { error: { code: "UNAUTHENTICATED", message: "ログインしてください。" } },
      { status: 401 },
    );
  }

  const searchParams = new URL(request.url).searchParams;
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");
  const from = fromParam === null ? undefined : fromParam;
  const to = toParam === null ? undefined : toParam;

  if (
    (from !== undefined && !isValidExpenseDate(from)) ||
    (to !== undefined && !isValidExpenseDate(to)) ||
    (from !== undefined && to !== undefined && from >= to)
  ) {
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "日付範囲を正しく指定してください。",
          details: { dateRange: "from と to は有効な日付で、from は to より前にしてください。" },
        },
      },
      { status: 422 },
    );
  }

  const result = await listExpensesForUserEmail(email, { from, to });
  if (result.kind === "user-not-found") {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "ユーザー情報が見つかりません。" } },
      { status: 404 },
    );
  }

  return Response.json({ items: result.items });
}

/** 認証ユーザーの支出を検証して登録する。 */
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

  const result = await createExpenseForUserEmail(email, validation.data);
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

  return Response.json({ expense: result.expense }, { status: 201 });
}
