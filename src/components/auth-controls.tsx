"use client";

import { signIn, signOut } from "next-auth/react";

type AuthControlsProps = {
  isAuthenticated: boolean;
};

export function AuthControls({ isAuthenticated }: AuthControlsProps) {
  return isAuthenticated ? (
    <button
      className="mt-8 rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700"
      onClick={() => signOut()}
      type="button"
    >
      ログアウト
    </button>
  ) : (
    <button
      className="mt-8 rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-700"
      onClick={() => signIn("github")}
      type="button"
    >
      GitHubでログイン
    </button>
  );
}
