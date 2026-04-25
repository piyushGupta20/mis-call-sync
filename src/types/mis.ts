/** DD-MM-YYYY, e.g. 23-09-2025 */
export type MisDateString = string;

export interface GetAllCallRecordsRequest {
  clientApiKey: string;
  fromDate: MisDateString;
  toDate: MisDateString;
  mobileNumber: string;
}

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
  success: boolean;
  data: CallRecord[];
}

export interface GetCallRecordingRequest {
  clientApiKey: string;
  mainUniqueId: string;
}

export interface GetCallRecordingResponse {
  success: boolean;
  mainUniqueId: string;
  recordingUrl: string;
}
