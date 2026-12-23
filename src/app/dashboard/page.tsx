import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthControls } from "@/components/auth-controls";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-12 text-stone-900 sm:px-8">
      <section aria-labelledby="page-title" className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-sm sm:p-12">
        <p className="text-sm font-semibold tracking-[0.16em] text-lime-950">家計簿アプリ</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl" id="page-title">ダッシュボード</h1>
        <div className="mt-8 rounded-2xl bg-emerald-50 p-5 text-emerald-950">
          <p className="text-sm font-medium">ログイン中</p>
          <p className="mt-1 text-lg font-semibold">{session.user.email}</p>
        </div>
        <AuthControls isAuthenticated />
      </section>
    </main>
  );
}
