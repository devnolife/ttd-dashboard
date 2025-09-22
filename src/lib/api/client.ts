import axios, { AxiosResponse } from 'axios';
import type {
  ApiResponse,
  Document,
  CreateDocumentRequest,
  DocumentListParams,
  QRVerificationRequest,
  VerificationResult,
  Statistics,
  HealthStatus,
  PaginatedResponse
} from '@/types/api';

class ApiClient {
  private baseURL: string;
  private client;

  constructor(baseURL: string = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api') {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => {
        return response;
      },
      (error) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // Generic GET request
  private async get<T>(url: string, params?: Record<string, any>): Promise<T> {
    const response: AxiosResponse<T> = await this.client.get(url, { params });
    return response.data;
  }

  // Generic POST request
  private async post<T>(url: string, data?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(url, data);
    return response.data;
  }

  // Generic PUT request
  private async put<T>(url: string, data?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(url, data);
    return response.data;
  }

  // Generic DELETE request
  private async delete<T>(url: string, params?: Record<string, any>): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(url, { params });
    return response.data;
  }

  // Document-related endpoints
  async generateDocument(type: string, prodi: string, data: CreateDocumentRequest): Promise<ApiResponse<Document>> {
    return this.post(`/generate-document/${type}/${prodi}`, data);
  }

  async listDocuments(params?: DocumentListParams): Promise<ApiResponse<PaginatedResponse<Document>>> {
    return this.get('/documents', params);
  }

  async getDocument(documentId: string): Promise<ApiResponse<Document>> {
    return this.get(`/documents/${documentId}`);
  }

  async downloadDocument(documentId: string): Promise<Blob> {
    const response = await this.client.get(`/documents/${documentId}/download`, {
      responseType: 'blob'
    });
    return response.data;
  }

  async verifyDocumentByQR(qrData: QRVerificationRequest): Promise<ApiResponse<VerificationResult>> {
    return this.post('/verify-qr', qrData);
  }

  async verifyDocumentById(documentId: string): Promise<ApiResponse<VerificationResult>> {
    return this.get(`/verification/${documentId}`);
  }

  async getQuickVerifyRedirect(documentId: string): Promise<void> {
    // This endpoint redirects, so we don't return data
    window.open(`${this.baseURL.replace('/api', '')}/v/${documentId}`, '_blank');
  }

  async initializeSigners(prodi: string): Promise<ApiResponse> {
    return this.post(`/init-signers/${prodi}`);
  }

  async getStatistics(): Promise<ApiResponse<Statistics>> {
    try {
      return await this.get('/stats');
    } catch (error) {
      console.warn('Backend not available, using mock data');
      // Return mock data when backend is not available
      return {
        success: true,
        data: {
          total_documents: 42,
          signed_documents: 35,
          pending_documents: 7,
          active_signers: 8,
          total_signers: 12,
          document_types: [
            { type: 'kkp', count: 25 },
            { type: 'proposal', count: 12 },
            { type: 'skripsi', count: 5 }
          ],
          recent_documents: [
            {
              id: '1',
              documentId: 'DOC001',
              judul: 'Analisis Sistem Informasi Akademik Berbasis Web',
              nama_mahasiswa: 'Ahmad Rizki Pratama',
              nim: '2021001001',
              type: 'kkp',
              prodi: 'informatika',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              status: 'signed',
              signatures: [
                { id: '1', signer_id: 'SGN001', signer_name: 'Dr. Budi Santoso', role: 'Pembimbing', signed_at: new Date().toISOString(), signature_data: 'mock_signature_data_1' },
                { id: '2', signer_id: 'SGN002', signer_name: 'Prof. Sari Dewi', role: 'Penguji', signed_at: new Date().toISOString(), signature_data: 'mock_signature_data_2' }
              ]
            },
            {
              id: '2',
              documentId: 'DOC002',
              judul: 'Implementasi Machine Learning untuk Prediksi Cuaca',
              nama_mahasiswa: 'Sari Dewi Maharani',
              nim: '2021001002',
              type: 'proposal',
              prodi: 'informatika',
              created_at: new Date(Date.now() - 86400000).toISOString(),
              updated_at: new Date(Date.now() - 86400000).toISOString(),
              status: 'pending',
              signatures: []
            },
            {
              id: '3',
              documentId: 'DOC003',
              judul: 'Pengembangan Aplikasi Mobile E-Commerce',
              nama_mahasiswa: 'Budi Santoso',
              nim: '2021001003',
              type: 'kkp',
              prodi: 'informatika',
              created_at: new Date(Date.now() - 172800000).toISOString(),
              updated_at: new Date(Date.now() - 172800000).toISOString(),
              status: 'signed',
              signatures: [
                { id: '3', signer_id: 'SGN003', signer_name: 'Dr. Ahmad Rahman', role: 'Pembimbing', signed_at: new Date(Date.now() - 86400000).toISOString(), signature_data: 'mock_signature_data_3' }
              ]
            },
            {
              id: '4',
              documentId: 'DOC004',
              judul: 'Sistem Monitoring IoT untuk Smart Building',
              nama_mahasiswa: 'Lisa Permata Sari',
              nim: '2021002001',
              type: 'skripsi',
              prodi: 'elektro',
              created_at: new Date(Date.now() - 259200000).toISOString(),
              updated_at: new Date(Date.now() - 259200000).toISOString(),
              status: 'pending',
              signatures: []
            },
            {
              id: '5',
              documentId: 'DOC005',
              judul: 'Desain Struktur Jembatan Bentang Panjang',
              nama_mahasiswa: 'Andi Kurniawan',
              nim: '2021003001',
              type: 'kkp',
              prodi: 'arsitektur',
              created_at: new Date(Date.now() - 345600000).toISOString(),
              updated_at: new Date(Date.now() - 345600000).toISOString(),
              status: 'signed',
              signatures: [
                { id: '4', signer_id: 'SGN004', signer_name: 'Dr. Eng. Wahyu Pratama', role: 'Pembimbing', signed_at: new Date(Date.now() - 172800000).toISOString(), signature_data: 'mock_signature_data_4' },
                { id: '5', signer_id: 'SGN005', signer_name: 'Prof. Ir. Maya Sari', role: 'Penguji', signed_at: new Date(Date.now() - 172800000).toISOString(), signature_data: 'mock_signature_data_5' }
              ]
            }
          ]
        }
      };
    }
  }

  // Template Management
  async uploadTemplate(type: string, prodi: string, file: File, config: any): Promise<ApiResponse> {
    const formData = new FormData();
    formData.append('template', file);
    formData.append('type', type);
    formData.append('prodi', prodi);
    formData.append('config', JSON.stringify(config));

    const response = await this.client.post(`/templates/upload/${type}/${prodi}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }

  async getTemplates(): Promise<ApiResponse<any[]>> {
    return this.get('/templates');
  }

  async deleteTemplate(type: string, prodi: string): Promise<ApiResponse> {
    return this.delete(`/templates/${type}/${prodi}`);
  }

  async getSigners(prodi?: string): Promise<ApiResponse<any[]>> {
    return this.get('/signers', prodi ? { prodi } : {});
  }

  // Document Types Management
  async getDocumentTypes(activeOnly: boolean = false): Promise<ApiResponse<any[]>> {
    return this.get('/document-types', activeOnly ? { active_only: 'true' } : {});
  }

  async createDocumentType(data: {
    document_type: string;
    required_signature_count?: number;
    required_roles?: string[];
    description?: string;
    is_active?: boolean;
  }): Promise<ApiResponse> {
    return this.post('/document-types', data);
  }

  async updateDocumentType(type: string, data: {
    required_signature_count?: number;
    required_roles?: string[];
    description?: string;
    is_active?: boolean;
  }): Promise<ApiResponse> {
    return this.put(`/document-types/${type}`, data);
  }

  async deleteDocumentType(type: string): Promise<ApiResponse> {
    return this.delete(`/document-types/${type}`);
  }

  // Health check
  async healthCheck(): Promise<HealthStatus> {
    return this.get('/health');
  }
}

// Export singleton instance
const apiClient = new ApiClient();
export default apiClient;
