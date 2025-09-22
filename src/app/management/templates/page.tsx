"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { AppLayout } from "@/components/layout/app-layout";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { apiClient } from "@/lib/api";
import {
  Upload,
  FileText,
  Users,
  Settings,
  Trash2,
  Download,
  Plus,
  Check,
  AlertCircle,
  X
} from "lucide-react";
import { toast } from "sonner";

// Types
interface Template {
  id: string;
  type: string;
  prodi: string;
  filename: string;
  path: string;
  size: number;
  created_at: string;
  signature_config?: SignatureConfig;
}

interface SignatureConfig {
  required_signature_count: number;
  required_roles: string[];
  signers: Signer[];
}

interface Signer {
  id: string;
  name: string;
  nip: string;
  role: string;
  department: string;
  prodi: string;
  is_active: boolean;
}

const documentTypes = [
  { value: 'kkp', label: 'Kerja Praktik (KKP)' },
  { value: 'proposal', label: 'Proposal Skripsi' },
  { value: 'skripsi', label: 'Skripsi' },
  { value: 'tesis', label: 'Tesis' },
  { value: 'disertasi', label: 'Disertasi' }
];

const prodiOptions = [
  { value: 'informatika', label: 'Teknik Informatika' },
  { value: 'elektro', label: 'Teknik Elektro' },
  { value: 'sipil', label: 'Teknik Sipil' },
  { value: 'mesin', label: 'Teknik Mesin' },
  { value: 'arsitektur', label: 'Arsitektur' }
];

const availableRoles = [
  { value: 'pembimbing', label: 'Pembimbing' },
  { value: 'penguji', label: 'Penguji' },
  { value: 'koordinator', label: 'Koordinator' },
  { value: 'kaprodi', label: 'Kepala Program Studi' },
  { value: 'dekan', label: 'Dekan' }
];

