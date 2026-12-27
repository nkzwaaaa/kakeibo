"use client";

import { signIn, signOut } from "next-auth/react";
import Link from "next/link";

type AuthControlsProps = {
  isAuthenticated: boolean;
};

export function AuthControls({ isAuthenticated }: AuthControlsProps) {
  return isAuthenticated ? (
    <button
      className="rounded-full bg-stone-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-stone-700 sm:px-4"
      onClick={() => signOut({ redirectTo: "/login" })}
      type="button"
    >
      ログアウト
    </button>
  ) : (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      <Link className="rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700" href="/signup">
        新規登録
      </Link>
      <Link className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold transition hover:bg-stone-100" href="/login">
        ログイン
      </Link>
      <button
        className="rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold transition hover:bg-stone-100"
        onClick={() => signIn("github")}
        type="button"
      >
        GitHubでログイン
      </button>
    </div>
  );
}
