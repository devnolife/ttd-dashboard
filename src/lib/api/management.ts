import axios, { AxiosResponse } from 'axios';
import type {
  ApiResponse,
  Signer,
  CreateSignerRequest,
  UpdateSignerRequest,
  SignatureConfig,
  CreateSignatureConfigRequest,
  UpdateSignatureConfigRequest,
  SignatureConfigListParams,
  DocumentConfig,
  CreateDocumentConfigRequest,
  UpdateDocumentConfigRequest,
  DocumentConfigListParams,
  DocumentField,
  CreateDocumentFieldRequest,
  UpdateDocumentFieldRequest,
  PaginatedResponse
} from '@/types/api';

class ManagementApiClient {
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

    // Add interceptors
    this.client.interceptors.request.use(
      (config) => {
        console.log(`Management API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('Management API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  private async get<T>(url: string, params?: Record<string, any>): Promise<T> {
    const response: AxiosResponse<T> = await this.client.get(url, { params });
    return response.data;
  }

  private async post<T>(url: string, data?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(url, data);
    return response.data;
  }

  private async put<T>(url: string, data?: any): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(url, data);
    return response.data;
  }

  private async delete<T>(url: string, params?: Record<string, any>): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(url, { params });
    return response.data;
  }

  // Signature Config Management
  async listSignatureConfigs(params?: SignatureConfigListParams): Promise<ApiResponse<SignatureConfig[]>> {
    return this.get('/signature-configs', params);
  }

  async getSignatureConfig(type: string): Promise<ApiResponse<SignatureConfig>> {
    return this.get(`/signature-configs/${type}`);
  }

  async createSignatureConfig(data: CreateSignatureConfigRequest): Promise<ApiResponse<SignatureConfig>> {
    return this.post('/signature-configs', data);
  }

  async updateSignatureConfig(type: string, data: UpdateSignatureConfigRequest): Promise<ApiResponse<SignatureConfig>> {
    return this.put(`/signature-configs/${type}`, data);
  }

  async deleteSignatureConfig(type: string): Promise<ApiResponse> {
    return this.delete(`/signature-configs/${type}`);
  }

  // Signer Management
  async listSigners(): Promise<ApiResponse<Signer[]>> {
    return this.get('/signers');
  }

  async getSigner(signerId: string): Promise<ApiResponse<Signer>> {
    return this.get(`/signers/${signerId}`);
  }

  async createSigner(data: CreateSignerRequest): Promise<ApiResponse<Signer>> {
    return this.post('/signers', data);
  }

  async updateSigner(signerId: string, data: UpdateSignerRequest): Promise<ApiResponse<Signer>> {
    return this.put(`/signers/${signerId}`, data);
  }

  async deleteSigner(signerId: string, hardDelete: boolean = false): Promise<ApiResponse> {
    return this.delete(`/signers/${signerId}`, { hard_delete: hardDelete });
  }

  // Document Config Management
  async listDocumentConfigs(params?: DocumentConfigListParams): Promise<ApiResponse<DocumentConfig[]>> {
    return this.get('/document-configs', params);
  }

  async getDocumentConfig(configId: string): Promise<ApiResponse<DocumentConfig>> {
    return this.get(`/document-configs/${configId}`);
  }

  async createDocumentConfig(data: CreateDocumentConfigRequest): Promise<ApiResponse<DocumentConfig>> {
    return this.post('/document-configs', data);
  }

  async updateDocumentConfig(configId: string, data: UpdateDocumentConfigRequest): Promise<ApiResponse<DocumentConfig>> {
    return this.put(`/document-configs/${configId}`, data);
  }

  async deleteDocumentConfig(configId: string): Promise<ApiResponse> {
    return this.delete(`/document-configs/${configId}`);
  }

  // Document Fields Management
  async listDocumentFields(configId: string): Promise<ApiResponse<DocumentField[]>> {
    return this.get(`/document-configs/${configId}/fields`);
  }

  async createDocumentField(configId: string, data: CreateDocumentFieldRequest): Promise<ApiResponse<DocumentField>> {
    return this.post(`/document-configs/${configId}/fields`, data);
  }

  async updateDocumentField(fieldId: string, data: UpdateDocumentFieldRequest): Promise<ApiResponse<DocumentField>> {
    return this.put(`/fields/${fieldId}`, data);
  }

  async deleteDocumentField(fieldId: string): Promise<ApiResponse> {
    return this.delete(`/fields/${fieldId}`);
  }
}

// Export singleton instance
const managementApi = new ManagementApiClient();
export default managementApi;
