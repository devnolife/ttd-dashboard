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
  Eye,
  ArrowUpRight,
  Activity,
  Shield,
  Zap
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
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <LoadingSpinner size="lg" />
              <p className="text-gray-500 mt-4">Memuat dashboard...</p>
            </div>
          </div>
        </AppLayout>
      );
  }

  if (error) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-96 space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Shield className="h-8 w-8 text-red-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900">
              Gagal memuat dashboard
            </h3>
            <p className="text-gray-500 mt-2 max-w-md">{error}</p>
          </div>
          <Button onClick={loadStatistics} className="rounded-xl">
            <Activity className="h-4 w-4 mr-2" />
            Coba Lagi
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 rounded-3xl p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                Selamat Datang! 👋
              </h1>
              <p className="text-purple-100 text-lg">
                Kelola dokumen digital Anda dengan aman dan efisien
              </p>
              <div className="flex items-center space-x-4 mt-4">
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-green-300" />
                  <span className="text-sm text-purple-100">100% Aman</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-yellow-300" />
                  <span className="text-sm text-purple-100">Cepat & Modern</span>
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="w-32 h-32 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
                <FileText className="h-16 w-16 text-white/80" />
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="group relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-transparent"></div>
            <CardHeader className="relative z-10 pb-2">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <ArrowUpRight className="h-5 w-5 text-purple-200 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold mb-1">{stats?.total_documents || 0}</div>
              <p className="text-purple-100 text-sm">Total Dokumen</p>
              <p className="text-purple-200 text-xs mt-1">Semua dokumen dalam sistem</p>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/20 to-transparent"></div>
            <CardHeader className="relative z-10 pb-2">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                  <CheckCircle className="h-6 w-6 text-white" />
                </div>
                <ArrowUpRight className="h-5 w-5 text-emerald-200 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold mb-1">{stats?.signed_documents || 0}</div>
              <p className="text-emerald-100 text-sm">Dokumen Selesai</p>
              <p className="text-emerald-200 text-xs mt-1">Sudah ditandatangani</p>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-amber-500 to-orange-500 text-white">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-600/20 to-transparent"></div>
            <CardHeader className="relative z-10 pb-2">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                  <Clock className="h-6 w-6 text-white" />
                </div>
                <ArrowUpRight className="h-5 w-5 text-amber-200 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold mb-1">{stats?.pending_documents || 0}</div>
              <p className="text-amber-100 text-sm">Dokumen Pending</p>
              <p className="text-amber-200 text-xs mt-1">Menunggu tanda tangan</p>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent"></div>
            <CardHeader className="relative z-10 pb-2">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <ArrowUpRight className="h-5 w-5 text-blue-200 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold mb-1">{stats?.active_signers || 0}</div>
              <p className="text-blue-100 text-sm">Penandatangan Aktif</p>
              <p className="text-blue-200 text-xs mt-1">Dari {stats?.total_signers || 0} total</p>
            </CardContent>
          </Card>
        </div>

        {/* Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Document Types Chart */}
          {stats?.document_types && stats.document_types.length > 0 && (
            <Card className="lg:col-span-2 border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-900 flex items-center">
                      <BarChart3 className="h-5 w-5 mr-2 text-purple-600" />
                      Distribusi Dokumen
                    </CardTitle>
                    <CardDescription className="text-gray-600">
                      Berdasarkan jenis dokumen
                    </CardDescription>
                  </div>
                  <div className="p-2 bg-purple-100 rounded-xl">
                    <TrendingUp className="h-5 w-5 text-purple-600" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.document_types.map((item, index) => {
                    const colors = [
                      { bg: 'bg-purple-500', text: 'text-purple-500', light: 'bg-purple-50' },
                      { bg: 'bg-blue-500', text: 'text-blue-500', light: 'bg-blue-50' },
                      { bg: 'bg-emerald-500', text: 'text-emerald-500', light: 'bg-emerald-50' },
                      { bg: 'bg-amber-500', text: 'text-amber-500', light: 'bg-amber-50' },
                    ];
                    const color = colors[index % colors.length];
                    const percentage = Math.round((item.count / (stats?.total_documents || 1)) * 100);

                    return (
                      <div key={item.type} className="group">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <div className={`w-3 h-3 rounded-full ${color.bg}`}></div>
                            <span className="font-medium text-gray-900">{getDocumentTypeLabel(item.type)}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-500">{percentage}%</span>
                            <Badge className={`${color.light} ${color.text} border-0`}>{item.count}</Badge>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full ${color.bg} transition-all duration-500 group-hover:opacity-80`}
                            data-width={percentage}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold text-gray-900 flex items-center">
                <Zap className="h-5 w-5 mr-2 text-amber-500" />
                Aksi Cepat
              </CardTitle>
              <CardDescription className="text-gray-600">
                Fitur yang sering digunakan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Link href="/documents/create">
                  <Button className="w-full justify-start h-auto p-4 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-white/20 rounded-lg">
                        <FileText className="h-5 w-5 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-white">Buat Dokumen</p>
                        <p className="text-xs text-purple-100">Dokumen baru</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 ml-auto text-white" />
                  </Button>
                </Link>

                <Link href="/verify">
                  <Button variant="outline" className="w-full justify-start h-auto p-4 border-green-200 hover:bg-green-50 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Shield className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Verifikasi QR</p>
                        <p className="text-xs text-gray-500">Scan dokumen</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 ml-auto text-gray-400" />
                  </Button>
                </Link>

                <Link href="/statistics">
                  <Button variant="outline" className="w-full justify-start h-auto p-4 border-blue-200 hover:bg-blue-50 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <BarChart3 className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Statistik</p>
                        <p className="text-xs text-gray-500">Laporan detail</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 ml-auto text-gray-400" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Documents */}
        {stats?.recent_documents && stats.recent_documents.length > 0 && (
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900 flex items-center">
                    <Activity className="h-5 w-5 mr-2 text-indigo-600" />
                    Aktivitas Terbaru
                  </CardTitle>
                  <CardDescription className="text-gray-600">
                    Dokumen yang baru saja dibuat atau diperbarui
                  </CardDescription>
                </div>
                <Button asChild variant="outline" size="sm" className="rounded-xl hover:shadow-sm">
                  <Link href="/documents">
                    <Eye className="h-4 w-4 mr-2" />
                    Lihat Semua
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.recent_documents.slice(0, 4).map((document, index) => (
                  <div key={document.id} className="group relative p-4 bg-gradient-to-r from-gray-50 to-white border border-gray-100 rounded-2xl hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-start space-x-3">
                          <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${(document.status === 'signed' || document.status === 'verified')
                            ? 'bg-green-100'
                            : 'bg-amber-100'
                            }`}>
                            {(document.status === 'signed' || document.status === 'verified')
                              ? <CheckCircle className="h-5 w-5 text-green-600" />
                              : <Clock className="h-5 w-5 text-amber-600" />
                            }
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900 truncate">{document.judul}</h4>
                            <p className="text-sm text-gray-600 mt-1">
                              <span className="font-medium">{document.nama_mahasiswa}</span>
                              <span className="mx-2">•</span>
                              <span>{getDocumentTypeLabel(document.type)}</span>
                            </p>
                            <div className="flex items-center space-x-4 mt-2">
                              <Badge
                                variant={getStatusBadgeVariant(document.status)}
                                className="text-xs rounded-full"
                              >
                                {(document.status === 'signed' || document.status === 'verified') ? '✓ Selesai' : '⏳ Pending'}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                {formatDate(document.created_at)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex-shrink-0 ml-4">
                        <Button asChild variant="ghost" size="sm" className="rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link href={`/documents/${document.id}`}>
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

      </div>
    </AppLayout>
  );
}
