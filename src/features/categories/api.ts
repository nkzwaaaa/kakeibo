import { ApiClientError, requestJson } from "@/lib/api/client";

export { ApiClientError };

export type CategoryType = "EXPENSE" | "INCOME";

export type CreateCategoryInput = {
  name: string;
  type: CategoryType;
  icon: string | null;
};

export type CategorySummary = {
  id: string;
  name: string;
  type: CategoryType;
  icon: string | null;
};

export async function createCategory(input: CreateCategoryInput): Promise<CategorySummary> {
  const result = await requestJson<{ category: CategorySummary }>("/api/categories", {
    method: "POST",
    body: JSON.stringify(input),
  });

  return result.category;
}

export async function updateCategory(id: string, name: string): Promise<CategorySummary> {
  const result = await requestJson<{ category: CategorySummary }>(
    `/api/categories/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ name }),
    },
  );

  return result.category;
}

export function deleteCategory(id: string): Promise<void> {
  return requestJson<void>(`/api/categories/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
