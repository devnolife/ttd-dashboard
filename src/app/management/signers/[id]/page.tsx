"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ManagementLayout } from "@/components/layout/management-layout";
import { managementApi } from "@/lib/api";
import { Signer } from "@/types/api";
import { getRoleLabel, getProdiLabel } from "@/types/constants";
import {
  User,
  Edit,
  Trash2,
  ArrowLeft,
  Key,
  Calendar,
  Building,
  GraduationCap,
  Shield,
  UserCheck,
  UserX,
  RefreshCw
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function SignerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [signer, setSigner] = useState<Signer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const signerId = params.id as string;

  useEffect(() => {
    if (signerId) {
      loadSigner();
    }
  }, [signerId]);

  const loadSigner = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await managementApi.getSigner(signerId);
      if (response.success && response.data) {
        setSigner(response.data);
      } else {
        throw new Error(response.error || 'Failed to load signer');
      }
    } catch (error) {
      console.error('Failed to load signer:', error);
      setError(error instanceof Error ? error.message : 'Failed to load signer');
      toast.error('Gagal memuat data penandatangan');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!signer) return;

    try {
      const response = await managementApi.updateSigner(signer.id.toString(), {
        is_active: !signer.is_active
      });

      if (response.success && response.data) {
        setSigner(response.data);
        toast.success(
          `Penandatangan berhasil ${signer.is_active ? 'dinonaktifkan' : 'diaktifkan'}`
        );
      } else {
        throw new Error(response.error || 'Failed to update signer status');
      }
    } catch (error) {
      console.error('Failed to toggle signer status:', error);
      toast.error('Gagal mengubah status penandatangan');
    }
  };

  const handleDelete = async () => {
    if (!signer) return;

    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      return;
    }

    try {
      const response = await managementApi.deleteSigner(signer.id.toString());
      if (response.success) {
        toast.success('Penandatangan berhasil dihapus');
        router.push('/management/signers');
      } else {
        throw new Error(response.error || 'Failed to delete signer');
      }
    } catch (error) {
      console.error('Failed to delete signer:', error);
      toast.error('Gagal menghapus penandatangan');
    } finally {
      setShowDeleteConfirm(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <ManagementLayout>
        <div className="flex justify-center items-center h-96">
          <LoadingSpinner />
        </div>
      </ManagementLayout>
    );
  }

  if (error || !signer) {
    return (
      <ManagementLayout>
        <div className="text-center py-12">
          <p className="text-red-500 mb-4">{error || 'Penandatangan tidak ditemukan'}</p>
          <Button asChild>
            <Link href="/management/signers">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Daftar
            </Link>
          </Button>
        </div>
      </ManagementLayout>
    );
  }

  return (
    <ManagementLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" asChild>
              <Link href="/management/signers">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Kembali
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Detail Penandatangan</h1>
              <p className="text-muted-foreground">
                Informasi lengkap penandatangan dokumen
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant={signer.is_active ? "outline" : "default"}
              onClick={handleToggleStatus}
            >
              {signer.is_active ? (
                <>
                  <UserX className="w-4 h-4 mr-2" />
                  Nonaktifkan
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4 mr-2" />
                  Aktifkan
                </>
              )}
            </Button>

            <Button asChild>
              <Link href={`/management/signers/${signer.id}/edit`}>
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Link>
            </Button>

            <Button
              variant={showDeleteConfirm ? "destructive" : "outline"}
              onClick={handleDelete}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {showDeleteConfirm ? "Konfirmasi Hapus?" : "Hapus"}
            </Button>

            {showDeleteConfirm && (
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Batal
              </Button>
            )}
          </div>
        </div>

        {showDeleteConfirm && (
          <Card className="border-destructive bg-destructive/5">
            <CardContent className="pt-6">
              <p className="text-sm text-destructive">
                ⚠️ Apakah Anda yakin ingin menghapus penandatangan &quot;{signer.name}&quot;?
                Tindakan ini tidak dapat dibatalkan dan akan mempengaruhi dokumen yang sudah ditandatangani.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="w-5 h-5 mr-2" />
                Informasi Dasar
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Nama Lengkap</label>
                <p className="text-lg font-semibold">{signer.name}</p>
              </div>

              {signer.nip && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">NIP</label>
                  <p className="font-mono">{signer.nip}</p>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-muted-foreground">Status</label>
                <div>
                  <Badge variant={signer.is_active ? "default" : "secondary"}>
                    {signer.is_active ? 'Aktif' : 'Tidak Aktif'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Role & Department */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Jabatan & Departemen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Peran</label>
                <p className="flex items-center">
                  <Shield className="w-4 h-4 mr-2 text-muted-foreground" />
                  {getRoleLabel(signer.role)}
                </p>
              </div>

              {signer.department && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Departemen</label>
                  <p className="flex items-center">
                    <Building className="w-4 h-4 mr-2 text-muted-foreground" />
                    {signer.department}
                  </p>
                </div>
              )}

              {signer.prodi && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Program Studi</label>
                  <p className="flex items-center">
                    <GraduationCap className="w-4 h-4 mr-2 text-muted-foreground" />
                    {getProdiLabel(signer.prodi)}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Security Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Key className="w-5 h-5 mr-2" />
                Informasi Keamanan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Key ID</label>
                <p className="font-mono text-sm bg-muted p-2 rounded break-all">
                  {signer.key_id}
                </p>
              </div>

              {signer.public_key && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Public Key</label>
                  <p className="font-mono text-xs bg-muted p-3 rounded break-all max-h-32 overflow-y-auto">
                    {signer.public_key}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Timestamps */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Riwayat
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Dibuat</label>
                <p>{formatDate(signer.created_at)}</p>
              </div>

              {signer.updated_at && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Terakhir Diubah</label>
                  <p>{formatDate(signer.updated_at)}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </ManagementLayout>
  );
}
