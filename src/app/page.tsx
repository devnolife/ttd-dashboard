"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { AppLayout } from "@/components/layout/app-layout";
import { apiClient } from "@/lib/api";
import { Statistics, Document } from "@/types/api";
import { formatDate, getStatusBadgeVariant, getDocumentTypeLabel, getProdiLabel } from "@/types/constants";
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  Users, 
  BarChart3,
  TrendingUp,
  Eye
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function DashboardPage() {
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
              Gagal memuat dashboard
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mt-2">{error}</p>
          </div>
          <Button onClick={loadStatistics}>Coba Lagi</Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Selamat datang di sistem tanda tangan digital EdDSA
          </p>
        </div>

        {/* Statistics Cards */}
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
              <CardTitle className="text-sm font-medium">Dokumen Ditandatangani</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats?.signed_documents || 0}</div>
              <p className="text-xs text-muted-foreground">
                Dokumen yang sudah selesai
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
              <CardTitle className="text-sm font-medium">Penandatangan Aktif</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.active_signers || 0}</div>
              <p className="text-xs text-muted-foreground">
                Dari {stats?.total_signers || 0} total penandatangan
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Document Types Chart */}
        {stats?.document_types && stats.document_types.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Dokumen per Jenis</CardTitle>
              <CardDescription>
                Distribusi dokumen berdasarkan jenis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.document_types.map((item) => (
                  <div key={item.type} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <BarChart3 className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{getDocumentTypeLabel(item.type)}</span>
                    </div>
                    <Badge variant="outline">{item.count}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Documents */}
        {stats?.recent_documents && stats.recent_documents.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Dokumen Terbaru</CardTitle>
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
                {stats.recent_documents.slice(0, 5).map((document) => (
                  <div key={document.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-medium">{document.judul}</h4>
                        <Badge variant={getStatusBadgeVariant(document.status)}>
                          {document.status}
                        </Badge>
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        <span>{document.nama_mahasiswa}</span>
                        <span className="mx-2">•</span>
                        <span>{getDocumentTypeLabel(document.type)}</span>
                        <span className="mx-2">•</span>
                        <span>{getProdiLabel(document.prodi)}</span>
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {formatDate(document.created_at)}
                      </div>
                    </div>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/documents/${document.id}`}>
                        Detail
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Aksi Cepat</CardTitle>
            <CardDescription>
              Akses fitur utama dengan cepat
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Button asChild>
                <Link href="/documents/create">
                  <FileText className="h-4 w-4 mr-2" />
                  Buat Dokumen
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/verify">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Verifikasi QR
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/statistics">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Statistik Detail
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/management">
                  <Users className="h-4 w-4 mr-2" />
                  Manajemen
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}