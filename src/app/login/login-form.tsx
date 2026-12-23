"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export function LoginForm() {
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(formData: FormData) {
    setPending(true);
    setError(false);
    try {
      const result = await signIn("credentials", {
        email: formData.get("email"),
        password: formData.get("password"),
        redirect: false,
        redirectTo: "/dashboard",
      });
      if (result?.error) setError(true);
      else window.location.assign(result?.url ?? "/dashboard");
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <form action={submit} className="mt-8 space-y-5">
      <div>
        <label className="mb-2 block text-sm font-semibold" htmlFor="email">メールアドレス</label>
        <input autoComplete="email" className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none focus:border-stone-700" id="email" name="email" required type="email" />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold" htmlFor="password">パスワード</label>
        <input autoComplete="current-password" className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none focus:border-stone-700" id="password" name="password" required type="password" />
      </div>
      {error && <p className="text-sm text-red-700" role="alert">メールアドレスまたはパスワードが正しくありません。</p>}
      <button className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-60" disabled={pending} type="submit">
        {pending ? "ログイン中…" : "ログイン"}
      </button>
    </form>
  );
}
