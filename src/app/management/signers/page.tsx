"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ManagementLayout } from "@/components/layout/management-layout";
import { managementApi } from "@/lib/api";
import { Signer } from "@/types/api";
import { getRoleLabel, getProdiLabel } from "@/types/constants";
import {
  Users,
  Plus,
  Search,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  RefreshCw,
  Eye
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function SignersManagementPage() {
  const [signers, setSigners] = useState<Signer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadSigners();
  }, []);

  const loadSigners = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await managementApi.listSigners();
      if (response.success && response.data) {
        setSigners(response.data);
      } else {
        throw new Error(response.error || 'Failed to load signers');
      }
    } catch (error) {
      console.error('Failed to load signers:', error);
      setError(error instanceof Error ? error.message : 'Failed to load signers');
      toast.error('Gagal memuat data penandatangan');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSigner = async (signerId: string, signerName: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus penandatangan "${signerName}"?`)) {
      return;
    }

    try {
      const response = await managementApi.deleteSigner(signerId);
      if (response.success) {
        toast.success('Penandatangan berhasil dihapus');
        loadSigners();
      } else {
        throw new Error(response.error || 'Failed to delete signer');
      }
    } catch (error) {
      console.error('Failed to delete signer:', error);
      toast.error('Gagal menghapus penandatangan');
    }
  };

  const handleToggleStatus = async (signer: Signer) => {
    try {
      const response = await managementApi.updateSigner(signer.id, {
        is_active: !signer.is_active
      });
      if (response.success) {
        toast.success(`Penandatangan ${!signer.is_active ? 'diaktifkan' : 'dinonaktifkan'}`);
        loadSigners();
      } else {
        throw new Error(response.error || 'Failed to update signer status');
      }
    } catch (error) {
      console.error('Failed to update signer status:', error);
      toast.error('Gagal mengubah status penandatangan');
    }
  };

  const filteredSigners = signers.filter(signer =>
    signer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    signer.nip.includes(searchQuery) ||
    getRoleLabel(signer.role).toLowerCase().includes(searchQuery.toLowerCase()) ||
    getProdiLabel(signer.prodi).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeSigners = signers.filter(s => s.is_active).length;
  const inactiveSigners = signers.filter(s => !s.is_active).length;

  return (
    <ManagementLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Penandatangan</h2>
            <p className="text-gray-500 dark:text-gray-400">
              Kelola data penandatangan dokumen
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={loadSigners} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button asChild>
              <Link href="/management/signers/create">
                <Plus className="h-4 w-4 mr-2" />
                Tambah Penandatangan
              </Link>
            </Button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Penandatangan</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{signers.length}</div>
              <p className="text-xs text-muted-foreground">
                Semua penandatangan terdaftar
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aktif</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{activeSigners}</div>
              <p className="text-xs text-muted-foreground">
                Siap menandatangani dokumen
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tidak Aktif</CardTitle>
              <UserX className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{inactiveSigners}</div>
              <p className="text-xs text-muted-foreground">
                Tidak dapat menandatangani
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Cari Penandatangan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari berdasarkan nama, NIP, role, atau program studi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Signers List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Daftar Penandatangan</span>
              <Badge variant="outline">
                {filteredSigners.length} penandatangan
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
                    Gagal memuat penandatangan
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 mt-2">{error}</p>
                </div>
                <Button onClick={loadSigners}>Coba Lagi</Button>
              </div>
            ) : filteredSigners.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 space-y-4">
                <Users className="h-12 w-12 text-gray-400" />
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {searchQuery ? 'Tidak ada penandatangan yang ditemukan' : 'Belum ada penandatangan'}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    {searchQuery ? 'Coba ubah kata kunci pencarian Anda' : 'Tambahkan penandatangan pertama untuk memulai'}
                  </p>
                </div>
                {!searchQuery && (
                  <Button asChild>
                    <Link href="/management/signers/create">
                      <Plus className="h-4 w-4 mr-2" />
                      Tambah Penandatangan
                    </Link>
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSigners.map((signer) => (
                  <div key={signer.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h4 className="font-medium">{signer.name}</h4>
                        <Badge variant={signer.is_active ? "default" : "secondary"}>
                          {signer.is_active ? 'Aktif' : 'Tidak Aktif'}
                        </Badge>
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        <span className="font-medium">NIP:</span> {signer.nip}
                        <span className="mx-2">•</span>
                        <span className="font-medium">Role:</span> {getRoleLabel(signer.role)}
                        <span className="mx-2">•</span>
                        <span className="font-medium">Prodi:</span> {getProdiLabel(signer.prodi)}
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        <span className="font-medium">Departemen:</span> {signer.department}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        Dibuat: {new Date(signer.created_at).toLocaleDateString('id-ID')}
                        {signer.updated_at !== signer.created_at && (
                          <>
                            <span className="mx-2">•</span>
                            Diperbarui: {new Date(signer.updated_at).toLocaleDateString('id-ID')}
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={() => handleToggleStatus(signer)}
                        variant="outline"
                        size="sm"
                      >
                        {signer.is_active ? (
                          <>
                            <UserX className="h-4 w-4 mr-2" />
                            Nonaktifkan
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-4 w-4 mr-2" />
                            Aktifkan
                          </>
                        )}
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/management/signers/${signer.id}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          Detail
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/management/signers/${signer.id}/edit`}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Link>
                      </Button>
                      <Button
                        onClick={() => handleDeleteSigner(signer.id, signer.name)}
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Hapus
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  );
}
