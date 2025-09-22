"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { AppLayout } from "@/components/layout/app-layout";
import { apiClient, managementApi } from "@/lib/api";
import { DocumentConfig, CreateDocumentRequest } from "@/types/api";
import {
  PRODI_OPTIONS,
  getProdiLabel
} from "@/types/constants";
import { ArrowLeft, FileText, Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

// Helper function untuk mendapatkan label yang user-friendly
const getFieldLabel = (fieldName: string) => {
  const fieldLabels: Record<string, string> = {
    'kepada': 'Kepada',
    'tempat_tujuan': 'Tempat Tujuan',
    'nama_prodi': 'Nama Program Studi',
    'nama_ttd': 'Nama Penandatangan',
    'tanggal_hijriyah': 'Tanggal Hijriyah',
    'tanggal_masehi': 'Tanggal Masehi',
    'tableData': 'Data Mahasiswa',
  };

  return fieldLabels[fieldName] || fieldName.replace('_', ' ').toUpperCase();
};

const createDocumentSchema = z.object({
  nama_mahasiswa: z.string().optional(),
  nim: z.string().optional(),
  judul: z.string().optional(),
  type: z.string().min(1, "Jenis dokumen wajib dipilih"),
  prodi: z.string().min(1, "Program studi wajib dipilih"),
});

type CreateDocumentFormData = z.infer<typeof createDocumentSchema>;

export default function CreateDocumentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [documentConfigs, setDocumentConfigs] = useState<DocumentConfig[]>([]);
  const [selectedConfig, setSelectedConfig] = useState<DocumentConfig | null>(null);
  const [dynamicFields, setDynamicFields] = useState<Record<string, any>>({});
  const [documentTypes, setDocumentTypes] = useState<Array<{ document_type: string; description: string; }>>([]);

  const form = useForm<CreateDocumentFormData>({
    resolver: zodResolver(createDocumentSchema),
    defaultValues: {
      nama_mahasiswa: "",
      nim: "",
      judul: "",
      type: "",
      prodi: "",
    },
  });

  const watchedType = form.watch("type");
  const watchedProdi = form.watch("prodi");

  useEffect(() => {
    loadDocumentConfigs();
    loadDocumentTypes();
  }, []);

  const loadDocumentTypes = async () => {
    try {
      const response = await apiClient.getDocumentTypes(true); // Only active types
      if (response.success && response.data) {
        setDocumentTypes(response.data);
      }
    } catch (error) {
      console.error('Failed to load document types:', error);
      // Fallback ke default types jika API gagal
      setDocumentTypes([
        { document_type: 'kkp', description: 'Kerja Praktek' },
        { document_type: 'proposal', description: 'Proposal Tugas Akhir' },
        { document_type: 'skripsi', description: 'Skripsi/Tugas Akhir' }
      ]);
    }
  };

  useEffect(() => {
    if (watchedType && watchedProdi) {
      const config = documentConfigs.find(c => c.type === watchedType && c.prodi === watchedProdi);
      console.log('🔍 Looking for config:', { watchedType, watchedProdi });
      console.log('📋 Available configs:', documentConfigs);
      console.log('✅ Selected config:', config);

      setSelectedConfig(config || null);
      if (config && config.fields && Array.isArray(config.fields)) {
        console.log('📝 Config fields:', config.fields);
        // Initialize dynamic fields based on document config
        const initialFields: Record<string, any> = {};
        config.fields.forEach(field => {
          if (field.default_value) {
            initialFields[field.field_name] = field.default_value;
          } else if (field.field_name === 'tableData') {
            // Initialize tableData with one empty entry for informatika KKP
            if (watchedProdi === 'informatika' && watchedType === 'kkp') {
              initialFields[field.field_name] = [{ nama_mahasiswa: '', nim: '' }];
            } else {
              initialFields[field.field_name] = [];
            }
          }
        });
        console.log('🚀 Initial fields set:', initialFields);
        setDynamicFields(initialFields);
      } else {
        console.log('❌ No config or fields found');
        // Reset dynamic fields if no config or fields
        // BUT initialize tableData for informatika KKP fallback
        if (watchedProdi === 'informatika' && watchedType === 'kkp') {
          setDynamicFields({
            tableData: [{ nama_mahasiswa: '', nim: '' }],
            kepada: '',
            tempat_tujuan: '',
            nama_prodi: 'Informatika',
            nama_ttd: ''
          });
        } else {
          setDynamicFields({});
        }
      }
    }
  }, [watchedType, watchedProdi, documentConfigs]);

  const loadDocumentConfigs = async () => {
    try {
      const response = await managementApi.listDocumentConfigs();
      if (response.success && response.data) {
        console.log('✅ Document configs loaded:', response.data);
        setDocumentConfigs(response.data);
      }
    } catch (error) {
      console.error('Failed to load document configs:', error);
      toast.error('Gagal memuat konfigurasi dokumen');
    }
  };

  const onSubmit = async (data: CreateDocumentFormData) => {
    if (!selectedConfig) {
      toast.error('Konfigurasi dokumen tidak ditemukan');
      return;
    }

    try {
      setLoading(true);

      let requestData: CreateDocumentRequest;

      // Special handling for informatika KKP - data comes from tableData
      if (data.prodi === 'informatika' && data.type === 'kkp') {
        // For informatika KKP, nama_mahasiswa and nim come from tableData
        const tableData = dynamicFields['tableData'] || [];
        if (!tableData.length || !tableData[0]?.nama_mahasiswa || !tableData[0]?.nim) {
          toast.error('Data mahasiswa dalam tabel wajib diisi');
          return;
        }

        requestData = {
          nama_mahasiswa: tableData[0].nama_mahasiswa, // Use first student as primary
          nim: tableData[0].nim, // Use first student as primary
          judul: `Kerja Kuliah Praktik - ${tableData.length} Mahasiswa`, // Auto-generate title
          _metadata: {
            template_path: selectedConfig.template_path,
          },
          ...dynamicFields, // Include additional fields including tableData
        };
      } else {
        // Regular handling for other document types
        if (!data.nama_mahasiswa || !data.nim || !data.judul) {
          toast.error('Nama mahasiswa, NIM, dan judul dokumen wajib diisi');
          return;
        }

        requestData = {
          nama_mahasiswa: data.nama_mahasiswa,
          nim: data.nim,
          judul: data.judul,
          _metadata: {
            template_path: selectedConfig.template_path,
          },
          ...dynamicFields, // Include additional fields
        };
      }

      const response = await apiClient.generateDocument(data.type, data.prodi, requestData);

      if (response.success && response.data) {
        toast.success('Dokumen berhasil dibuat');

        // Check what data is returned
        console.log('📄 Document created response:', response.data);

        // Backend service returns: filePath, fileName, downloadUrl, no_surat
        const responseData = response.data as any;

        if (responseData.downloadUrl || responseData.fileName) {
          // Offer download option
          const result = confirm('Dokumen berhasil dibuat! Apakah ingin mengunduh sekarang?');
          if (result) {
            // Create download link
            let downloadUrl = '';

            if (responseData.downloadUrl) {
              // Handle both absolute and relative URLs
              downloadUrl = responseData.downloadUrl.startsWith('http')
                ? responseData.downloadUrl
                : `http://localhost:8080${responseData.downloadUrl}`;
            } else if (responseData.fileName) {
              // Fallback using fileName
              downloadUrl = `http://localhost:8080/download/${responseData.fileName}`;
            }

            if (downloadUrl) {
              // Try direct download first
              try {
                const link = document.createElement('a');
                link.href = downloadUrl;
                link.download = responseData.fileName || 'dokumen.docx';
                link.target = '_blank'; // Open in new tab as fallback
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                toast.success('Download dimulai...');
              } catch (error) {
                // Fallback: open in new window
                window.open(downloadUrl, '_blank');
                toast.success('File terbuka di tab baru');
              }
            } else {
              toast.error('URL download tidak ditemukan');
            }
          }
          // Redirect to documents list
          router.push('/documents');
        } else {
          // Fallback: show success and redirect
          toast.success('Dokumen berhasil dibuat dan disimpan');
          router.push('/documents');
        }
      } else {
        throw new Error(response.error || 'Gagal membuat dokumen');
      }
    } catch (error) {
      console.error('Failed to create document:', error);
      toast.error(error instanceof Error ? error.message : 'Gagal membuat dokumen');
    } finally {
      setLoading(false);
    }
  };

  const handleDynamicFieldChange = (fieldName: string, value: any) => {
    setDynamicFields(prev => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const renderDynamicField = (field: DocumentConfig['fields'][0]) => {
    const value = dynamicFields[field.field_name] || '';

    // Special handling for tableData
    if (field.field_name === 'tableData') {
      const tableDataValue = dynamicFields['tableData'] || [];
      return (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Data mahasiswa yang akan mengikuti KKP</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const newData = [...tableDataValue];
                newData.push({ nama_mahasiswa: '', nim: '' });
                handleDynamicFieldChange('tableData', newData);
              }}
            >
              <Plus className="h-4 w-4 mr-1" />
              Tambah Mahasiswa
            </Button>
          </div>

          {tableDataValue.map((student: any, index: number) => (
            <div key={index} className="border rounded-lg p-4 bg-gray-50">
              <div className="flex justify-between items-center mb-3">
                <span className="font-medium text-sm">Mahasiswa {index + 1}</span>
                {tableDataValue.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newData = tableDataValue.filter((_: any, i: number) => i !== index);
                      handleDynamicFieldChange('tableData', newData);
                    }}
                  >
                    Hapus
                  </Button>
                )}
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-gray-700">Nama Mahasiswa *</label>
                  <Input
                    placeholder="Masukkan nama mahasiswa"
                    value={student.nama_mahasiswa || ''}
                    onChange={(e) => {
                      const newData = [...tableDataValue];
                      newData[index] = { ...newData[index], nama_mahasiswa: e.target.value };
                      handleDynamicFieldChange('tableData', newData);
                    }}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">NIM *</label>
                  <Input
                    placeholder="Masukkan NIM"
                    value={student.nim || ''}
                    onChange={(e) => {
                      const newData = [...tableDataValue];
                      newData[index] = { ...newData[index], nim: e.target.value };
                      handleDynamicFieldChange('tableData', newData);
                    }}
                  />
                </div>
              </div>
            </div>
          ))}

          {tableDataValue.length === 0 && (
            <div className="text-center py-6 text-gray-500">
              <p>Belum ada data mahasiswa. Klik "Tambah Mahasiswa" untuk menambah data.</p>
            </div>
          )}
        </div>
      );
    }

    switch (field.field_type) {
      case 'textarea':
        return (
          <Textarea
            placeholder={`Masukkan ${getFieldLabel(field.field_name)}`}
            value={value}
            onChange={(e) => handleDynamicFieldChange(field.field_name, e.target.value)}
            rows={3}
          />
        );
      case 'select':
        return (
          <Select
            value={value}
            onValueChange={(value) => handleDynamicFieldChange(field.field_name, value)}
          >
            <SelectTrigger>
              <SelectValue placeholder={`Pilih ${getFieldLabel(field.field_name)}`} />
            </SelectTrigger>
            <SelectContent>
              {field.field_options?.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      default:
        return (
          <Input
            type={field.field_type === 'number' ? 'number' : field.field_type === 'email' ? 'email' : 'text'}
            placeholder={`Masukkan ${getFieldLabel(field.field_name)}`}
            value={value}
            onChange={(e) => handleDynamicFieldChange(field.field_name, e.target.value)}
          />
        );
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Modern Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-8 border border-blue-200/50 dark:border-blue-700/50">
          <div className="relative z-10 flex items-center gap-6">
            <Button asChild variant="outline" size="lg" className="border-blue-200 hover:border-blue-400 bg-white/80 backdrop-blur-sm">
              <Link href="/documents">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali ke Dokumen
              </Link>
            </Button>
            <div className="space-y-2">
              <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-700 to-indigo-700 dark:from-blue-300 dark:to-indigo-300 bg-clip-text text-transparent">
                Buat Dokumen Baru
              </h1>
              <p className="text-blue-600 dark:text-blue-300 text-lg">
                Lengkapi formulir untuk membuat dokumen digital dengan tanda tangan EdDSA
              </p>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>
        </div>

        {/* Modern Form */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="pb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl text-slate-800">Informasi Dokumen</CardTitle>
                <CardDescription className="text-slate-600 text-base">
                  Lengkapi detail dokumen yang akan dibuat dan ditandatangani
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Jenis Dokumen *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih jenis dokumen" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {documentTypes.map((docType) => (
                              <SelectItem key={docType.document_type} value={docType.document_type}>
                                {docType.description || docType.document_type.toUpperCase()}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="prodi"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Program Studi *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih program studi" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {PRODI_OPTIONS.map((prodi) => (
                              <SelectItem key={prodi} value={prodi}>
                                {getProdiLabel(prodi)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Conditional rendering: Hide individual nama_mahasiswa and nim for informatika KKP */}
                {!(watchedProdi === 'informatika' && watchedType === 'kkp') && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="nama_mahasiswa"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nama Mahasiswa *</FormLabel>
                          <FormControl>
                            <Input placeholder="Masukkan nama mahasiswa" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="nim"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>NIM *</FormLabel>
                          <FormControl>
                            <Input placeholder="Masukkan NIM" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {/* Show judul field for all except informatika KKP */}
                {!(watchedProdi === 'informatika' && watchedType === 'kkp') && (
                  <FormField
                    control={form.control}
                    name="judul"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Judul Dokumen *</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Masukkan judul dokumen"
                            rows={2}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {/* Dynamic Fields based on Document Config */}
                {selectedConfig && selectedConfig.fields && Array.isArray(selectedConfig.fields) && selectedConfig.fields.length > 0 && (
                  <div className="space-y-4">
                    <div className="border-t pt-4">
                      <h3 className="font-medium text-lg mb-4">
                        {watchedProdi === 'informatika' && watchedType === 'kkp'
                          ? 'Informasi Surat KKP Informatika'
                          : 'Field Tambahan'
                        }
                      </h3>
                      <div className="grid gap-4">
                        {selectedConfig.fields
                          .filter(field => !['nama_mahasiswa', 'nim', 'judul'].includes(field.field_name))
                          .map((field) => (
                            <div key={field.id} className="space-y-2">
                              <label className="text-sm font-medium">
                                {getFieldLabel(field.field_name)}
                                {field.is_required && ' *'}
                              </label>
                              {renderDynamicField(field)}
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Fallback: Hardcoded fields for informatika KKP if config not loaded */}
                {watchedProdi === 'informatika' && watchedType === 'kkp' && (!selectedConfig || !selectedConfig.fields || selectedConfig.fields.length === 0) && (
                  <div className="space-y-4">
                    <div className="border-t pt-4">
                      <h3 className="font-medium text-lg mb-4">Informasi Surat KKP Informatika</h3>
                      <div className="grid gap-4">

                        {/* Kepada */}
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Kepada *</label>
                          <Input
                            placeholder="Masukkan tujuan surat (contoh: Kepala HRD PT. Tech)"
                            value={dynamicFields['kepada'] || ''}
                            onChange={(e) => handleDynamicFieldChange('kepada', e.target.value)}
                          />
                        </div>

                        {/* Tempat Tujuan */}
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Tempat Tujuan *</label>
                          <Input
                            placeholder="Masukkan nama perusahaan (contoh: PT Maju Mundur)"
                            value={dynamicFields['tempat_tujuan'] || ''}
                            onChange={(e) => handleDynamicFieldChange('tempat_tujuan', e.target.value)}
                          />
                        </div>

                        {/* Nama Program Studi */}
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Nama Program Studi</label>
                          <Input
                            value="Informatika"
                            disabled
                          />
                        </div>

                        {/* Nama Penandatangan */}
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Nama Penandatangan *</label>
                          <Input
                            placeholder="Masukkan nama penandatangan (contoh: Bapak Dekan Terhormat)"
                            value={dynamicFields['nama_ttd'] || ''}
                            onChange={(e) => handleDynamicFieldChange('nama_ttd', e.target.value)}
                          />
                        </div>

                        {/* Data Mahasiswa */}
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Data Mahasiswa *</label>
                          <div className="space-y-4">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Data mahasiswa yang akan mengikuti KKP</span>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const tableDataValue = dynamicFields['tableData'] || [];
                                  const newData = [...tableDataValue];
                                  newData.push({ nama_mahasiswa: '', nim: '' });
                                  handleDynamicFieldChange('tableData', newData);
                                }}
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Tambah Mahasiswa
                              </Button>
                            </div>

                            {(dynamicFields['tableData'] || []).map((student: any, index: number) => (
                              <div key={index} className="border rounded-lg p-4 bg-gray-50">
                                <div className="flex justify-between items-center mb-3">
                                  <span className="font-medium text-sm">Mahasiswa {index + 1}</span>
                                  {(dynamicFields['tableData'] || []).length > 1 && (
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        const tableDataValue = dynamicFields['tableData'] || [];
                                        const newData = tableDataValue.filter((_: any, i: number) => i !== index);
                                        handleDynamicFieldChange('tableData', newData);
                                      }}
                                    >
                                      Hapus
                                    </Button>
                                  )}
                                </div>
                                <div className="grid gap-3 md:grid-cols-2">
                                  <div>
                                    <label className="text-xs font-medium text-gray-700">Nama Mahasiswa *</label>
                                    <Input
                                      placeholder="Masukkan nama mahasiswa"
                                      value={student.nama_mahasiswa || ''}
                                      onChange={(e) => {
                                        const tableDataValue = dynamicFields['tableData'] || [];
                                        const newData = [...tableDataValue];
                                        newData[index] = { ...newData[index], nama_mahasiswa: e.target.value };
                                        handleDynamicFieldChange('tableData', newData);
                                      }}
                                    />
                                  </div>
                                  <div>
                                    <label className="text-xs font-medium text-gray-700">NIM *</label>
                                    <Input
                                      placeholder="Masukkan NIM"
                                      value={student.nim || ''}
                                      onChange={(e) => {
                                        const tableDataValue = dynamicFields['tableData'] || [];
                                        const newData = [...tableDataValue];
                                        newData[index] = { ...newData[index], nim: e.target.value };
                                        handleDynamicFieldChange('tableData', newData);
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}

                            {(!dynamicFields['tableData'] || dynamicFields['tableData'].length === 0) && (
                              <div className="text-center py-6 text-gray-500">
                                <p>Belum ada data mahasiswa. Klik "Tambah Mahasiswa" untuk menambah data.</p>
                              </div>
                            )}
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-4 pt-8 border-t border-slate-200">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => router.back()}
                    className="border-slate-300 hover:border-slate-400"
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    size="lg"
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 min-w-[160px]"
                  >
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Membuat Dokumen...
                      </>
                    ) : (
                      <>
                        <Plus className="h-5 w-5 mr-2" />
                        Buat Dokumen
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Configuration Info */}
        {selectedConfig && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Informasi Konfigurasi</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>Template: {selectedConfig.template_path}</p>
              {selectedConfig.description && (
                <p>Deskripsi: {selectedConfig.description}</p>
              )}
              <p>Jumlah field: {selectedConfig.fields && Array.isArray(selectedConfig.fields) ? selectedConfig.fields.length : 0}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
