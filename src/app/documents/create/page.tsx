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
  DOCUMENT_TYPES,
  PRODI_OPTIONS,
  getDocumentTypeLabel,
  getProdiLabel
} from "@/types/constants";
import { ArrowLeft, FileText, Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

const createDocumentSchema = z.object({
  nama_mahasiswa: z.string().min(1, "Nama mahasiswa wajib diisi"),
  nim: z.string().min(1, "NIM wajib diisi"),
  judul: z.string().min(1, "Judul dokumen wajib diisi"),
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
  }, []);

  useEffect(() => {
    if (watchedType && watchedProdi) {
      const config = documentConfigs.find(c => c.type === watchedType && c.prodi === watchedProdi);
      setSelectedConfig(config || null);
      if (config) {
        // Initialize dynamic fields based on document config
        const initialFields: Record<string, any> = {};
        config.fields.forEach(field => {
          if (field.default_value) {
            initialFields[field.field_name] = field.default_value;
          }
        });
        setDynamicFields(initialFields);
      }
    }
  }, [watchedType, watchedProdi, documentConfigs]);

  const loadDocumentConfigs = async () => {
    try {
      const response = await managementApi.listDocumentConfigs();
      if (response.success && response.data) {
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

      const requestData: CreateDocumentRequest = {
        nama_mahasiswa: data.nama_mahasiswa,
        nim: data.nim,
        judul: data.judul,
        _metadata: {
          template_path: selectedConfig.template_path,
        },
        ...dynamicFields, // Include additional fields
      };

      const response = await apiClient.generateDocument(data.type, data.prodi, requestData);

      if (response.success && response.data) {
        toast.success('Dokumen berhasil dibuat');
        router.push(`/documents/${response.data.id}`);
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

    switch (field.field_type) {
      case 'textarea':
        return (
          <Textarea
            placeholder={`Masukkan ${field.field_name}`}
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
              <SelectValue placeholder={`Pilih ${field.field_name}`} />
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
            placeholder={`Masukkan ${field.field_name}`}
            value={value}
            onChange={(e) => handleDynamicFieldChange(field.field_name, e.target.value)}
          />
        );
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="sm">
            <Link href="/documents">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Buat Dokumen Baru</h1>
            <p className="text-gray-500 dark:text-gray-400">
              Isi formulir untuk membuat dokumen baru
            </p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Informasi Dokumen
            </CardTitle>
            <CardDescription>
              Masukkan informasi yang diperlukan untuk membuat dokumen baru
            </CardDescription>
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
                            {DOCUMENT_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {getDocumentTypeLabel(type)}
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

                {/* Dynamic Fields based on Document Config */}
                {selectedConfig && selectedConfig.fields.length > 0 && (
                  <div className="space-y-4">
                    <div className="border-t pt-4">
                      <h3 className="font-medium text-lg mb-4">Field Tambahan</h3>
                      <div className="grid gap-4">
                        {selectedConfig.fields
                          .filter(field => !['nama_mahasiswa', 'nim', 'judul'].includes(field.field_name))
                          .map((field) => (
                            <div key={field.id} className="space-y-2">
                              <label className="text-sm font-medium">
                                {field.field_name.replace('_', ' ').toUpperCase()}
                                {field.is_required && ' *'}
                              </label>
                              {renderDynamicField(field)}
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                  >
                    Batal
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Membuat...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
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
              <p>Jumlah field: {selectedConfig.fields.length}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
