// Base types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Document Types
export interface Document {
  id: string;
  documentId: string;
  nama_mahasiswa: string;
  nim: string;
  judul: string;
  type: string;
  prodi: string;
  status: 'pending' | 'signed' | 'verified';
  created_at: string;
  updated_at: string;
  signed_at?: string;
  qr_code?: string;
  download_url?: string;
  signatures: Signature[];
}

export interface CreateDocumentRequest {
  nama_mahasiswa: string;
  nim: string;
  judul: string;
  _metadata: {
    template_path: string;
  };
  [key: string]: any; // Additional fields
}

export interface DocumentListParams extends PaginationParams {
  prodi?: string;
  type?: string;
  status?: string;
}

// Signature Types
export interface Signature {
  id: string;
  signer_id: string;
  signer_name: string;
  role: string;
  signed_at: string;
  signature_data: string;
}

export interface Signer {
  id: string;
  name: string;
  nip: string;
  role: string;
  department: string;
  prodi: string;
  key_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  public_key?: string;
}

export interface CreateSignerRequest {
  name: string;
  nip: string;
  role: string;
  department: string;
  prodi: string;
}

export interface UpdateSignerRequest {
  name?: string;
  nip?: string;
  role?: string;
  department?: string;
  prodi?: string;
  regenerate_keys?: boolean;
  is_active?: boolean;
}

// Signature Config Types
export interface SignatureConfig {
  id: string;
  document_type: string;
  required_signature_count: number;
  required_roles: string[];
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateSignatureConfigRequest {
  document_type: string;
  required_signature_count: number;
  required_roles: string[];
  description?: string;
}

export interface UpdateSignatureConfigRequest {
  required_signature_count?: number;
  required_roles?: string[];
  description?: string;
}

// Document Config Types
export interface DocumentConfig {
  id: string;
  type: string;
  prodi: string;
  template_path: string;
  description?: string;
  is_active: boolean;
  fields: DocumentField[];
  created_at: string;
  updated_at: string;
}

export interface DocumentField {
  id: string;
  document_config_id: string;
  field_name: string;
  field_type: 'text' | 'number' | 'date' | 'email' | 'select' | 'textarea';
  is_required: boolean;
  default_value?: string;
  validation_rules?: string;
  field_options?: string[]; // For select fields
  created_at: string;
  updated_at: string;
}

export interface CreateDocumentConfigRequest {
  type: string;
  prodi: string;
  template_path: string;
  description?: string;
  fields: CreateDocumentFieldRequest[];
}

export interface CreateDocumentFieldRequest {
  field_name: string;
  field_type: 'text' | 'number' | 'date' | 'email' | 'select' | 'textarea';
  is_required: boolean;
  default_value?: string;
  validation_rules?: string;
  field_options?: string[];
}

export interface UpdateDocumentConfigRequest {
  template_path?: string;
  description?: string;
}

export interface UpdateDocumentFieldRequest {
  field_name?: string;
  is_required?: boolean;
  default_value?: string;
  validation_rules?: string;
  field_options?: string[];
}

// Verification Types
export interface QRVerificationRequest {
  qrData: {
    documentId: string;
  };
}

export interface VerificationResult {
  isValid: boolean;
  document: Document;
  verification_details: {
    signature_count: number;
    required_signatures: number;
    missing_signatures: string[];
    verification_timestamp: string;
  };
}

// Statistics Types
export interface Statistics {
  total_documents: number;
  signed_documents: number;
  pending_documents: number;
  total_signers: number;
  active_signers: number;
  document_types: Array<{
    type: string;
    count: number;
  }>;
  recent_documents: Document[];
}

// Health Check
export interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  version?: string;
  database?: 'connected' | 'disconnected';
  services?: Record<string, 'up' | 'down'>;
}

// Common filter and query types
export interface DocumentConfigListParams {
  type?: string;
  prodi?: string;
}

export interface SignatureConfigListParams {
  active_only?: boolean;
}

// Form validation schemas
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'date' | 'select' | 'textarea';
  required: boolean;
  placeholder?: string;
  options?: { label: string; value: string }[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
}
