import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { AuthControls } from "@/components/auth-controls";
import { BottomNavigation } from "@/components/bottom-navigation";

export default async function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col bg-stone-100 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
          <Link className="shrink-0 text-lg font-bold tracking-tight text-lime-950 sm:text-xl" href="/dashboard">
            Kakeibo
          </Link>
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <span className="hidden max-w-56 truncate text-sm text-stone-600 sm:block">
              {session.user.name ?? session.user.email}
            </span>
            <AuthControls isAuthenticated />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-7 sm:px-6 sm:pt-10 lg:px-8">
        {children}
      </main>
      <BottomNavigation />
    </div>
  );
}
