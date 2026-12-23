import Link from "next/link";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-12 text-stone-900 sm:px-8">
      <section aria-labelledby="page-title" className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-sm sm:p-12">
        <Link className="text-sm font-semibold text-stone-600 underline" href="/">← Kakeibo</Link>
        <h1 className="mt-6 text-3xl font-bold tracking-tight" id="page-title">ログイン</h1>
        <LoginForm />
      </section>
    </main>
  );
}
