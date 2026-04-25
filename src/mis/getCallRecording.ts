import { config } from "../config.js";
import type {
  GetCallRecordingRequest,
  GetCallRecordingResponse,
} from "../types/mis.js";
import { MisApiError } from "./errors.js";
import { postFormData } from "./http.js";

export type GetCallRecordingInput = Omit<
  GetCallRecordingRequest,
  "clientApiKey"
>;

export async function getCallRecording(
  input: GetCallRecordingInput,
): Promise<GetCallRecordingResponse> {
  const payload: GetCallRecordingRequest = {
    clientApiKey: config.mis.clientApiKey,
    ...input,
  };

  const result = await postFormData<GetCallRecordingResponse>(
    `${config.mis.baseUrl}/api/get-call-recording`,
    {
      clientApiKey: payload.clientApiKey,
      mainUniqueId: payload.mainUniqueId,
    },
  );

  if (!result.success) {
    throw new MisApiError("MIS get-call-recording returned success: false", undefined, result);
  }

  return result;
}
