import { auth } from "@/auth";
import { validateExpenseInput } from "@/features/expenses/validation";
import { createExpenseForUserEmail } from "@/services/expense-service";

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
