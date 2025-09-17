"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ManagementLayout } from "@/components/layout/management-layout";
import { managementApi } from "@/lib/api";
import { Signer, UpdateSignerRequest } from "@/types/api";
import { ROLES, PRODIS } from "@/types/constants";
import {
  ArrowLeft,
  Save,
  RefreshCw,
  User,
  Shield,
  GraduationCap,
  Building
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function EditSignerPage() {
  const params = useParams();
  const router = useRouter();
  const [signer, setSigner] = useState<Signer | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    nip: '',
    role: '',
    department: '',
    prodi: '',
    is_active: true,
    regenerate_keys: false
  });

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
        setFormData({
          name: response.data.name,
          nip: response.data.nip || '',
          role: response.data.role,
          department: response.data.department || '',
          prodi: response.data.prodi,
          is_active: response.data.is_active,
          regenerate_keys: false
        });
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

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.role || !formData.prodi) {
      toast.error('Nama, peran, dan program studi harus diisi');
      return;
    }

    try {
      setSaving(true);

      const updateData: UpdateSignerRequest = {
        name: formData.name.trim(),
        is_active: formData.is_active
      };

      // Only include fields that have changed
      if (formData.nip !== signer?.nip) {
        updateData.nip = formData.nip.trim() || undefined;
      }
      if (formData.role !== signer?.role) {
        updateData.role = formData.role;
      }
      if (formData.department !== signer?.department) {
        updateData.department = formData.department.trim() || undefined;
      }
      if (formData.prodi !== signer?.prodi) {
        updateData.prodi = formData.prodi;
      }
      if (formData.regenerate_keys) {
        updateData.regenerate_keys = true;
      }

      const response = await managementApi.updateSigner(signerId, updateData);

      if (response.success) {
        toast.success('Penandatangan berhasil diperbarui');
        router.push(`/management/signers/${signerId}`);
      } else {
        throw new Error(response.error || 'Failed to update signer');
      }
    } catch (error) {
      console.error('Failed to update signer:', error);
      toast.error('Gagal memperbarui penandatangan');
    } finally {
      setSaving(false);
    }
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
              <Link href={`/management/signers/${signerId}`}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Kembali
              </Link>
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Edit Penandatangan</h1>
              <p className="text-muted-foreground">
                Perbarui informasi penandatangan dokumen
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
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
                  <Label htmlFor="name">Nama Lengkap *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="nip">NIP</Label>
                  <Input
                    id="nip"
                    value={formData.nip}
                    onChange={(e) => handleInputChange('nip', e.target.value)}
                    placeholder="Masukkan NIP (opsional)"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => handleInputChange('is_active', checked as boolean)}
                  />
                  <Label htmlFor="is_active">Aktif</Label>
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
                  <Label htmlFor="role">Peran *</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value) => handleInputChange('role', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih peran" />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map(role => (
                        <SelectItem key={role.value} value={role.value}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="department">Departemen</Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => handleInputChange('department', e.target.value)}
                    placeholder="Masukkan departemen (opsional)"
                  />
                </div>

                <div>
                  <Label htmlFor="prodi">Program Studi *</Label>
                  <Select
                    value={formData.prodi}
                    onValueChange={(value) => handleInputChange('prodi', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih program studi" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODIS.map(prodi => (
                        <SelectItem key={prodi.value} value={prodi.value}>
                          {prodi.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Security Options */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <RefreshCw className="w-5 h-5 mr-2" />
                  Opsi Keamanan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="regenerate_keys"
                    checked={formData.regenerate_keys}
                    onCheckedChange={(checked) => handleInputChange('regenerate_keys', checked as boolean)}
                  />
                  <Label htmlFor="regenerate_keys" className="text-sm">
                    Regenerasi key pair EdDSA
                  </Label>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  ⚠️ Regenerasi key akan membuat key lama tidak valid dan dapat mempengaruhi verifikasi dokumen yang sudah ditandatangani.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-2 mt-6">
            <Button type="button" variant="outline" asChild>
              <Link href={`/management/signers/${signerId}`}>
                Batal
              </Link>
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Simpan Perubahan
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </ManagementLayout>
  );
}
