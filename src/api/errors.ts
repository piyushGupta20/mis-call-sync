import type { Context } from "hono";
import { MisApiError } from "../mis/errors.js";

export function handleRouteError(c: Context, error: unknown) {
  if (error instanceof MisApiError) {
    return c.json(
      { success: false, error: error.message, details: error.body },
      502,
    );
  }

  if (error instanceof Error) {
    const status = error.message.includes("must be") ? 400 : 500;
    return c.json({ success: false, error: error.message }, status);
  }

  return c.json({ success: false, error: "Internal server error" }, 500);
}
