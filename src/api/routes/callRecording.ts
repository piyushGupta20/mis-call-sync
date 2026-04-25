import { Hono } from "hono";
import { getCallRecording } from "../../mis/getCallRecording.js";
import { parseMainUniqueId } from "../../validation.js";
import { handleRouteError } from "../errors.js";

export const callRecordingRoute = new Hono();

callRecordingRoute.post("/", async (c) => {
  try {
    const body = await c.req.json<Record<string, unknown>>();
    const mainUniqueId = parseMainUniqueId(body.mainUniqueId);

    const result = await getCallRecording({ mainUniqueId });
    return c.json(result);
  } catch (error) {
    return handleRouteError(c, error);
  }
});
