import { config } from "../config.js";
import type {
  GetAllCallRecordsRequest,
  GetAllCallRecordsResponse,
} from "../types/mis.js";
import { MisApiError } from "./errors.js";
import { postFormData } from "./http.js";

export type GetAllCallRecordsInput = Omit<
  GetAllCallRecordsRequest,
  "clientApiKey"
>;

export async function getAllCallRecords(
  input: GetAllCallRecordsInput,
): Promise<GetAllCallRecordsResponse> {
  const payload: GetAllCallRecordsRequest = {
    clientApiKey: config.mis.clientApiKey,
    ...input,
  };

  const result = await postFormData<GetAllCallRecordsResponse>(
    `${config.mis.baseUrl}/api/getAllCallRecords`,
    {
      clientApiKey: payload.clientApiKey,
      fromDate: payload.fromDate,
      toDate: payload.toDate,
      mobileNumber: payload.mobileNumber,
    },
  );

  if (!result.success) {
    throw new MisApiError("MIS getAllCallRecords returned success: false", undefined, result);
  }

  return result;
}
