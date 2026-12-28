type ApiErrorPayload = {
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string>;
  };
};

/** API が返す HTTP ステータスとアプリケーションエラー情報を保持する。 */
export class ApiClientError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
    readonly details?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

/** JSON API を呼び出し、共通エラー形式を ApiClientError に変換する。 */
export async function requestJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, { ...init, headers });
  if (response.status === 204) return undefined as T;

  const payload: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const errorPayload = payload as ApiErrorPayload | undefined;
    throw new ApiClientError(
      errorPayload?.error?.message ?? "リクエストに失敗しました。",
      response.status,
      errorPayload?.error?.code,
      errorPayload?.error?.details,
    );
  }

  if (payload === undefined) {
    throw new ApiClientError("サーバーから有効なレスポンスを受信できませんでした。", response.status);
  }

  return payload as T;
}
