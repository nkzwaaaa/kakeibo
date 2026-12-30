"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteExpense } from "@/features/expenses/api";
import { ApiClientError } from "@/lib/api/client";

type DeleteExpenseButtonProps = {
  expenseId: string;
};

/** 削除確認後に支出を削除し、一覧へ戻るボタンを表示する。 */
export function DeleteExpenseButton({ expenseId }: DeleteExpenseButtonProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleDelete() {
    if (isDeleting || !window.confirm("この支出を削除します。よろしいですか？")) return;

    setIsDeleting(true);
    setErrorMessage("");
    try {
      await deleteExpense(expenseId);
      router.push("/expenses?deleted=1");
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError
          ? error.message
          : "支出を削除できませんでした。通信状態を確認して、もう一度お試しください。",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div>
      <button
        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-red-300 px-4 text-sm font-semibold text-red-800 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
        disabled={isDeleting}
        onClick={handleDelete}
        type="button"
      >
        {isDeleting ? "削除中…" : "この支出を削除"}
      </button>
      {errorMessage && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
