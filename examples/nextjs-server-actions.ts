/**
 * Next.js App Router — Server Actions for mis-call-sync
 *
 * Setup:
 * 1. Copy this file into your Next.js app, e.g. `app/actions/mis-call-sync.ts`
 * 2. Add to `.env.local`:
 *      MIS_CALL_SYNC_URL=http://localhost:3000
 * 3. Run mis-call-sync (`pnpm dev`) alongside your Next.js app
 * 4. Call from a Server Component or Client Component:
 *
 *    import { getCallRecords, getCallRecording } from "@/app/actions/mis-call-sync";
 *
 *    // Server Component
 *    const result = await getCallRecords({
 *      fromDate: "23-09-2025",
 *      toDate: "01-10-2025",
 *      mobileNumber: "9999999999",
 *    });
 *
 *    // Client Component (pass the action to a form or call in an event handler)
 *    "use client";
 *    import { getCallRecording } from "@/app/actions/mis-call-sync";
 */

"use server";

// --- Types (mirror mis-call-sync responses) ---

export type MisDateString = string;

export interface CallRecord {
  userId: number;
  userName: string;
  customerName: string;
  customerMobile: number;
  callDate: string;
  clientId_fk: number;
  callDuration: number;
  callType: string;
  direction: string;
  callStatus: string;
  locationCoordinates: string;
  state: string;
  locality: string;
  postal_Code: string;
  mainUniqueId: string;
  callRemark: string;
  planDate: string;
  simType: string;
  aiSummary: string;
  aiTranscription: string;
  aiRating: number;
  callRecording: boolean;
  dataEntryDate: string;
  status: number;
}

export interface GetAllCallRecordsResponse {
  success: true;
  data: CallRecord[];
}

export interface GetCallRecordingResponse {
  success: true;
  mainUniqueId: string;
  recordingUrl: string;
}

export type ActionError = {
  success: false;
  error: string;
  status?: number;
};

export type GetCallRecordsResult = GetAllCallRecordsResponse | ActionError;
export type GetCallRecordingResult = GetCallRecordingResponse | ActionError;

// --- Config ---

function getBaseUrl(): string {
  const url = process.env.MIS_CALL_SYNC_URL?.trim();
  if (!url) {
    throw new Error(
      "MIS_CALL_SYNC_URL is not set (e.g. http://localhost:3000 in .env.local)",
    );
  }
  return url.replace(/\/$/, "");
}

async function postJson<T>(path: string, body: Record<string, string>): Promise<T> {
  const res = await fetch(`${getBaseUrl()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const data: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const message =
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof (data as { error: unknown }).error === "string"
        ? (data as { error: string }).error
        : `mis-call-sync request failed (${res.status})`;
    return { success: false, error: message, status: res.status } as T;
  }

  return data as T;
}

// --- Server actions ---

export interface GetCallRecordsInput {
  fromDate: MisDateString;
  toDate: MisDateString;
  mobileNumber: string;
}

/** Fetch call logs for a mobile number between two dates (DD-MM-YYYY). */
export async function getCallRecords(
  input: GetCallRecordsInput,
): Promise<GetCallRecordsResult> {
  return postJson<GetCallRecordsResult>("/v1/call-records", {
    fromDate: input.fromDate,
    toDate: input.toDate,
    mobileNumber: input.mobileNumber,
  });
}

export interface GetCallRecordingInput {
  mainUniqueId: string;
}

/** Fetch recording URL for a call by mainUniqueId from a call record. */
export async function getCallRecording(
  input: GetCallRecordingInput,
): Promise<GetCallRecordingResult> {
  return postJson<GetCallRecordingResult>("/v1/call-recording", {
    mainUniqueId: input.mainUniqueId,
  });
}

/** Optional: check mis-call-sync is reachable from your Next.js server. */
export async function checkMisCallSyncHealth(): Promise<
  | { ok: true; service: string }
  | ActionError
> {
  try {
    const res = await fetch(`${getBaseUrl()}/health`, { cache: "no-store" });
    if (!res.ok) {
      return { success: false, error: `Health check failed (${res.status})`, status: res.status };
    }
    return (await res.json()) as { ok: true; service: string };
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Health check failed",
    };
  }
}
