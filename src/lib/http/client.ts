export interface ApiData {
  ok?: boolean;
  message?: string;
  code?: string;
  fieldErrors?: Record<string, string | undefined>;
}

export interface PostResult {
  ok: boolean;
  status: number;
  data: ApiData;
}

// Never reports success on a non-2xx response or a network failure.
export async function postJson(url: string, body: unknown): Promise<PostResult> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => ({}))) as ApiData;
    return { ok: response.ok && data.ok !== false, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: { code: "network_error" } };
  }
}
