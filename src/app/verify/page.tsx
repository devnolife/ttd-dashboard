"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { AppLayout } from "@/components/layout/app-layout";
import { apiClient } from "@/lib/api";
import { VerificationResult, Document } from "@/types/api";
import { formatDate, getStatusBadgeVariant, getDocumentTypeLabel, getProdiLabel } from "@/types/constants";
import { QrCode, Upload, CheckCircle, XCircle, FileText, Eye, Download } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function QRVerifyPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [documentId, setDocumentId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleManualVerification = async () => {
    if (!documentId.trim()) {
      toast.error('Masukkan Document ID terlebih dahulu');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const response = await apiClient.verifyDocumentById(documentId.trim());

      if (response.success && response.data) {
        setResult(response.data);
        if (response.data.isValid) {
          toast.success('Dokumen berhasil diverifikasi');
        } else {
          toast.warning('Dokumen tidak valid');
        }
      } else {
        throw new Error(response.error || 'Gagal memverifikasi dokumen');
      }
    } catch (error) {
      console.error('Verification failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Gagal memverifikasi dokumen';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleQRVerification = async (qrData: any) => {
    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const response = await apiClient.verifyDocumentByQR({ qrData });

      if (response.success && response.data) {
        setResult(response.data);
        if (response.data.isValid) {
          toast.success('Dokumen berhasil diverifikasi melalui QR');
        } else {
          toast.warning('QR Code tidak valid');
        }
      } else {
        throw new Error(response.error || 'Gagal memverifikasi QR code');
      }
    } catch (error) {
      console.error('QR Verification failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Gagal memverifikasi QR code';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      try {
        // For demo purposes, assume QR contains JSON with documentId
        const qrData = JSON.parse(result);
        handleQRVerification(qrData);
      } catch (error) {
        toast.error('Format QR Code tidak valid');
      }
    };
    reader.readAsText(file);
  };

  const handleDocumentUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      toast.error('Ukuran file terlalu besar. Maksimal 10MB');
      return;
    }

    // Validate file type
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/msword', // .doc
      'application/pdf' // .pdf
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error('Jenis file tidak didukung. Gunakan DOCX, DOC, atau PDF');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setResult(null);

      // Create FormData for file upload
      const formData = new FormData();
      formData.append('document', file);

      toast.info('Menganalisis dokumen...');

      // Call document analysis API
      const response = await analyzeDocument(formData);

      if (response.success && response.data) {
        if (response.data.documentId) {
          toast.success('Dokumen berhasil dianalisis! Melakukan verifikasi...');

          // Auto-verify the detected document
          const verifyResponse = await apiClient.verifyDocumentById(response.data.documentId);

          if (verifyResponse.success && verifyResponse.data) {
            setResult(verifyResponse.data);
            if (verifyResponse.data.isValid) {
              toast.success('Dokumen berhasil diverifikasi!');
            } else {
              toast.warning('Dokumen tidak valid');
            }
          }
        } else {
          toast.warning('Document ID tidak ditemukan dalam file');
          setError('Document ID tidak dapat diekstrak dari file yang diupload');
        }
      } else {
        throw new Error(response.error || 'Gagal menganalisis dokumen');
      }
    } catch (error) {
      console.error('Document analysis failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Gagal menganalisis dokumen';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
      // Reset file input
      event.target.value = '';
    }
  };

  // Document analysis function
  const analyzeDocument = async (formData: FormData) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}/analyze-document`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Document analysis API error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Gagal menganalisis dokumen'
      };
    }
  };

  const handleDownload = async (doc: Document) => {
    try {
      const blob = await apiClient.downloadDocument(doc.id);
      const url = window.URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = url;
      a.download = `${doc.judul.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.docx`;
      window.document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      window.document.body.removeChild(a);
      toast.success('Dokumen berhasil diunduh');
    } catch (error) {
      console.error('Failed to download document:', error);
      toast.error('Gagal mengunduh dokumen');
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
    setDocumentId("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Modern Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 p-8 border border-emerald-200/50 dark:border-emerald-700/50">
          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center">
                <QrCode className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-emerald-700 to-teal-700 dark:from-emerald-300 dark:to-teal-300 bg-clip-text text-transparent">
                  Verifikasi Dokumen
                </h1>
                <p className="text-emerald-600 dark:text-emerald-300 text-lg">
                  Pastikan keaslian dokumen dengan teknologi EdDSA yang aman
                </p>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm text-emerald-600 dark:text-emerald-400">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                <span>Verifikasi Real-time</span>
              </div>
              <div className="flex items-center gap-2">
                <QrCode className="h-4 w-4" />
                <span>QR Code Support</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span>Manual ID Check</span>
              </div>
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                <span>File Upload Detection</span>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-teal-500/10 rounded-full blur-2xl"></div>
        </div>

        {/* Verification Methods */}
        <div className="space-y-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Pilih Metode Verifikasi</h2>
            <p className="text-slate-600">Gunakan salah satu metode di bawah untuk memverifikasi dokumen Anda</p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3 max-w-7xl mx-auto">
            {/* Manual Verification */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 h-fit min-h-[400px] flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <FileText className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-slate-800">Verifikasi Manual</CardTitle>
                    <CardDescription className="text-slate-600">
                      Masukkan Document ID untuk memverifikasi keaslian
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Document ID</label>
                    <Input
                      placeholder="Masukkan Document ID"
                      value={documentId}
                      onChange={(e) => setDocumentId(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleManualVerification()}
                      className="border-slate-200 focus:border-blue-400 focus:ring-blue-400/20 rounded-xl"
                    />
                  </div>
                  <div className="text-sm text-slate-500">
                    <p>Masukkan ID dokumen yang diterima saat pembuatan dokumen.</p>
                  </div>
                </div>

                <div>
                  <Button
                    onClick={handleManualVerification}
                    disabled={loading || !documentId.trim()}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  >
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Memverifikasi...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Verifikasi
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* QR Code Upload */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 h-fit min-h-[400px] flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                    <QrCode className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-slate-800">Verifikasi QR Code</CardTitle>
                    <CardDescription className="text-slate-600">
                      Scan atau upload gambar QR code untuk verifikasi otomatis
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Upload QR Code</label>
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,.json"
                      onChange={handleFileUpload}
                      disabled={loading}
                      className="border-slate-200 focus:border-emerald-400 focus:ring-emerald-400/20 rounded-xl"
                    />
                  </div>
                  <div className="text-sm text-slate-500">
                    <p>Upload gambar QR code atau file JSON untuk verifikasi otomatis.</p>
                    <p className="text-xs mt-1">Format: JPG, PNG, JSON (Max 5MB)</p>
                  </div>
                </div>

                <div>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Pilih File QR
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Document File Upload */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 h-fit min-h-[400px] flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                    <Upload className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-slate-800">Upload Dokumen</CardTitle>
                    <CardDescription className="text-slate-600">
                      Upload file dokumen untuk deteksi dan verifikasi otomatis
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Upload File Dokumen</label>
                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-purple-400 transition-colors">
                      <input
                        type="file"
                        accept=".docx,.pdf,.doc"
                        onChange={handleDocumentUpload}
                        disabled={loading}
                        className="hidden"
                        id="document-upload"
                      />
                      <label htmlFor="document-upload" className="cursor-pointer">
                        <div className="space-y-3">
                          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                            <FileText className="h-6 w-6 text-purple-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-700">
                              Klik untuk upload dokumen
                            </p>
                            <p className="text-xs text-slate-500">
                              DOCX, PDF, DOC (Max 10MB)
                            </p>
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>
                  <div className="text-sm text-slate-500">
                    <p>Upload dokumen untuk analisis otomatis dan ekstraksi Document ID.</p>
                  </div>
                </div>

                <div>
                  <Button
                    onClick={() => document.getElementById('document-upload')?.click()}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                  >
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Memproses...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Pilih Dokumen
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Results */}
        {(result || error) && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {result?.isValid ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  Hasil Verifikasi
                </CardTitle>
                <Button onClick={reset} variant="outline" size="sm">
                  Reset
                </Button>
              </div>
              <CardDescription>
                {error ? 'Terjadi kesalahan saat verifikasi' : 'Status verifikasi dokumen'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {error ? (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <XCircle className="h-5 w-5 text-red-600" />
                    <span className="font-medium text-red-600">Error</span>
                  </div>
                  <p className="mt-2 text-sm text-red-600">{error}</p>
                </div>
              ) : result ? (
                <>
                  {/* Validation Status */}
                  <div className={`p-4 rounded-lg ${result.isValid
                    ? 'bg-green-50 dark:bg-green-900/20'
                    : 'bg-red-50 dark:bg-red-900/20'
                    }`}>
                    <div className="flex items-center space-x-2">
                      {result.isValid ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <span className={`font-medium ${result.isValid ? 'text-green-600' : 'text-red-600'
                        }`}>
                        {result.isValid ? 'Dokumen Valid' : 'Dokumen Tidak Valid'}
                      </span>
                    </div>
                    <p className={`mt-2 text-sm ${result.isValid ? 'text-green-600' : 'text-red-600'
                      }`}>
                      {result.isValid
                        ? 'Dokumen ini telah terverifikasi dan dapat dipercaya'
                        : 'Dokumen ini tidak dapat diverifikasi atau telah dimodifikasi'
                      }
                    </p>
                  </div>

                  {/* Document Details */}
                  {result.document && (
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Detail Dokumen</h3>

                      <div className="p-4 border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{result.document.judul}</h4>
                          <Badge variant={getStatusBadgeVariant(result.document.status)}>
                            {result.document.status}
                          </Badge>
                        </div>

                        <div className="grid gap-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Nama Mahasiswa:</span>
                            <span className="font-medium">{result.document.nama_mahasiswa}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">NIM:</span>
                            <span className="font-medium">{result.document.nim}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Jenis Dokumen:</span>
                            <span className="font-medium">{getDocumentTypeLabel(result.document.type)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Program Studi:</span>
                            <span className="font-medium">{getProdiLabel(result.document.prodi)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Dibuat:</span>
                            <span className="font-medium">{formatDate(result.document.created_at)}</span>
                          </div>
                          {result.document.signed_at && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Ditandatangani:</span>
                              <span className="font-medium">{formatDate(result.document.signed_at)}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/documents/${result.document.id}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              Detail
                            </Link>
                          </Button>
                          {result.document.status === 'signed' && (
                            <Button
                              onClick={() => handleDownload(result.document)}
                              variant="outline"
                              size="sm"
                            >
                              <Download className="h-4 w-4 mr-2" />
                              Unduh
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Verification Details */}
                  {result.verification_details && (
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Detail Verifikasi</h3>

                      <div className="p-4 border rounded-lg space-y-3">
                        <div className="grid gap-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Tanda Tangan Terkumpul:</span>
                            <span className="font-medium">
                              {result.verification_details.signature_count} / {result.verification_details.required_signatures}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Waktu Verifikasi:</span>
                            <span className="font-medium">
                              {formatDate(result.verification_details.verification_timestamp)}
                            </span>
                          </div>
                        </div>

                        {result.verification_details.missing_signatures && result.verification_details.missing_signatures.length > 0 && (
                          <div className="space-y-2">
                            <span className="text-sm text-muted-foreground">Tanda Tangan yang Masih Dibutuhkan:</span>
                            <div className="flex flex-wrap gap-1">
                              {result.verification_details.missing_signatures.map((signature, index) => (
                                <Badge key={index} variant="outline">
                                  {signature}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : null}
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        <Card>
          <CardHeader>
            <CardTitle>Bantuan</CardTitle>
            <CardDescription>
              Panduan menggunakan fitur verifikasi dokumen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">Verifikasi Manual:</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Masukkan Document ID yang ingin diverifikasi</li>
                <li>Document ID biasanya berupa string unik yang terdapat pada dokumen</li>
                <li>Klik tombol "Verifikasi" untuk memulai proses</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Verifikasi QR Code:</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Upload gambar QR code yang terdapat pada dokumen</li>
                <li>QR code mengandung informasi yang diperlukan untuk verifikasi</li>
                <li>Format yang didukung: JPG, PNG, atau file JSON</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
