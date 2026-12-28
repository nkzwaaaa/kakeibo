"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ApiClientError,
  deleteCategory,
  updateCategory,
  type CategorySummary,
} from "@/features/categories/api";

const iconSymbols: Record<string, string> = {
  utensils: "🍴",
};

type CategoryItemProps = {
  category: CategorySummary;
};

export function CategoryItem({ category }: CategoryItemProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function saveName() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("カテゴリ名を入力してください。");
      return;
    }

    setError("");
    setIsPending(true);
    try {
      await updateCategory(category.id, trimmedName);
      setName(trimmedName);
      setIsEditing(false);
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof ApiClientError
          ? requestError.message
          : "通信に失敗しました。時間をおいて再度お試しください。",
      );
    } finally {
      setIsPending(false);
    }
  }

  async function removeCategory() {
    if (!window.confirm(`「${category.name}」を削除しますか？`)) return;

    setError("");
    setIsPending(true);
    try {
      await deleteCategory(category.id);
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof ApiClientError
          ? requestError.message
          : "通信に失敗しました。時間をおいて再度お試しください。",
      );
    } finally {
      setIsPending(false);
    }
  }

  function cancelEdit() {
    setName(category.name);
    setError("");
    setIsEditing(false);
  }

  return (
    <li className="py-3">
      <div className="flex flex-wrap items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-lime-50 text-sm font-semibold text-lime-950"
          title={category.icon ?? undefined}
        >
          {(category.icon && iconSymbols[category.icon]) ||
            (category.type === "EXPENSE" ? "↘" : "↗")}
        </span>

        {isEditing ? (
          <input
            aria-label="カテゴリ名"
            autoFocus
            className="min-h-10 min-w-32 flex-1 rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-lime-800 focus:ring-2 focus:ring-lime-800/15"
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void saveName();
              }
              if (event.key === "Escape") cancelEdit();
            }}
            value={name}
          />
        ) : (
          <span className="min-w-0 flex-1 break-words font-medium text-stone-800">{category.name}</span>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {isEditing ? (
            <>
              <button
                className="min-h-9 rounded-lg bg-lime-900 px-3 text-xs font-semibold text-white transition hover:bg-lime-800 disabled:opacity-60"
                disabled={isPending}
                onClick={() => void saveName()}
                type="button"
              >
                保存
              </button>
              <button
                className="min-h-9 rounded-lg border border-stone-300 px-3 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-60"
                disabled={isPending}
                onClick={cancelEdit}
                type="button"
              >
                キャンセル
              </button>
            </>
          ) : (
            <>
              <button
                className="min-h-9 rounded-lg border border-stone-300 px-3 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-60"
                disabled={isPending}
                onClick={() => {
                  setError("");
                  setIsEditing(true);
                }}
                type="button"
              >
                編集
              </button>
              <button
                className="min-h-9 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                disabled={isPending}
                onClick={() => void removeCategory()}
                type="button"
              >
                削除
              </button>
            </>
          )}
        </div>
      </div>
      {error && (
        <p className="mt-2 pl-[3.25rem] text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </li>
  );
}
