import { auth } from "@/auth";
import { isValidExpenseId } from "@/features/expenses/validation";
import { getExpenseForUserEmail } from "@/services/expense-service";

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