export default function TemplateManagementPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [signers, setSigners] = useState<Signer[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);

  // Form states
  const [selectedType, setSelectedType] = useState('');
  const [selectedProdi, setSelectedProdi] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [requiredSignatureCount, setRequiredSignatureCount] = useState(2);
  const [requiredRoles, setRequiredRoles] = useState<string[]>([]);
  const [selectedSigners, setSelectedSigners] = useState<string[]>([]);
  const [description, setDescription] = useState('');

  useEffect(() => {
    loadTemplates();
    loadSigners();
  }, []);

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
      console.warn('Backend not available for templates, using mock data');
      // Fallback to mock data
      const mockTemplates: Template[] = [
        {
          id: '1',
          type: 'kkp',
          prodi: 'informatika',
          filename: 'template_kkp_informatika.docx',
          path: '/templates/informatika/kkp.docx',
          size: 25600,
          created_at: new Date().toISOString(),
          signature_config: {
            required_signature_count: 2,
            required_roles: ['pembimbing', 'penguji'],
            signers: []
          }
        },
        {
          id: '2',
          type: 'proposal',
          prodi: 'elektro',
          filename: 'template_proposal_elektro.docx',
          path: '/templates/elektro/proposal.docx',
          size: 31200,
          created_at: new Date(Date.now() - 86400000).toISOString(),
          signature_config: {
            required_signature_count: 3,
            required_roles: ['pembimbing', 'penguji', 'kaprodi'],
            signers: []
          }
        }
      ];
      setTemplates(mockTemplates);
    } finally {
      setLoading(false);
    }
  };

  const loadSigners = async () => {
    try {
      const response = await apiClient.getSigners();
      if (response.success && response.data) {
        setSigners(response.data);
      } else {
        throw new Error(response.error || 'Failed to load signers');
      }
    } catch (error) {
      console.warn('Backend not available for signers, using mock data');
      // Fallback to mock data
      const mockSigners: Signer[] = [
        {
          id: '1',
          name: 'Dr. Ahmad Rizki, M.Kom',
          nip: '198501012010011001',
          role: 'pembimbing',
          department: 'Teknik Informatika',
          prodi: 'informatika',
          is_active: true
        },
        {
          id: '2',
          name: 'Prof. Sari Dewi, Ph.D',
          nip: '197803052005012002',
          role: 'penguji',
          department: 'Teknik Informatika',
          prodi: 'informatika',
          is_active: true
        },
        {
          id: '3',
          name: 'Dr. Eng. Budi Santoso, M.T',
          nip: '196912121995031003',
          role: 'kaprodi',
          department: 'Teknik Elektro',
          prodi: 'elektro',
          is_active: true
        },
        {
          id: '4',
          name: 'Prof. Dr. Lisa Permata, M.Sc',
          nip: '196512101990012001',
          role: 'pembimbing',
          department: 'Teknik Sipil',
          prodi: 'sipil',
          is_active: true
        },
        {
          id: '5',
          name: 'Dr. Andi Kurniawan, M.T',
          nip: '197801151995031002',
          role: 'penguji',
          department: 'Arsitektur',
          prodi: 'arsitektur',
          is_active: true
        }
      ];
      setSigners(mockSigners);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        toast.error('Hanya file .docx yang diperbolehkan');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Ukuran file maksimal 10MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleRoleChange = (role: string, checked: boolean) => {
    if (checked) {
      setRequiredRoles([...requiredRoles, role]);
    } else {
      setRequiredRoles(requiredRoles.filter(r => r !== role));
    }
  };

  const handleSignerChange = (signerId: string, checked: boolean) => {
    if (checked) {
      setSelectedSigners([...selectedSigners, signerId]);
    } else {
      setSelectedSigners(selectedSigners.filter(s => s !== signerId));
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedType || !selectedProdi) {
      toast.error('Lengkapi semua field yang wajib diisi');
      return;
    }

    if (requiredRoles.length === 0) {
      toast.error('Pilih minimal satu role yang wajib tanda tangan');
      return;
    }

    if (selectedSigners.length === 0) {
      toast.error('Pilih minimal satu penandatangan');
      return;
    }

    try {
      setUploading(true);

      // Create configuration object
      const config = {
        description,
        required_signature_count: requiredSignatureCount,
        required_roles: requiredRoles,
        selected_signers: selectedSigners
      };

      const response = await apiClient.uploadTemplate(selectedType, selectedProdi, selectedFile, config);

      if (response.success) {
        toast.success('Template berhasil diupload!');

        // Reset form
        setSelectedFile(null);
        setSelectedType('');
        setSelectedProdi('');
        setRequiredSignatureCount(2);
        setRequiredRoles([]);
        setSelectedSigners([]);
        setDescription('');
        setShowUploadForm(false);

        // Reload templates
        loadTemplates();
      } else {
        throw new Error(response.error || 'Upload failed');
      }

    } catch (error) {
      console.warn('Backend upload failed, using mock success');
      // Mock success for demo
      toast.success('Template berhasil diupload! (Mock mode)');

      // Reset form
      setSelectedFile(null);
      setSelectedType('');
      setSelectedProdi('');
      setRequiredSignatureCount(2);
      setRequiredRoles([]);
      setSelectedSigners([]);
      setDescription('');
      setShowUploadForm(false);

      // Add mock template to list
      const mockTemplate: Template = {
        id: `mock_${Date.now()}`,
        type: selectedType,
        prodi: selectedProdi,
        filename: selectedFile?.name || 'template.docx',
        path: `/templates/${selectedProdi}/${selectedType}.docx`,
        size: selectedFile?.size || 0,
        created_at: new Date().toISOString(),
        signature_config: {
          required_signature_count: requiredSignatureCount,
          required_roles: requiredRoles,
          signers: signers.filter(s => selectedSigners.includes(s.id))
        }
      };
      setTemplates(prev => [mockTemplate, ...prev]);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    if (!confirm('Yakin ingin menghapus template ini?')) return;

    try {
      const template = templates.find(t => t.id === templateId);
      if (!template) return;

      const response = await apiClient.deleteTemplate(template.type, template.prodi);

      if (response.success) {
        setTemplates(templates.filter(t => t.id !== templateId));
        toast.success('Template berhasil dihapus');
      } else {
        throw new Error(response.error || 'Delete failed');
      }
    } catch (error) {
      console.warn('Backend delete failed, using mock success');
      // Mock delete success
      setTemplates(templates.filter(t => t.id !== templateId));
      toast.success('Template berhasil dihapus (Mock mode)');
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
    return documentTypes.find(t => t.value === type)?.label || type;
  };

  const getRoleLabel = (role: string) => {
    return availableRoles.find(r => r.value === role)?.label || role;
  };

  const filteredSigners = signers.filter(signer =>
    selectedProdi ? signer.prodi === selectedProdi : true
  );

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <LoadingSpinner size="lg" />
            <p className="text-gray-500 mt-4">Memuat template...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manajemen Template</h1>
            <p className="text-gray-500">Kelola template dokumen untuk setiap prodi</p>
          </div>
          <Button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
          >
            <Plus className="h-4 w-4 mr-2" />
            Upload Template Baru
          </Button>
        </div>

        {/* Upload Form */}
        {showUploadForm && (
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Upload className="h-5 w-5 mr-2 text-purple-600" />
                Upload Template Dokumen
              </CardTitle>
              <CardDescription>
                Upload template dokumen dan konfigurasi tanda tangan
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Info */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Jenis Dokumen *</Label>
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih jenis dokumen" />
                    </SelectTrigger>
                    <SelectContent>
                      {documentTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Program Studi *</Label>
                  <Select value={selectedProdi} onValueChange={setSelectedProdi}>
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

              {/* File Upload */}
              <div className="space-y-2">
                <Label>File Template *</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      Klik untuk upload atau drag & drop file template
                    </p>
                    <p className="text-xs text-gray-500">
                      Format: .docx, Maksimal: 10MB
                    </p>
                    <Input
                      type="file"
                      accept=".docx"
                      onChange={handleFileChange}
                      className="hidden"
                      id="template-upload"
                    />
                    <Label htmlFor="template-upload" className="cursor-pointer">
                      <Button variant="outline" type="button" className="rounded-xl">
                        Pilih File
                      </Button>
                    </Label>
                  </div>
                  {selectedFile && (
                    <div className="mt-4 p-3 bg-green-50 rounded-lg flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-green-700">{selectedFile.name}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedFile(null)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Signature Configuration */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center">
                  <Settings className="h-5 w-5 mr-2 text-purple-600" />
                  Konfigurasi Tanda Tangan
                </h3>

                <div className="space-y-2">
                  <Label>Jumlah Tanda Tangan yang Diperlukan</Label>
                  <Input
                    type="number"
                    min="1"
                    max="10"
                    value={requiredSignatureCount}
                    onChange={(e) => setRequiredSignatureCount(parseInt(e.target.value) || 1)}
                    className="w-32"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Role yang Wajib Tanda Tangan *</Label>
                  <div className="grid gap-2 md:grid-cols-3">
                    {availableRoles.map((role) => (
                      <label key={role.value} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={requiredRoles.includes(role.value)}
                          onChange={(e) => handleRoleChange(role.value, e.target.checked)}
                          className="rounded"
                        />
                        <span className="text-sm">{role.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {selectedProdi && (
                  <div className="space-y-2">
                    <Label>Penandatangan untuk {getProdiLabel(selectedProdi)} *</Label>
                    <div className="max-h-60 overflow-y-auto space-y-2 border border-gray-200 rounded-lg p-4">
                      {filteredSigners.length > 0 ? (
                        filteredSigners.map((signer) => (
                          <label key={signer.id} className="flex items-start space-x-3 cursor-pointer p-2 hover:bg-gray-50 rounded-lg">
                            <input
                              type="checkbox"
                              checked={selectedSigners.includes(signer.id)}
                              onChange={(e) => handleSignerChange(signer.id, e.target.checked)}
                              className="mt-1 rounded"
                            />
                            <div className="flex-1">
                              <div className="font-medium text-sm">{signer.name}</div>
                              <div className="text-xs text-gray-500">
                                {signer.nip} • {getRoleLabel(signer.role)}
                              </div>
                              <Badge
                                variant={signer.is_active ? "default" : "secondary"}
                                className="text-xs mt-1"
                              >
                                {signer.is_active ? "Aktif" : "Nonaktif"}
                              </Badge>
                            </div>
                          </label>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 text-center py-4">
                          Tidak ada penandatangan untuk prodi ini.
                          <br />
                          <Button variant="link" size="sm" className="p-0 h-auto text-purple-600">
                            Tambah penandatangan baru
                          </Button>
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label>Deskripsi</Label>
                <Textarea
                  placeholder="Deskripsi template (opsional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={handleUpload}
                  disabled={uploading || !selectedFile || !selectedType || !selectedProdi}
                  className="rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                >
                  {uploading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Mengupload...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Template
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowUploadForm(false)}
                  className="rounded-xl"
                >
                  Batal
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Templates List */}
        <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center">
                <FileText className="h-5 w-5 mr-2 text-purple-600" />
                Template Dokumen
              </span>
              <Badge variant="outline" className="rounded-full">
                {templates.length} template
              </Badge>
            </CardTitle>
            <CardDescription>
              Daftar template dokumen yang sudah diupload
            </CardDescription>
          </CardHeader>
          <CardContent>
            {templates.length > 0 ? (
              <div className="space-y-4">
                {templates.map((template) => (
                  <div key={template.id} className="p-4 border border-gray-200 rounded-xl hover:shadow-md transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <FileText className="h-5 w-5 text-purple-600" />
                          <div>
                            <h4 className="font-semibold text-gray-900">{template.filename}</h4>
                            <p className="text-sm text-gray-500">
                              {getTypeLabel(template.type)} • {getProdiLabel(template.prodi)}
                            </p>
                          </div>
                        </div>

                        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3 text-sm">
                          <div>
                            <span className="text-gray-500">Ukuran: </span>
                            <span className="font-medium">{formatFileSize(template.size)}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Tanda Tangan: </span>
                            <span className="font-medium">{template.signature_config?.required_signature_count || 0} orang</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Dibuat: </span>
                            <span className="font-medium">
                              {new Date(template.created_at).toLocaleDateString('id-ID')}
                            </span>
                          </div>
                        </div>

                        {template.signature_config && (
                          <div className="mt-3">
                            <p className="text-sm text-gray-500 mb-2">Role yang diperlukan:</p>
                            <div className="flex flex-wrap gap-1">
                              {template.signature_config.required_roles.map((role) => (
                                <Badge key={role} variant="outline" className="text-xs">
                                  {getRoleLabel(role)}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" className="rounded-xl">
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteTemplate(template.id)}
                          className="rounded-xl text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Belum ada template
                </h3>
                <p className="text-gray-500 mb-4">
                  Upload template pertama untuk mulai menggunakan sistem
                </p>
                <Button
                  onClick={() => setShowUploadForm(true)}
                  className="rounded-xl bg-gradient-to-r from-purple-500 to-blue-500"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Upload Template
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
