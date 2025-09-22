"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { AppLayout } from "@/components/layout/app-layout";
import { apiClient } from "@/lib/api";
import {
  Upload,
  FileText,
  Trash2,
  Download,
  FolderOpen,
  Plus
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/types/constants";

interface Template {
  type: string;
  prodi: string;
  filename: string;
  size: number;
  modified: string;
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadType, setUploadType] = useState("");
  const [uploadProdi, setUploadProdi] = useState("");

  const prodiOptions = [
    { value: "informatika", label: "Teknik Informatika" },
    { value: "elektro", label: "Teknik Elektro" },
    { value: "arsitektur", label: "Arsitektur" },
    { value: "pengairan", label: "Teknik Pengairan" },
    { value: "pwk", label: "Perencanaan Wilayah dan Kota" }
  ];

  const [typeOptions, setTypeOptions] = useState([
    { value: "kkp", label: "Kerja Praktek (KKP)" },
    { value: "proposal", label: "Proposal Tugas Akhir" },
    { value: "skripsi", label: "Skripsi/Tugas Akhir" },
    { value: "seminar", label: "Seminar Hasil" }
  ]);

  useEffect(() => {
    loadTemplates();
    loadDocumentTypes();
  }, []);

  const loadDocumentTypes = async () => {
    try {
      const response = await apiClient.getDocumentTypes(true);
      if (response.success && response.data) {
        const options = response.data.map(docType => ({
          value: docType.document_type,
          label: docType.description || docType.document_type.toUpperCase()
        }));
        setTypeOptions(options);
      }
    } catch (error) {
      console.error('Failed to load document types:', error);
      // Keep default options if API fails
    }
  };

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getTemplates();
      if (response.success && response.data) {
        setTemplates(response.data);
      } else {
        throw new Error(response.error || 'Failed to load templates');
      }
    } catch (error) {
      console.error('Failed to load templates:', error);
      toast.error('Gagal memuat template');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        toast.error('Hanya file .docx yang diperbolehkan');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !uploadType || !uploadProdi) {
      toast.error('Semua field harus diisi');
      return;
    }

    try {
      setUploading(true);
      const response = await apiClient.uploadTemplate(uploadType, uploadProdi, selectedFile, {});

      if (response.success) {
        toast.success('Template berhasil diupload');
        setSelectedFile(null);
        setUploadType("");
        setUploadProdi("");
        // Reset file input
        const fileInput = document.getElementById('template-file') as HTMLInputElement;
        if (fileInput) fileInput.value = '';

        // Reload templates
        loadTemplates();
      } else {
        throw new Error(response.error || 'Failed to upload template');
      }
    } catch (error) {
      console.error('Failed to upload template:', error);
      toast.error('Gagal mengupload template');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (type: string, prodi: string) => {
    if (!confirm(`Hapus template ${type} untuk ${prodi}?`)) {
      return;
    }

    try {
      const response = await apiClient.deleteTemplate(type, prodi);

      if (response.success) {
        toast.success('Template berhasil dihapus');
        loadTemplates();
      } else {
        throw new Error(response.error || 'Failed to delete template');
      }
    } catch (error) {
      console.error('Failed to delete template:', error);
      toast.error('Gagal menghapus template');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getProdiLabel = (prodi: string) => {
    return prodiOptions.find(p => p.value === prodi)?.label || prodi;
  };

  const getTypeLabel = (type: string) => {
    return typeOptions.find(t => t.value === type)?.label || type.toUpperCase();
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
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Template Management</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Kelola template dokumen untuk setiap program studi
          </p>
        </div>

        {/* Upload Form */}
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <Upload className="h-4 w-4 text-white" />
              </div>
              Upload Template Baru
            </CardTitle>
            <CardDescription className="text-blue-700">
              Upload template dokumen (.docx) untuk program studi tertentu
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="upload-type">Jenis Dokumen</Label>
                <Select value={uploadType} onValueChange={setUploadType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis dokumen" />
                  </SelectTrigger>
                  <SelectContent>
                    {typeOptions.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="upload-prodi">Program Studi</Label>
                <Select value={uploadProdi} onValueChange={setUploadProdi}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih program studi" />
                  </SelectTrigger>
                  <SelectContent>
                    {prodiOptions.map((prodi) => (
                      <SelectItem key={prodi.value} value={prodi.value}>
                        {prodi.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="template-file">File Template (.docx)</Label>
              <Input
                id="template-file"
                type="file"
                accept=".docx"
                onChange={handleFileSelect}
                className="cursor-pointer"
              />
              {selectedFile && (
                <p className="text-sm text-gray-500">
                  File dipilih: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </p>
              )}
            </div>

            <Button
              onClick={handleUpload}
              disabled={!selectedFile || !uploadType || !uploadProdi || uploading}
              className="w-full md:w-auto bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {uploading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Mengupload...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Upload Template
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Templates List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5" />
              Template Tersedia
            </CardTitle>
            <CardDescription>
              Daftar template yang telah diupload untuk setiap program studi
            </CardDescription>
          </CardHeader>
          <CardContent>
            {templates.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Belum ada template yang diupload</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {templates.map((template, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">{getTypeLabel(template.type)}</h4>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Badge variant="outline">{getProdiLabel(template.prodi)}</Badge>
                          <span>•</span>
                          <span>{formatFileSize(template.size)}</span>
                          <span>•</span>
                          <span>{formatDate(template.modified)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(template.type, template.prodi)}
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
