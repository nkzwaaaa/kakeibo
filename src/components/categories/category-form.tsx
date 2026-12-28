"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiClientError, createCategory, type CategoryType } from "@/features/categories/api";

export function CategoryForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [type, setType] = useState<CategoryType>("EXPENSE");
  const [icon, setIcon] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("カテゴリ名を入力してください。");
      return;
    }

    setIsSubmitting(true);
    try {
      await createCategory({ name: name.trim(), type, icon: icon || null });
      setName("");
      setIcon("");
      setSuccess("カテゴリを追加しました。");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof ApiClientError
          ? error.message
          : "通信に失敗しました。時間をおいて再度お試しください。",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="mt-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
      onSubmit={handleSubmit}
    >
      <h2 className="text-lg font-bold text-stone-900">カテゴリを追加</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem_10rem_auto] sm:items-end">
        <div>
          <label className="mb-2 block text-sm font-semibold text-stone-700" htmlFor="category-name">
            カテゴリ名
          </label>
          <input
            autoComplete="off"
            className="min-h-11 w-full rounded-xl border border-stone-300 px-3 outline-none transition placeholder:text-stone-400 focus:border-lime-800 focus:ring-2 focus:ring-lime-800/15"
            id="category-name"
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            placeholder="例：食費"
            required
            value={name}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-stone-700" htmlFor="category-type">
            種別
          </label>
          <select
            className="min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 outline-none transition focus:border-lime-800 focus:ring-2 focus:ring-lime-800/15"
            id="category-type"
            onChange={(event) => setType(event.target.value as CategoryType)}
            value={type}
          >
            <option value="EXPENSE">支出</option>
            <option value="INCOME">収入</option>
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-stone-700" htmlFor="category-icon">
            アイコン
          </label>
          <select
            className="min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3 outline-none transition focus:border-lime-800 focus:ring-2 focus:ring-lime-800/15"
            id="category-icon"
            onChange={(event) => setIcon(event.target.value)}
            value={icon}
          >
            <option value="">なし</option>
            <option value="utensils">🍴 食事</option>
          </select>
        </div>
        <button
          className="min-h-11 rounded-xl bg-stone-900 px-5 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "登録中…" : "追加する"}
        </button>
      </div>
      {error && (
        <p className="mt-4 text-sm font-medium text-red-700" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="mt-4 text-sm font-medium text-emerald-800" role="status">
          {success}
        </p>
      )}
    </form>
  );
}
