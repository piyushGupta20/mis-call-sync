import { MisApiError } from "./errors.js";

export async function postFormData<T>(
  url: string,
  fields: Record<string, string>,
): Promise<T> {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    body.append(key, value);
  }

  const response = await fetch(url, { method: "POST", body });

  let parsed: unknown;
  const text = await response.text();
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    throw new MisApiError(
      "MIS API returned non-JSON response",
      response.status,
      text,
    );
  }

  if (!response.ok) {
    throw new MisApiError(
      `MIS API request failed (${response.status})`,
      response.status,
      parsed,
    );
  }

  return parsed as T;
}
