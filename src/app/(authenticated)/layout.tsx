import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthenticatedShell } from "@/components/authenticated-shell";

export default async function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <AuthenticatedShell userLabel={session.user.name ?? session.user.email ?? "ログイン中"}>
      {children}
    </AuthenticatedShell>
  );
}
