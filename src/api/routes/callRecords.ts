import { Hono } from "hono";
import { getAllCallRecords } from "../../mis/getAllCallRecords.js";
import {
  parseMisDate,
  parseMobileNumber,
} from "../../validation.js";
import { handleRouteError } from "../errors.js";

export const callRecordsRoute = new Hono();

callRecordsRoute.post("/", async (c) => {
  try {
    const body = await c.req.json<Record<string, unknown>>();

    const fromDate = parseMisDate(body.fromDate, "fromDate");
    const toDate = parseMisDate(body.toDate, "toDate");
    const mobileNumber = parseMobileNumber(body.mobileNumber);

    const result = await getAllCallRecords({ fromDate, toDate, mobileNumber });
    return c.json(result);
  } catch (error) {
    return handleRouteError(c, error);
  }
});
