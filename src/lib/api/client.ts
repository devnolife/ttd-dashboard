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
    return this.get('/stats');
  }

  // Health check
  async healthCheck(): Promise<ApiResponse<HealthStatus>> {
    return this.get('/health');
  }
}

// Export singleton instance
const apiClient = new ApiClient();
export default apiClient;
