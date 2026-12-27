import { auth } from "@/auth";
import { listCategoriesForUserEmail } from "@/services/category-service";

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
