export type CarrierPreset =
  | "Equitable Life of Canada"
  | "iA Financial Group"
  | "Canada Life"
  | "Manulife"
  | "Sun Life"
  | "Empire Life"
  | "Beneva"
  | "Assumption Life"
  | "Other";

export type SigningMode = "in-person" | "client-link";

export type PointerInputType = "pen" | "touch" | "mouse" | "unknown";

export type WorkflowStep = "setup" | "sign" | "attestation" | "output";

export interface StrokePoint {
  x: number;
  y: number;
  pressure: number;
  t: number;
}

export interface StrokePath {
  points: StrokePoint[];
  pointerType: PointerInputType;
}

export interface SignatureSlotConfig {
  id: string;
  label: string;
  pageNumber: number; // 1-indexed
  /** If true, this slot can be skipped without blocking document assembly */
  optional?: boolean;
  /** Normalized coordinates (0.0 to 1.0 relative to top-left of target page) */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CapturedSignature {
  slotId: string;
  slotLabel: string;
  pageNumber: number;
  pngBytes: Uint8Array;
  previewDataUrl: string;
  pointerType: PointerInputType;
  strokeHash: string;
  capturedAtIso: string;
  strokeCount: number;
  pointCount: number;
  pathLengthPx: number;
}

export interface DocumentSetupState {
  carrierPreset: CarrierPreset;
  customCarrierName: string;
  formCode: string;
  contractNumber: string;
  clientNames: string;
  signingMode: SigningMode;
  includeAdvisorAttestation: boolean;
  pdfSource: "none" | "uploaded" | "sample";
  pdfFileName: string;
  pageCount: number;
}

export interface AdvisorAttestationState {
  advisorName: string;
  idVerifiedInPerson: boolean;
  attestationDate: string;
  verificationMethod: string;
  signature: CapturedSignature | null;
}

export interface AssemblyResult {
  pdfBytes: Uint8Array;
  blobUrl: string;
  fileName: string;
  sha256Hex: string;
  totalPages: number;
  assembledAtIso: string;
}

export interface StrokeComplexityReport {
  isValid: boolean;
  strokeCount: number;
  pointCount: number;
  pathLengthPx: number;
  boundingWidthPx: number;
  boundingHeightPx: number;
  reason?: string;
}

export type EnvelopeStatus = "pending" | "completed" | "revoked" | "archived";

export interface SigningEnvelopeRecord {
  id: string;
  adminUid: string;
  adminEmail: string;
  sessionToken: string;
  carrierName: string;
  formCode: string;
  contractNumber?: string;
  clientNames: string;
  recipientEmail: string;
  recipientNote?: string;
  status: EnvelopeStatus;
  emailSent: boolean;
  expiresAtIso: string;
  createdAtIso: string;
  updatedAtIso: string;
  completedAtIso?: string;
  signedSha256Hex?: string;
  signedPdfChunkCount?: number;
  signedFileName?: string;
}

export interface SigningSessionRecord {
  sessionToken: string;
  envelopeId: string;
  adminUid: string;
  carrierName: string;
  formCode: string;
  clientDisplayName: string;
  instructions: string;
  pageCount: number;
  basePdfChunkCount: number;
  slots: SignatureSlotConfig[];
  status: "pending" | "completed" | "revoked";
  expiresAtIso: string;
  signedPdfChunkCount?: number;
  signedSha256Hex?: string;
  signedFileName?: string;
  signedSlotCount?: number;
}

export interface EnvelopeDispatchResult {
  envelopeId: string;
  sessionToken: string;
  signingUrl: string;
  emailSent: boolean;
  emailMessage?: string;
  expiresAtIso: string;
}

