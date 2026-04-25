import { Hono } from "hono";
import { callRecordingRoute } from "./routes/callRecording.js";
import { callRecordsRoute } from "./routes/callRecords.js";

export function createApp() {
  const app = new Hono();

  app.get("/health", (c) =>
    c.json({ ok: true, service: "mis-call-sync" }),
  );

  app.route("/v1/call-records", callRecordsRoute);
  app.route("/v1/call-recording", callRecordingRoute);

  return app;
}
