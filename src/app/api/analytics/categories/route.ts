import { auth } from "@/auth";
import { isValidYearMonth } from "@/features/dashboard/validation";
import { getCategoryExpenseSummaryForUserEmail } from "@/services/dashboard-service";

/** 指定月のログインユーザー自身の支出をカテゴリ別に集計する。 */
export async function GET(request: Request) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return Response.json(
      { error: { code: "UNAUTHENTICATED", message: "ログインしてください。" } },
      { status: 401 },
    );
  }

  const yearMonth = new URL(request.url).searchParams.get("yearMonth");
  if (!isValidYearMonth(yearMonth)) {
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "対象月を YYYY-MM 形式で指定してください。",
          details: { yearMonth: "対象月は YYYY-MM 形式で指定してください。" },
        },
      },
      { status: 422 },
    );
  }

  const result = await getCategoryExpenseSummaryForUserEmail(email, yearMonth);
  if (result.kind === "user-not-found") {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "ユーザー情報が見つかりません。" } },
      { status: 404 },
    );
  }

  return Response.json(result.summary);
}
