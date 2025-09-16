"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ManagementLayout } from "@/components/layout/management-layout";
import { managementApi } from "@/lib/api";
import { ROLE_OPTIONS, PRODI_OPTIONS, getRoleLabel, getProdiLabel } from "@/types/constants";
import { ArrowLeft, Plus, Users } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

const createSignerSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi"),
  nip: z.string().min(1, "NIP wajib diisi"),
  role: z.string().min(1, "Role wajib dipilih"),
  department: z.string().min(1, "Departemen wajib diisi"),
  prodi: z.string().min(1, "Program studi wajib dipilih"),
});

type CreateSignerFormData = z.infer<typeof createSignerSchema>;

export default function CreateSignerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const form = useForm<CreateSignerFormData>({
    resolver: zodResolver(createSignerSchema),
    defaultValues: {
      name: "",
      nip: "",
      role: "",
      department: "",
      prodi: "",
    },
  });

  const onSubmit = async (data: CreateSignerFormData) => {
    try {
      setLoading(true);
      const response = await managementApi.createSigner(data);

      if (response.success) {
        toast.success('Penandatangan berhasil dibuat');
        router.push('/management/signers');
      } else {
        throw new Error(response.error || 'Gagal membuat penandatangan');
      }
    } catch (error) {
      console.error('Failed to create signer:', error);
      toast.error(error instanceof Error ? error.message : 'Gagal membuat penandatangan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ManagementLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="sm">
            <Link href="/management/signers">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Link>
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Tambah Penandatangan</h2>
            <p className="text-gray-500 dark:text-gray-400">
              Buat penandatangan baru untuk sistem
            </p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Data Penandatangan
            </CardTitle>
            <CardDescription>
              Masukkan informasi penandatangan yang akan ditambahkan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nama Lengkap *</FormLabel>
                        <FormControl>
                          <Input placeholder="Masukkan nama lengkap" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nip"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>NIP *</FormLabel>
                        <FormControl>
                          <Input placeholder="Masukkan NIP" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role/Jabatan *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih role" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ROLE_OPTIONS.map((role) => (
                              <SelectItem key={role} value={role}>
                                {getRoleLabel(role)}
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

                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Departemen/Fakultas *</FormLabel>
                      <FormControl>
                        <Input placeholder="Masukkan departemen atau fakultas" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
                        Menyimpan...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Simpan Penandatangan
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Informasi</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>• Penandatangan yang dibuat akan otomatis mendapatkan kunci kriptografi EdDSA</p>
            <p>• Status penandatangan akan otomatis diatur sebagai "Aktif"</p>
            <p>• Data ini akan digunakan untuk konfigurasi tanda tangan dokumen</p>
            <p>• Pastikan semua informasi yang dimasukkan sudah benar</p>
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  );
}
