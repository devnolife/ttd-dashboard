"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { AppLayout } from "@/components/layout/app-layout";
import { apiClient } from "@/lib/api";
import { Statistics } from "@/types/api";
import {
  formatDate,
  getStatusBadgeVariant,
  getDocumentTypeLabel,
  getProdiLabel
} from "@/types/constants";
import {
  FileText,
  CheckCircle,
  Clock,
  Users,
  BarChart3,
  TrendingUp,
  RefreshCw,
  Eye,
  Download,
  PieChart
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function StatisticsPage() {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.getStatistics();
      if (response.success && response.data) {
        setStats(response.data);
      } else {
        throw new Error(response.error || 'Failed to load statistics');
      }
    } catch (error) {
      console.error('Failed to load statistics:', error);
      setError(error instanceof Error ? error.message : 'Failed to load statistics');
      toast.error('Gagal memuat statistik');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Gagal memuat statistik
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mt-2">{error}</p>
          </div>
          <Button onClick={loadStatistics}>Coba Lagi</Button>
        </div>
      </AppLayout>
    );
  }

  const completionRate = stats?.total_documents ?
    (stats.signed_documents / stats.total_documents * 100).toFixed(1) : 0;

  const signerUtilization = stats?.total_signers ?
    (stats.active_signers / stats.total_signers * 100).toFixed(1) : 0;

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Statistik Detail</h1>
            <p className="text-gray-500 dark:text-gray-400">
              Laporan lengkap sistem tanda tangan digital
            </p>
          </div>
          <Button onClick={loadStatistics} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Overview Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Dokumen</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_documents || 0}</div>
              <p className="text-xs text-muted-foreground">
                Semua dokumen dalam sistem
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tingkat Penyelesaian</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{completionRate}%</div>
              <p className="text-xs text-muted-foreground">
                {stats?.signed_documents || 0} dari {stats?.total_documents || 0} selesai
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Dokumen Pending</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats?.pending_documents || 0}</div>
              <p className="text-xs text-muted-foreground">
                Menunggu tanda tangan
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Utilisasi Penandatangan</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{signerUtilization}%</div>
              <p className="text-xs text-muted-foreground">
                {stats?.active_signers || 0} dari {stats?.total_signers || 0} aktif
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Document Types Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Distribusi Jenis Dokumen
              </CardTitle>
              <CardDescription>
                Jumlah dokumen berdasarkan jenis
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stats?.document_types && stats.document_types.length > 0 ? (
                <div className="space-y-4">
                  {stats.document_types.map((item, index) => {
                    const percentage = stats.total_documents ?
                      (item.count / stats.total_documents * 100).toFixed(1) : 0;

                    return (
                      <div key={item.type} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{
                                backgroundColor: `hsl(${index * 45}, 70%, 50%)`
                              }}
                            />
                            <span className="font-medium">{getDocumentTypeLabel(item.type)}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{item.count}</Badge>
                            <span className="text-sm text-muted-foreground">{percentage}%</span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="h-2 rounded-full"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: `hsl(${index * 45}, 70%, 50%)`
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center justify-center h-32 text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                    <p>Belum ada data dokumen</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Status Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Ringkasan Status
              </CardTitle>
              <CardDescription>
                Status dokumen saat ini
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium">Ditandatangani</p>
                      <p className="text-sm text-muted-foreground">Dokumen selesai</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">{stats?.signed_documents || 0}</p>
                    <p className="text-sm text-muted-foreground">{completionRate}%</p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Clock className="h-5 w-5 text-orange-600" />
                    <div>
                      <p className="font-medium">Pending</p>
                      <p className="text-sm text-muted-foreground">Menunggu tanda tangan</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-orange-600">{stats?.pending_documents || 0}</p>
                    <p className="text-sm text-muted-foreground">
                      {stats?.total_documents ?
                        ((stats.pending_documents / stats.total_documents) * 100).toFixed(1) : 0}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Users className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium">Penandatangan Aktif</p>
                      <p className="text-sm text-muted-foreground">Siap menandatangani</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">{stats?.active_signers || 0}</p>
                    <p className="text-sm text-muted-foreground">{signerUtilization}%</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Documents */}
        {stats?.recent_documents && stats.recent_documents.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Aktivitas Terbaru</CardTitle>
                <CardDescription>
                  Dokumen yang baru saja dibuat atau diperbarui
                </CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/documents">
                  <Eye className="h-4 w-4 mr-2" />
                  Lihat Semua
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.recent_documents.slice(0, 10).map((document) => (
                  <div key={document.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-medium">{document.judul}</h4>
                        <Badge variant={getStatusBadgeVariant(document.status)}>
                          {document.status}
                        </Badge>
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        <span className="font-medium">{document.nama_mahasiswa}</span>
                        <span className="mx-2">•</span>
                        <span>{getDocumentTypeLabel(document.type)}</span>
                        <span className="mx-2">•</span>
                        <span>{getProdiLabel(document.prodi)}</span>
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {formatDate(document.created_at)}
                        {document.signed_at && (
                          <>
                            <span className="mx-2">•</span>
                            Selesai: {formatDate(document.signed_at)}
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/documents/${document.id}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          Detail
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Export Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Ekspor Data</CardTitle>
            <CardDescription>
              Unduh laporan statistik dalam berbagai format
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <Button variant="outline" disabled>
                <Download className="h-4 w-4 mr-2" />
                Ekspor PDF
              </Button>
              <Button variant="outline" disabled>
                <Download className="h-4 w-4 mr-2" />
                Ekspor Excel
              </Button>
              <Button variant="outline" disabled>
                <Download className="h-4 w-4 mr-2" />
                Ekspor CSV
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              *Fitur ekspor akan segera tersedia
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
