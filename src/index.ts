import { serve } from "@hono/node-server";
import { createApp } from "./api/app.js";
import { config } from "./config.js";

const app = createApp();

serve(
  {
    fetch: app.fetch,
    port: config.port,
  },
  (info) => {
    console.log(`mis-call-sync listening on http://localhost:${info.port}`);
    console.log(`  GET  /health`);
    console.log(`  POST /v1/call-records`);
    console.log(`  POST /v1/call-recording`);
  },
);
