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
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Verifikasi Dokumen</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Verifikasi keaslian dokumen menggunakan QR code atau Document ID
          </p>
        </div>

        {/* Verification Methods */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Manual Verification */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Verifikasi Manual
              </CardTitle>
              <CardDescription>
                Masukkan Document ID untuk memverifikasi dokumen
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Document ID</label>
                <Input
                  placeholder="Masukkan Document ID"
                  value={documentId}
                  onChange={(e) => setDocumentId(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleManualVerification()}
                />
              </div>
              <Button
                onClick={handleManualVerification}
                disabled={loading || !documentId.trim()}
                className="w-full"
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
            </CardContent>
          </Card>

          {/* QR Code Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Verifikasi QR Code
              </CardTitle>
              <CardDescription>
                Upload gambar QR code untuk memverifikasi dokumen
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Upload QR Code</label>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.json"
                  onChange={handleFileUpload}
                  disabled={loading}
                />
                <p className="text-xs text-muted-foreground">
                  Didukung: JPG, PNG, atau file JSON
                </p>
              </div>
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                variant="outline"
                className="w-full"
              >
                <Upload className="h-4 w-4 mr-2" />
                Pilih File
              </Button>
            </CardContent>
          </Card>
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
