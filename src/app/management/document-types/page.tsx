"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { AppLayout } from "@/components/layout/app-layout";
import { apiClient } from "@/lib/api";
import {
  Plus,
  Settings,
  Trash2,
  Edit3,
  CheckCircle,
  XCircle,
  FileType,
  Users,
  Hash
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/types/constants";

interface DocumentType {
  id: number;
  document_type: string;
  required_signature_count: number;
  required_roles: string[];
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface DocumentTypeForm {
  document_type: string;
  required_signature_count: number;
  required_roles: string[];
  description: string;
  is_active: boolean;
}

const availableRoles = [
  { value: "dosen_pembimbing", label: "Dosen Pembimbing" },
  { value: "ketua_prodi", label: "Ketua Program Studi" },
  { value: "dekan", label: "Dekan" },
  { value: "koordinator", label: "Koordinator" },
  { value: "penguji_1", label: "Penguji 1" },
  { value: "penguji_2", label: "Penguji 2" },
  { value: "sekretaris", label: "Sekretaris" }
];

export default function DocumentTypesPage() {
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingType, setEditingType] = useState<DocumentType | null>(null);
  const [formData, setFormData] = useState<DocumentTypeForm>({
    document_type: "",
    required_signature_count: 1,
    required_roles: [],
    description: "",
    is_active: true
  });

  useEffect(() => {
    loadDocumentTypes();
  }, []);

  const loadDocumentTypes = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getDocumentTypes();
      if (response.success && response.data) {
        setDocumentTypes(response.data);
      } else {
        throw new Error(response.error || 'Failed to load document types');
      }
    } catch (error) {
      console.error('Failed to load document types:', error);
      toast.error('Gagal memuat jenis dokumen');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      document_type: "",
      required_signature_count: 1,
      required_roles: [],
      description: "",
      is_active: true
    });
    setEditingType(null);
    setShowForm(false);
  };

  const handleEdit = (docType: DocumentType) => {
    setFormData({
      document_type: docType.document_type,
      required_signature_count: docType.required_signature_count,
      required_roles: docType.required_roles,
      description: docType.description || "",
      is_active: docType.is_active
    });
    setEditingType(docType);
    setShowForm(true);
  };

  const handleRoleToggle = (roleValue: string) => {
    setFormData(prev => ({
      ...prev,
      required_roles: prev.required_roles.includes(roleValue)
        ? prev.required_roles.filter(r => r !== roleValue)
        : [...prev.required_roles, roleValue]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.document_type.trim()) {
      toast.error('Nama jenis dokumen harus diisi');
      return;
    }

    if (formData.required_roles.length === 0) {
      toast.error('Minimal pilih satu role yang required');
      return;
    }

    if (formData.required_signature_count > formData.required_roles.length) {
      toast.error('Jumlah signature required tidak boleh lebih dari jumlah roles');
      return;
    }

    try {
      setSaving(true);

      if (editingType) {
        // Update existing
        const response = await apiClient.updateDocumentType(editingType.document_type, {
          required_signature_count: formData.required_signature_count,
          required_roles: formData.required_roles,
          description: formData.description || null,
          is_active: formData.is_active
        });

        if (response.success) {
          toast.success('Jenis dokumen berhasil diupdate');
        } else {
          throw new Error(response.error || 'Failed to update document type');
        }
      } else {
        // Create new
        const response = await apiClient.createDocumentType(formData);

        if (response.success) {
          toast.success('Jenis dokumen berhasil dibuat');
        } else {
          throw new Error(response.error || 'Failed to create document type');
        }
      }

      resetForm();
      loadDocumentTypes();
    } catch (error) {
      console.error('Failed to save document type:', error);
      toast.error('Gagal menyimpan jenis dokumen');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (docType: DocumentType) => {
    if (!confirm(`Hapus jenis dokumen "${docType.document_type}"?`)) {
      return;
    }

    try {
      const response = await apiClient.deleteDocumentType(docType.document_type);

      if (response.success) {
        toast.success('Jenis dokumen berhasil dihapus');
        loadDocumentTypes();
      } else {
        throw new Error(response.error || 'Failed to delete document type');
      }
    } catch (error) {
      console.error('Failed to delete document type:', error);
      toast.error('Gagal menghapus jenis dokumen');
    }
  };

  const getRoleLabel = (roleValue: string) => {
    return availableRoles.find(r => r.value === roleValue)?.label || roleValue;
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

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Manajemen Jenis Dokumen</h1>
            <p className="text-gray-500 dark:text-gray-400">
              Kelola jenis dokumen dan konfigurasi signature requirements
            </p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Plus className="h-4 w-4 mr-2" />
            Tambah Jenis Dokumen
          </Button>
        </div>

        {/* Form */}
        {showForm && (
          <Card className="bg-gradient-to-br from-purple-50 to-blue-100 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-900">
                <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                  <FileType className="h-4 w-4 text-white" />
                </div>
                {editingType ? 'Edit Jenis Dokumen' : 'Tambah Jenis Dokumen Baru'}
              </CardTitle>
              <CardDescription className="text-purple-700">
                {editingType ? 'Update konfigurasi jenis dokumen' : 'Buat jenis dokumen baru dengan signature requirements'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="document_type">Nama Jenis Dokumen *</Label>
                    <Input
                      id="document_type"
                      value={formData.document_type}
                      onChange={(e) => setFormData(prev => ({ ...prev, document_type: e.target.value }))}
                      placeholder="Contoh: kkp, proposal, skripsi"
                      disabled={!!editingType} // Can't edit type name
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="required_signature_count">Jumlah Signature Required *</Label>
                    <Input
                      id="required_signature_count"
                      type="number"
                      min="1"
                      value={formData.required_signature_count}
                      onChange={(e) => setFormData(prev => ({ ...prev, required_signature_count: parseInt(e.target.value) || 1 }))}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Required Roles *</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {availableRoles.map((role) => (
                      <div key={role.value} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={role.value}
                          checked={formData.required_roles.includes(role.value)}
                          onChange={() => handleRoleToggle(role.value)}
                          className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                          aria-label={`Role ${role.label} required`}
                        />
                        <Label htmlFor={role.value} className="text-sm cursor-pointer">
                          {role.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">
                    Pilih roles yang wajib menandatangani dokumen jenis ini
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Deskripsi</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Deskripsi jenis dokumen (opsional)"
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    aria-label="Status aktif jenis dokumen"
                  />
                  <Label htmlFor="is_active" className="cursor-pointer">
                    Aktif
                  </Label>
                </div>

                <div className="flex items-center space-x-3">
                  <Button
                    type="submit"
                    disabled={saving}
                    className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white"
                  >
                    {saving ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Menyimpan...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {editingType ? 'Update' : 'Simpan'}
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                    disabled={saving}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Batal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Document Types List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Jenis Dokumen Tersedia
            </CardTitle>
            <CardDescription>
              Daftar jenis dokumen yang telah dikonfigurasi dalam sistem
            </CardDescription>
          </CardHeader>
          <CardContent>
            {documentTypes.length === 0 ? (
              <div className="text-center py-8">
                <FileType className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Belum ada jenis dokumen yang dikonfigurasi</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {documentTypes.map((docType) => (
                  <div key={docType.id} className="flex items-center justify-between p-6 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {docType.document_type.toUpperCase()}
                        </h4>
                        <Badge variant={docType.is_active ? "default" : "secondary"}>
                          {docType.is_active ? (
                            <><CheckCircle className="h-3 w-3 mr-1" />Aktif</>
                          ) : (
                            <><XCircle className="h-3 w-3 mr-1" />Nonaktif</>
                          )}
                        </Badge>
                      </div>

                      {docType.description && (
                        <p className="text-gray-600 dark:text-gray-300 mb-3">
                          {docType.description}
                        </p>
                      )}

                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Hash className="h-4 w-4" />
                          <span>{docType.required_signature_count} signature required</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Users className="h-4 w-4" />
                          <span>{docType.required_roles.length} roles</span>
                        </div>
                        <span>Dibuat: {formatDate(docType.created_at)}</span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {docType.required_roles.map((role) => (
                          <Badge key={role} variant="outline" className="text-xs">
                            {getRoleLabel(role)}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(docType)}
                        className="hover:bg-blue-50"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(docType)}
                        className="hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
