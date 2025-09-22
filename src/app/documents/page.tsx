"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { AppLayout } from "@/components/layout/app-layout";
import { apiClient } from "@/lib/api";
import { Document, DocumentListParams, PaginatedResponse } from "@/types/api";
import {
  formatDate,
  getStatusBadgeVariant,
  getDocumentTypeLabel,
  getProdiLabel,
  DOCUMENT_TYPES,
  PRODI_OPTIONS,
  DOCUMENT_STATUS
} from "@/types/constants";
import {
  FileText,
  Plus,
  Search,
  Download,
  Eye,
  Filter,
  RefreshCw
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function DocumentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Filters
  const [filters, setFilters] = useState<DocumentListParams>({
    page: parseInt(searchParams.get('page') || '1'),
    limit: parseInt(searchParams.get('limit') || '10'),
    prodi: searchParams.get('prodi') || undefined,
    type: searchParams.get('type') || undefined,
    status: searchParams.get('status') || undefined,
  });
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  useEffect(() => {
    loadDocuments();
  }, [filters]);

  const checkApiHealth = async (): Promise<boolean> => {
    try {
      console.log('=== API Health Check Started ===');
      console.log('API Base URL:', process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api');
      console.log('Checking API health at:', `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}/health`);

      const healthStatus = await apiClient.healthCheck();
      console.log('Raw health check response:', healthStatus);

      // Check if we have a valid health status response
      if (healthStatus && typeof healthStatus === 'object' && 'status' in healthStatus) {
        const { status, database, services } = healthStatus;
        console.log('Health check response data:', healthStatus);

        // Check if API is healthy
        const isHealthy = status === 'healthy';
        const isDatabaseConnected = database === 'connected' || database === undefined;
        const areServicesUp = !services || Object.values(services).every(service => service === 'up');

        const overallHealthy = isHealthy && isDatabaseConnected && areServicesUp;
        console.log('Health check results:', {
          isHealthy,
          isDatabaseConnected,
          areServicesUp,
          overallHealthy
        });

        setApiHealthy(overallHealthy);

        if (!overallHealthy) {
          console.warn('API health check failed:', {
            status,
            database,
            services
          });
        }

        return overallHealthy;
      } else {
        console.error('Health check failed - invalid response format:', {
          response: healthStatus
        });
        setApiHealthy(false);
        return false;
      }
    } catch (error) {
      console.error('=== Health Check Error ===');
      console.error('Error type:', error?.constructor?.name);
      console.error('Error message:', (error as any)?.message);
      console.error('Full error object:', error);

      // Specific error type handling
      const errorCode = (error as any)?.code;
      const errorMessage = (error as any)?.message || '';

      if (errorCode === 'ECONNREFUSED') {
        console.error('Connection refused - Server might not be running on http://localhost:8080');
      } else if (errorCode === 'ENOTFOUND') {
        console.error('DNS/Host not found - Check if localhost is accessible');
      } else if (errorMessage.includes('Network Error')) {
        console.error('Network error - Check CORS settings or firewall');
      } else if (errorMessage.includes('timeout')) {
        console.error('Request timeout - Server might be slow or unresponsive');
      }

      setApiHealthy(false);
      return false;
    }
  };

  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check API health first
      console.log('Starting document load process...');
      const isHealthy = await checkApiHealth();
      if (!isHealthy) {
        console.error('Health check failed, aborting document load');

        // Run additional diagnostics in development mode
        if (process.env.NODE_ENV === 'development') {
          console.log('Running additional diagnostics...');
          setTimeout(async () => {
            await testBasicConnectivity();
            await testHealthEndpoint();
          }, 1000);
        }

        throw new Error('API endpoint is not healthy or unavailable. Please check if the server is running on ' +
          (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'));
      }

      console.log('API is healthy, loading documents...');
      const response = await apiClient.listDocuments(filters);

      if (response.success && response.data) {
        setDocuments(response.data.data);
        setPagination(response.data.pagination);
        console.log(`Successfully loaded ${response.data.data.length} documents`);
      } else {
        throw new Error(response.error || 'Failed to load documents from server');
      }
    } catch (error) {
      console.error('Failed to load documents:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to load documents';
      setError(errorMessage);

      // Show more specific error messages
      if (errorMessage.includes('API endpoint is not healthy')) {
        toast.error('Server tidak dapat diakses. Periksa apakah server berjalan di localhost:8080');
      } else if (errorMessage.includes('Network Error') || errorMessage.includes('ECONNREFUSED')) {
        toast.error('Tidak dapat terhubung ke server. Pastikan API server berjalan di port 8080');
      } else if (errorMessage.includes('timeout')) {
        toast.error('Request timeout. Server mungkin lambat atau tidak merespons');
      } else if (errorMessage.includes('CORS')) {
        toast.error('CORS error. Periksa konfigurasi CORS di server');
      } else {
        toast.error('Gagal memuat dokumen: ' + errorMessage);
      }

      // Additional logging for network issues
      console.log('=== Error Troubleshooting ===');
      console.log('1. Check if your backend server is running on http://localhost:8080');
      console.log('2. Verify the /api/health endpoint is accessible');
      console.log('3. Check for CORS configuration if running from different origin');
      console.log('4. Ensure no firewall or antivirus blocking the connection');
      console.log('5. Try accessing http://localhost:8080/api/health directly in browser');

    } finally {
      setLoading(false);
    }
  }; const handleFilterChange = (key: keyof DocumentListParams, value: string | number | undefined) => {
    const newFilters = { ...filters, [key]: value, page: 1 };
    setFilters(newFilters);
    updateURL(newFilters);
  };

  const handleRetry = () => {
    setApiHealthy(null);
    loadDocuments();
  };

  // Development helper function to test API health manually
  const testApiHealth = async () => {
    console.log('=== Manual API Health Test ===');
    const isHealthy = await checkApiHealth();
    console.log(`API Health Result: ${isHealthy ? 'HEALTHY' : 'UNHEALTHY'}`);
    toast.info(`API Status: ${isHealthy ? 'Healthy ✅' : 'Unhealthy ❌'}`);
  };

  // Additional debugging function to test basic connectivity
  const testBasicConnectivity = async () => {
    console.log('=== Basic Connectivity Test ===');
    const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
    console.log('Testing connectivity to:', baseURL);

    try {
      const response = await fetch(baseURL, {
        method: 'GET',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log('Fetch response status:', response.status);
      console.log('Fetch response headers:', response.headers);

      if (response.ok) {
        console.log('✅ Basic connectivity successful');
        toast.success('Basic connectivity OK');
      } else {
        console.log('⚠️ Server responded but with non-OK status');
        toast.warning(`Server responded with status: ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Basic connectivity failed:', error);
      console.error('Error details:', {
        name: (error as any)?.name,
        message: (error as any)?.message,
        code: (error as any)?.code
      });
      toast.error('Basic connectivity failed');
    }
  };

  // Test function specifically for health endpoint
  const testHealthEndpoint = async () => {
    console.log('=== Health Endpoint Direct Test ===');
    const healthURL = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}/health`;
    console.log('Testing health endpoint:', healthURL);

    try {
      const response = await fetch(healthURL, {
        method: 'GET',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('Health endpoint response status:', response.status);
      console.log('Health endpoint response headers:', response.headers);

      if (response.ok) {
        const data = await response.json();
        console.log('Health endpoint response data:', data);
        toast.success('Health endpoint accessible');
      } else {
        console.log('Health endpoint returned non-OK status:', response.status);
        toast.warning(`Health endpoint status: ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Health endpoint test failed:', error);
      toast.error('Health endpoint not accessible');
    }
  };

  // Expose test functions to window for development (only in development)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      (window as any).testApiHealth = testApiHealth;
      (window as any).testBasicConnectivity = testBasicConnectivity;
      (window as any).testHealthEndpoint = testHealthEndpoint;
      console.log('🔧 Development mode debugging functions available:');
      console.log('- window.testApiHealth() - Test API health check');
      console.log('- window.testBasicConnectivity() - Test basic server connectivity');
      console.log('- window.testHealthEndpoint() - Test health endpoint directly');
      console.log(`- API URL: ${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}`);
    }
  }, []);

  const handlePageChange = (page: number) => {
    const newFilters = { ...filters, page };
    setFilters(newFilters);
    updateURL(newFilters);
  };

  const updateURL = (newFilters: DocumentListParams) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.set(key, value.toString());
      }
    });
    if (searchQuery) params.set('search', searchQuery);
    router.push(`/documents?${params.toString()}`);
  };

  const handleDownload = async (documentId: string) => {
    try {
      const blob = await apiClient.downloadDocument(documentId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `document-${documentId}.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Dokumen berhasil diunduh');
    } catch (error) {
      console.error('Failed to download document:', error);
      toast.error('Gagal mengunduh dokumen');
    }
  };

  const clearFilters = () => {
    const defaultFilters: DocumentListParams = { page: 1, limit: 10 };
    setFilters(defaultFilters);
    setSearchQuery('');
    updateURL(defaultFilters);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Modern Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-800 dark:to-blue-900 p-8 border border-slate-200/50 dark:border-slate-700/50">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-900 to-blue-700 dark:from-white dark:to-blue-300 bg-clip-text text-transparent">
                  Dokumen Digital
                </h1>
                {apiHealthy !== null && (
                  <Badge variant={apiHealthy ? "default" : "destructive"} className="text-xs px-3 py-1">
                    {apiHealthy ? "🟢 API Online" : "🔴 API Offline"}
                  </Badge>
                )}
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-lg">
                Kelola dan pantau semua dokumen dengan sistem EdDSA yang aman
              </p>
              <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <span>{pagination.total} Total Dokumen</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span>Sistem Aktif</span>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleRetry}
                variant="outline"
                size="lg"
                disabled={loading}
                className="border-slate-300 hover:border-blue-400 transition-colors"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Loading...' : 'Refresh'}
              </Button>
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Link href="/documents/create">
                  <Plus className="h-5 w-5 mr-2" />
                  Buat Dokumen
                </Link>
              </Button>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl"></div>
        </div>

        {/* Modern Filters */}
        <Card className="border-0 shadow-sm bg-white/60 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-xl text-slate-800">Filter & Pencarian</CardTitle>
            </div>
            <CardDescription className="text-slate-600">
              Temukan dokumen dengan mudah menggunakan filter yang tersedia
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700">Pencarian Dokumen</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Cari nama mahasiswa atau judul dokumen..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 border-slate-200 focus:border-blue-400 focus:ring-blue-400/20 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700">Program Studi</label>
                <Select value={filters.prodi || 'all'} onValueChange={(value) => handleFilterChange('prodi', value === 'all' ? undefined : value)}>
                  <SelectTrigger className="border-slate-200 focus:border-blue-400 rounded-xl">
                    <SelectValue placeholder="Pilih Program Studi" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Program Studi</SelectItem>
                    {PRODI_OPTIONS.map((prodi) => (
                      <SelectItem key={prodi} value={prodi}>
                        {getProdiLabel(prodi)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700">Jenis Dokumen</label>
                <Select value={filters.type || 'all'} onValueChange={(value) => handleFilterChange('type', value === 'all' ? undefined : value)}>
                  <SelectTrigger className="border-slate-200 focus:border-blue-400 rounded-xl">
                    <SelectValue placeholder="Pilih Jenis Dokumen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Jenis</SelectItem>
                    {DOCUMENT_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {getDocumentTypeLabel(type)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700">Status Dokumen</label>
                <Select value={filters.status || 'all'} onValueChange={(value) => handleFilterChange('status', value === 'all' ? undefined : value)}>
                  <SelectTrigger className="border-slate-200 focus:border-blue-400 rounded-xl">
                    <SelectValue placeholder="Pilih Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    {DOCUMENT_STATUS.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status === 'pending' ? 'Pending' : status === 'signed' ? 'Ditandatangani' : 'Diverifikasi'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={clearFilters} variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Reset Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Documents List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Daftar Dokumen</span>
              <Badge variant="outline">
                {pagination.total} dokumen
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <LoadingSpinner size="lg" />
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center h-64 space-y-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Gagal memuat dokumen
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 mt-2">{error}</p>
                  {apiHealthy === false && (
                    <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <p className="text-sm text-red-800 dark:text-red-200">
                        🔴 Status API: Tidak dapat diakses
                      </p>
                      <p className="text-xs text-red-600 dark:text-red-300 mt-1">
                        Server mungkin sedang offline atau mengalami gangguan
                      </p>
                    </div>
                  )}
                  {apiHealthy === true && (
                    <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <p className="text-sm text-green-800 dark:text-green-200">
                        ✅ Status API: Berfungsi normal
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                        Server berjalan normal, mungkin ada masalah dengan permintaan spesifik
                      </p>
                    </div>
                  )}

                  {/* Development debugging info */}
                  {process.env.NODE_ENV === 'development' && (
                    <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-left">
                      <p className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-2">
                        🔧 Debugging Info (Development)
                      </p>
                      <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                        <p><strong>API URL:</strong> {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}</p>
                        <p><strong>Health Endpoint:</strong> {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}/health</p>
                        <p><strong>API Status:</strong> {apiHealthy === null ? 'Not tested' : apiHealthy ? 'Healthy' : 'Unhealthy'}</p>
                        <div className="mt-2 pt-2 border-t border-blue-200 dark:border-blue-700">
                          <p className="font-semibold">Console Commands:</p>
                          <p>• <code>window.testApiHealth()</code></p>
                          <p>• <code>window.testBasicConnectivity()</code></p>
                          <p>• <code>window.testHealthEndpoint()</code></p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button onClick={handleRetry} variant="default">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Coba Lagi
                  </Button>
                  {process.env.NODE_ENV === 'development' && (
                    <>
                      <Button onClick={() => (window as any).testBasicConnectivity?.()} variant="outline" size="sm">
                        Test Connectivity
                      </Button>
                      <Button onClick={() => (window as any).testHealthEndpoint?.()} variant="outline" size="sm">
                        Test Health
                      </Button>
                    </>
                  )}
                  <Button
                    onClick={() => {
                      setError(null);
                      setApiHealthy(null);
                    }}
                    variant="outline"
                  >
                    Tutup
                  </Button>
                </div>
              </div>
            ) : documents.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 space-y-4">
                <FileText className="h-12 w-12 text-gray-400" />
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Tidak ada dokumen
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Belum ada dokumen dalam sistem atau sesuai dengan filter yang dipilih
                  </p>
                </div>
                <Button asChild>
                  <Link href="/documents/create">
                    <Plus className="h-4 w-4 mr-2" />
                    Buat Dokumen Pertama
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid gap-6">
                {documents.map((document) => (
                  <Card key={document.id} className="group relative overflow-hidden border-0 shadow-sm hover:shadow-lg transition-all duration-300 bg-gradient-to-r from-white to-slate-50/50 dark:from-slate-800 dark:to-slate-900/50">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <CardContent className="relative z-10 p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center gap-3 flex-wrap">
                            <h4 className="text-lg font-semibold text-slate-900 dark:text-white">{document.judul}</h4>
                            <Badge
                              variant={getStatusBadgeVariant(document.status)}
                              className="px-3 py-1 text-xs font-medium"
                            >
                              {document.status === 'signed' ? '✅ Ditandatangani' :
                                document.status === 'pending' ? '⏳ Pending' : '📋 ' + document.status}
                            </Badge>
                          </div>

                          <div className="grid md:grid-cols-2 gap-4 text-sm">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                <span className="font-medium">{document.nama_mahasiswa}</span>
                              </div>
                              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                                <span>NIM: {document.nim}</span>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                                <FileText className="h-4 w-4 text-blue-500" />
                                <span>{getDocumentTypeLabel(document.type)} • {getProdiLabel(document.prodi)}</span>
                              </div>
                              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs">
                                <span>Dibuat: {formatDate(document.created_at)}</span>
                                {document.signed_at && (
                                  <>
                                    <span>•</span>
                                    <span>Selesai: {formatDate(document.signed_at)}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          <Button asChild variant="outline" size="sm" className="border-slate-200 hover:border-blue-400 hover:bg-blue-50">
                            <Link href={`/documents/${document.id}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              Detail
                            </Link>
                          </Button>
                          {document.status === 'signed' && (
                            <Button
                              onClick={() => handleDownload(document.id)}
                              size="sm"
                              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white border-0"
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Download
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-4">
                    <div className="text-sm text-muted-foreground">
                      Menampilkan {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} dari {pagination.total} dokumen
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                        variant="outline"
                        size="sm"
                      >
                        Sebelumnya
                      </Button>
                      <div className="flex items-center space-x-1">
                        {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                          const page = i + 1;
                          return (
                            <Button
                              key={page}
                              onClick={() => handlePageChange(page)}
                              variant={pagination.page === page ? "default" : "outline"}
                              size="sm"
                            >
                              {page}
                            </Button>
                          );
                        })}
                      </div>
                      <Button
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page === pagination.totalPages}
                        variant="outline"
                        size="sm"
                      >
                        Selanjutnya
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
