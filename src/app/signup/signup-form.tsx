"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signup, type SignupState } from "./actions";

const initialState: SignupState = {};

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signup, initialState);

  if (state.success) {
    return (
      <div className="mt-8 rounded-2xl bg-emerald-50 p-5 text-emerald-950" role="status">
        <p className="font-semibold">登録が完了しました。</p>
        <Link className="mt-3 inline-block font-semibold underline" href="/login">
          ログインする
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label className="mb-2 block text-sm font-semibold" htmlFor="email">メールアドレス</label>
        <input
          autoComplete="email"
          className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none focus:border-stone-700"
          id="email"
          maxLength={255}
          name="email"
          required
          type="email"
        />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold" htmlFor="password">パスワード</label>
        <input
          autoComplete="new-password"
          className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none focus:border-stone-700"
          id="password"
          maxLength={128}
          minLength={8}
          name="password"
          required
          type="password"
        />
        <p className="mt-2 text-xs text-stone-500">8〜128文字で入力してください。</p>
      </div>
      {state.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
      <button
        className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "登録中…" : "アカウントを作成"}
      </button>
      <p className="text-center text-sm text-stone-600">
        すでにアカウントをお持ちですか？ <Link className="font-semibold underline" href="/login">ログイン</Link>
      </p>
    </form>
  );
}
